#!/usr/bin/env node
/**
 * Rental-Room Literature Simulator (1.2m Iron Bed) — Stateful MCP stdio Server
 * Allows any MCP-capable AI companion / custom chat frontend to co-play live
 * with persistent local saves, hidden psychological state, monthly bills,
 * weighted literary/erotic event seeds, and multi-axis endings.
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import {
  HOUSING_OPTIONS, EDUCATION_OPTIONS, RELATIONSHIP_STAGES, LITERARY_STYLES,
  JOB_OPTIONS, DEBT_OPTIONS, MORAL_LEVELS, ADVANCED_MORAL_FLAGS, HEAT_LEVELS,
  evaluateChemistry
} from './engine/presets.js';
import {
  createInitialState, applyEffect, advanceDays, advanceMonth,
  drawNextEvent, drawNightScene, getPublicHud
} from './engine/sim-core.js';
import { resolveEnding } from './engine/endings.js';
import { buildSystemCraftPrompt, buildTurnContextPrompt } from './engine/craft-prompt.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SAVE_DIR = path.join(__dirname, '.saves');

function ensureSaveDir() {
  fs.mkdirSync(SAVE_DIR, { recursive: true });
}
function savePath(slot = 'default') {
  const safe = String(slot || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  return path.join(SAVE_DIR, `${safe}.json`);
}
function writeSave(slot, state) {
  ensureSaveDir();
  fs.writeFileSync(savePath(slot), JSON.stringify(state, null, 2), 'utf8');
}
function readSave(slot = 'default') {
  const p = savePath(slot);
  if (!fs.existsSync(p)) {
    throw new Error(`No active save in slot "${slot}". Call rental_new_game first.`);
  }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

const TOOLS = [
  {
    name: 'rental_list_options',
    description: 'List all available housing, relationship stages, literary style filters, gender-neutral jobs, debts, moral levels, advanced dark flags, and heat levels so the player can pick character creation parameters inside chat.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'rental_new_game',
    description: 'Start a new persistent Rental-Room Literature Simulator save. Returns opening prologue, public HUD, AI-only hidden state, chemistry forecast, first event seed, and the fused literary+erotic writing craft protocol.',
    inputSchema: {
      type: 'object',
      properties: {
        slot: { type: 'string', description: 'Save slot name (default: "default")' },
        housingId: { type: 'string', enum: ['village', 'shared', 'container', 'basement', 'oldflat'] },
        relationId: { type: 'string', enum: ['honeymoon', 'roommates_crossed', 'worn_years', 'toxic_on_off'] },
        literaryStyleId: { type: 'string', enum: ['humid_cinema', 'southern_ink', 'neon_solitude', 'rust_street'] },
        playerRole: { type: 'string', enum: ['A', 'B', 'dual'] },
        heat: { type: 'string', enum: ['humid', 'hot', 'wild'] },
        maxMonths: { type: 'integer', description: 'Total months before final move-out ledger (default: 12)' },
        charA: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            gender: { type: 'string', enum: ['female', 'male'] },
            jobId: { type: 'string' },
            educationId: { type: 'string', enum: ['dropout', 'vocational', 'college', 'bachelor'] },
            debtId: { type: 'string', enum: ['none', 'online', 'family', 'gamble'] },
            looks: { type: 'integer', minimum: 1, maximum: 3 },
            ambition: { type: 'integer', minimum: 1, maximum: 3 },
            romance: { type: 'integer', minimum: 1, maximum: 3 }
          }
        },
        charB: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            gender: { type: 'string', enum: ['female', 'male'] },
            jobId: { type: 'string' },
            educationId: { type: 'string', enum: ['dropout', 'vocational', 'college', 'bachelor'] },
            debtId: { type: 'string', enum: ['none', 'online', 'family', 'gamble'] },
            looks: { type: 'integer', minimum: 1, maximum: 3 },
            ambition: { type: 'integer', minimum: 1, maximum: 3 },
            romance: { type: 'integer', minimum: 1, maximum: 3 }
          }
        },
        moral: {
          type: 'object',
          properties: {
            level: { type: 'string', enum: ['strict', 'grey', 'abyss'] },
            flags: { type: 'array', items: { type: 'string' } }
          }
        }
      }
    }
  },
  {
    name: 'rental_get_state',
    description: 'Inspect current public HUD, hidden psychological/desire state (AI-only), and recent memories of an active save.',
    inputSchema: {
      type: 'object',
      properties: { slot: { type: 'string' } }
    }
  },
  {
    name: 'rental_advance_turn',
    description: 'Apply consequences from the latest RP turn (money/debt/hidden stats), optionally advance one month (settling rent/utilities/food/debt bill), record a memory line, and draw the next weighted event seed.',
    inputSchema: {
      type: 'object',
      properties: {
        slot: { type: 'string' },
        advance_days: { type: 'integer', description: 'Optional: advance N days within the month (auto-settles month if passing day 30)' },
        advance_month: { type: 'boolean', description: 'Whether to jump straight to next month settlement (default: false when advance_days is set)' },
        memory: { type: 'string', description: 'Short one-sentence summary of what just happened in RP' },
        fx: {
          type: 'object',
          description: 'Optional state deltas from what happened in RP',
          properties: {
            cash: { type: 'number' },
            debt: { type: 'number' },
            rentDelta: { type: 'number' },
            payBonus: { type: 'number' },
            fatigue: { type: 'number' },
            despair: { type: 'number' },
            desire: { type: 'number' },
            bond: { type: 'number' },
            crack: { type: 'number' },
            dignity: { type: 'number' },
            hope: { type: 'number' },
            cost: { type: 'number' },
            shame: { type: 'number' }
          }
        }
      }
    }
  },
  {
    name: 'rental_night_scene',
    description: 'Trigger a midnight 1.2m-bed intimate after-hours scene inside the rental room (lights off), updating hidden emotional/desire/bond state and returning a literary vignette seed + current HUD.',
    inputSchema: {
      type: 'object',
      properties: { slot: { type: 'string' } }
    }
  },
  {
    name: 'rental_log_memory',
    description: 'Record a key emotional, financial, or intimate turning point into the save memory log without advancing time.',
    inputSchema: {
      type: 'object',
      properties: {
        slot: { type: 'string' },
        summary: { type: 'string' }
      },
      required: ['summary']
    }
  },
  {
    name: 'rental_check_ending',
    description: 'Evaluate the multi-axis move-out ledger ending for the current save state.',
    inputSchema: {
      type: 'object',
      properties: { slot: { type: 'string' } }
    }
  }
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function handleRequest(req) {
  const { id, method, params } = req;
  if (method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'iron-bed-sim', version: '1.4.0' }
      }
    });
  }
  if (method === 'notifications/initialized') return;
  if (method === 'tools/list') {
    return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};
    try {
      if (name === 'rental_list_options') {
        const payload = {
          housing: HOUSING_OPTIONS.map(h => ({ id: h.id, name: h.name, rent: h.rent })),
          education: EDUCATION_OPTIONS.map(e => ({ id: e.id, name: e.name })),
          relations: RELATIONSHIP_STAGES.map(r => ({ id: r.id, name: r.name, intro: r.intro })),
          literary_styles: LITERARY_STYLES.map(s => ({ id: s.id, name: s.name, short: s.short })),
          jobs_gender_neutral: JOB_OPTIONS.map(j => ({ id: j.id, name: j.name, basePay: j.basePay, tag: j.tag })),
          debts: DEBT_OPTIONS.map(d => ({ id: d.id, name: d.name })),
          moral_levels: MORAL_LEVELS,
          advanced_moral_flags: ADVANCED_MORAL_FLAGS,
          heat_levels: Object.entries(HEAT_LEVELS).map(([id, v]) => ({ id, label: v.label }))
        };
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] } });
      }
      if (name === 'rental_new_game') {
        const slot = args.slot || 'default';
        const state = createInitialState(args);
        state.phonePing = ''; // Let the AI companion trigger unexpected phone messages naturally
        const firstEvent = drawNextEvent(state);
        writeSave(slot, state);
        const payload = {
          slot,
          relation: state.relation.name,
          literary_style: state.literaryStyle.name,
          prologue: state.prologue,
          public_hud: getPublicHud(state),
          hidden_state_ai_only: state.hidden,
          chemistry: evaluateChemistry(state.charA, state.charB),
          first_event_seed: {
            id: firstEvent.id,
            kind: firstEvent.kind,
            title: firstEvent.title,
            setup: firstEvent.setup(state),
            suggested_choices: firstEvent.choices.map(c => (typeof c.label === 'function' ? c.label(state) : c.label))
          },
          writing_craft_protocol: buildSystemCraftPrompt(state, 'mcp')
        };
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] } });
      }
      if (name === 'rental_get_state') {
        const state = readSave(args.slot);
        const payload = {
          public_hud: getPublicHud(state),
          hidden_state_ai_only: state.hidden,
          recent_memories: state.memories.slice(-6),
          context_brief: buildTurnContextPrompt(state)
        };
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] } });
      }
      if (name === 'rental_advance_turn') {
        const slot = args.slot || 'default';
        const state = readSave(slot);
        if (args.fx || args.memory) applyEffect(state, args.fx || {}, args.memory || '');
        let stepRes = null;
        if (typeof args.advance_days === 'number' && args.advance_days > 0) {
          stepRes = advanceDays(state, args.advance_days, { chargeDailySpend: true });
        } else if (args.advance_month !== false) {
          stepRes = advanceMonth(state);
        } else {
          const ev = drawNextEvent(state);
          stepRes = { finished: false, bill: state.lastBill, event: ev };
        }
        writeSave(slot, state);
        const payload = {
          slot,
          finished: stepRes.finished,
          public_hud: getPublicHud(state),
          hidden_state_ai_only: state.hidden,
          ending: stepRes.ending || null,
          next_event_seed: stepRes.event
            ? {
                id: stepRes.event.id,
                kind: stepRes.event.kind,
                title: stepRes.event.title,
                setup: stepRes.event.setup(state),
                suggested_choices: stepRes.event.choices.map(c => (typeof c.label === 'function' ? c.label(state) : c.label))
              }
            : null,
          context_brief: buildTurnContextPrompt(state, stepRes.event || null)
        };
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] } });
      }
      if (name === 'rental_night_scene') {
        const slot = args.slot || 'default';
        const state = readSave(slot);
        const scene = drawNightScene(state);
        writeSave(slot, state);
        const payload = {
          slot,
          scene,
          public_hud: getPublicHud(state),
          hidden_state_ai_only: state.hidden,
          context_brief: buildTurnContextPrompt(state)
        };
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] } });
      }
      if (name === 'rental_log_memory') {
        const slot = args.slot || 'default';
        const state = readSave(slot);
        applyEffect(state, {}, args.summary);
        writeSave(slot, state);
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify({ ok: true, memoriesCount: state.memories.length }) }] } });
      }
      if (name === 'rental_check_ending') {
        const slot = args.slot || 'default';
        const state = readSave(slot);
        const ending = resolveEnding(state);
        state.finished = true;
        state.ending = ending;
        writeSave(slot, state);
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(ending, null, 2) }] } });
      }
      throw new Error(`Unknown tool: ${name}`);
    } catch (err) {
      return send({
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: String(err.message || err) }] }
      });
    }
  }
  if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', line => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    handleRequest(JSON.parse(trimmed));
  } catch (err) {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: String(err.message || err) } });
  }
});
