#!/usr/bin/env node
/**
 * 1.2m Iron Bed (iron-bed-sim) — Zero-Dependency Streamable HTTP MCP Server
 * Designed for ChatGPT Web/Mobile (Developer Mode Custom Connector) & any Remote MCP client.
 *
 * Env vars:
 *   PORT=3891              Listening port (default: 3891)
 *   HOST=127.0.0.1         Bind address (use 127.0.0.1 behind Nginx/Caddy, or 0.0.0.0 if direct)
 *   MCP_SECRET=            Optional secret token; when set, callers must hit /mcp/<secret>,
 *                          /mcp?token=<secret>, or send "Authorization: Bearer <secret>"
 *   IRON_BED_SAVE_DIR=     Optional custom directory for persistent .saves JSON files
 */

import http from 'node:http';
import crypto from 'node:crypto';
import { handleMcpRequest, MCP_SERVER_INFO, TOOLS } from './engine/mcp-core.js';

const PORT = Number(process.env.PORT || 3891);
const HOST = process.env.HOST || '127.0.0.1';
const SECRET = (process.env.MCP_SECRET || '').trim();
const MAX_BODY_BYTES = 1024 * 1024; // 1MB guard

function setCors(res, req) {
  const origin = req.headers.origin;
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Accept');
  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');
}

function sendJson(res, status, obj, extraHeaders = {}) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders
  });
  res.end(body);
}

function checkSecret(req, urlObj) {
  if (!SECRET) return true;
  const auth = req.headers.authorization || '';
  if (auth === `Bearer ${SECRET}`) return true;
  if (urlObj.searchParams.get('token') === SECRET) return true;
  // Support secret embedded as trailing path segment: /mcp/<secret>
  const parts = urlObj.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length >= 2 && parts[parts.length - 1] === SECRET) return true;
  return false;
}

function isMcpPath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/mcp') return true;
  if (SECRET && clean === `/mcp/${SECRET}`) return true;
  return false;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  setCors(res, req);
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const cleanPath = urlObj.pathname.replace(/\/+$/, '') || '/';

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && (cleanPath === '/health' || cleanPath === '/')) {
    return sendJson(res, 200, {
      ok: true,
      server: MCP_SERVER_INFO.name,
      version: MCP_SERVER_INFO.version,
      transport: 'streamable-http',
      endpoint: SECRET ? '/mcp/<secret>' : '/mcp',
      tools: TOOLS.length
    });
  }

  if (!isMcpPath(urlObj.pathname)) {
    return sendJson(res, 404, { error: 'Not found. Use POST /mcp for MCP requests.' });
  }

  if (!checkSecret(req, urlObj)) {
    return sendJson(res, 401, { error: 'Unauthorized: invalid or missing MCP token.' });
  }

  if (req.method === 'DELETE') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET') {
    // Stateless Streamable HTTP server does not maintain standalone server-push SSE streams
    res.writeHead(405, { Allow: 'POST, OPTIONS, DELETE' });
    res.end('Method Not Allowed: send JSON-RPC requests via HTTP POST.');
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { Allow: 'POST, OPTIONS, DELETE' });
    res.end('Method Not Allowed');
    return;
  }

  try {
    const raw = await readBody(req);
    const parsed = JSON.parse(raw);

    // Handle single message or JSON-RPC batch array
    if (Array.isArray(parsed)) {
      const results = parsed.map(item => handleMcpRequest(item)).filter(Boolean);
      if (!results.length) {
        res.writeHead(202);
        res.end();
        return;
      }
      return sendJson(res, 200, results);
    }

    const result = handleMcpRequest(parsed);
    if (!result) {
      res.writeHead(202);
      res.end();
      return;
    }

    const extraHeaders = {};
    if (parsed.method === 'initialize') {
      extraHeaders['Mcp-Session-Id'] = req.headers['mcp-session-id'] || crypto.randomUUID();
    }
    return sendJson(res, 200, result, extraHeaders);
  } catch (err) {
    return sendJson(res, 400, {
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: String(err.message || err) }
    });
  }
});

server.listen(PORT, HOST, () => {
  const pathHint = SECRET ? `/mcp/<your-secret>` : '/mcp';
  console.log(`[iron-bed-sim] Streamable HTTP MCP listening on http://${HOST}:${PORT}${pathHint}`);
});
