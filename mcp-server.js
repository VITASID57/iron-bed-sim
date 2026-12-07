#!/usr/bin/env node
/**
 * 1.2m Iron Bed (iron-bed-sim) — Local stdio MCP Server
 * For Claude Desktop, Antigravity, Codex, OpenClaw, or local AI frontends.
 */

import readline from 'node:readline';
import { handleMcpRequest } from './engine/mcp-core.js';

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', line => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const res = handleMcpRequest(JSON.parse(trimmed));
    if (res) send(res);
  } catch (err) {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: String(err.message || err) } });
  }
});
