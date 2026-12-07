import {
  HOUSING_OPTIONS, GENDER_OPTIONS, EDUCATION_OPTIONS, RELATIONSHIP_STAGES,
  LITERARY_STYLES, JOB_OPTIONS, DEBT_OPTIONS, MORAL_LEVELS,
  ADVANCED_MORAL_FLAGS, HEAT_LEVELS, LOOKS_LABELS, AMBITION_LABELS,
  ROMANCE_LABELS, getPOV, evaluateChemistry, estimateMonthlyIncome, estimateDebtSummary
} from './engine/presets.js';
import {
  createInitialState, applyEffect, advanceDays, advanceMonth,
  drawNextEvent, drawNightScene, extractAndApplyLiveStatePatch
} from './engine/sim-core.js';
import { EVENTS } from './engine/events.js';
import { resolveEnding } from './engine/endings.js';
import {
  buildSystemCraftPrompt, buildTurnContextPrompt, buildRescueDirectPrompt, buildEndingPrompt
} from './engine/craft-prompt.js';

const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const API_STORE_KEY = 'rental_sim_api_cfg_v2';
const SAVE_STORE_KEY = 'iron_bed_autosave_v1';

const ui = {
  sim: null,
  currentEvent: null,
  awaitingNextMonth: false,
  activeView: 'setup',
  pages: [],
  currentPageIdx: 0,
  chatHistory: [],
  lastLiveTurn: null,
  busy: false,
  api: loadApiCfg(),
  fetchedModels: []
};

function persistSession() {
  if (!ui.sim || !ui.pages.length) return;
  try {
    const cleanPages = ui.pages.map(p => ({
      ...p,
      entries: (p.entries || []).filter(e => !e.isLoading)
    }));
    const payload = {
      v: 1,
      savedAt: Date.now(),
      activeView: ui.activeView,
      sim: ui.sim,
      pages: cleanPages,
      currentPageIdx: ui.currentPageIdx,
      chatHistory: ui.chatHistory.slice(-30),
      lastLiveTurn: ui.lastLiveTurn,
      currentEventId: ui.currentEvent?.id || null,
      awaitingNextMonth: ui.awaitingNextMonth
    };
    localStorage.setItem(SAVE_STORE_KEY, JSON.stringify(payload));
    refreshResumeBanner();
  } catch {
    // Ignore storage quota errors silently
  }
}

function clearSavedSession() {
  localStorage.removeItem(SAVE_STORE_KEY);
  ui.sim = null;
  ui.pages = [];
  ui.chatHistory = [];
  ui.lastLiveTurn = null;
  ui.currentEvent = null;
  refreshResumeBanner();
}

function refreshResumeBanner() {
  const banner = $('#resumeBanner');
  if (!banner) return;
  try {
    const raw = localStorage.getItem(SAVE_STORE_KEY);
    if (!raw) { banner.hidden = true; return; }
    const data = JSON.parse(raw);
    if (!data?.sim || !data?.pages?.length) { banner.hidden = true; return; }
    const s = data.sim;
    const status = s.finished ? `已退租《${s.ending?.title || '终章'}》` : `${s.month}月${s.day}日 · ${s.timeOfDay}`;
    $('#resumeSummary').textContent = `${s.charA.name} × ${s.charB.name} ｜ ${status} ｜ 现金 ¥${Math.round(s.cash)} ｜ 共 ${data.pages.length} 幕`;
    banner.hidden = false;
  } catch {
    banner.hidden = true;
  }
}

function loadApiCfg() {
  try {
    const raw = localStorage.getItem(API_STORE_KEY) || localStorage.getItem('rental_sim_api_cfg_v1');
    return raw ? JSON.parse(raw) : { baseUrl: '', apiKey: '', model: '', enabled: false };
  } catch {
    return { baseUrl: '', apiKey: '', model: '', enabled: false };
  }
}
function saveApiCfg(cfg) {
  ui.api = cfg;
  localStorage.setItem(API_STORE_KEY, JSON.stringify(cfg));
  updateEngineBadge();
  syncPlayModeUI();
}
function isLiveApiActive() {
  return Boolean(ui.api.enabled && ui.api.baseUrl && ui.api.apiKey && ui.api.model);
}

// ==================== SETUP UI ====================
function populateSelect(el, items, valueKey = 'id', labelFn = x => x.name) {
  el.innerHTML = items.map(it => `<option value="${it[valueKey]}">${labelFn(it)}</option>`).join('');
}

function buildRadioPills(container, name, options, defaultVal) {
  container.innerHTML = options.map(opt => `
    <label>
      <input type="radio" name="${name}" value="${opt.value}" ${String(opt.value) === String(defaultVal) ? 'checked' : ''} />
      <span>${opt.label}</span>
    </label>
  `).join('');
}

function initSetupForm() {
  populateSelect($('#housingSelect'), HOUSING_OPTIONS, 'id', h => `${h.name}（¥${h.rent}/月）`);
  populateSelect($('#relationSelect'), RELATIONSHIP_STAGES, 'id', r => r.name);

  populateSelect($('#charAJob'), JOB_OPTIONS, 'id', j => `${j.name}（约¥${j.basePay}）`);
  populateSelect($('#charBJob'), JOB_OPTIONS, 'id', j => `${j.name}（约¥${j.basePay}）`);
  populateSelect($('#charAEdu'), EDUCATION_OPTIONS, 'id', e => e.name);
  populateSelect($('#charBEdu'), EDUCATION_OPTIONS, 'id', e => e.name);
  populateSelect($('#charADebt'), DEBT_OPTIONS, 'id', d => d.name);
  populateSelect($('#charBDebt'), DEBT_OPTIONS, 'id', d => d.name);

  // Sensible contrasting defaults so character individuality is obvious immediately
  $('#charAJob').value = 'waiter';
  $('#charBJob').value = 'delivery';
  $('#charAEdu').value = 'college';
  $('#charBEdu').value = 'vocational';
  $('#charADebt').value = 'online';
  $('#charBDebt').value = 'none';

  const genderOpts = GENDER_OPTIONS.map(g => ({ value: g.id, label: g.label }));
  buildRadioPills($('#charAGender'), 'charAGender', genderOpts, 'female');
  buildRadioPills($('#charBGender'), 'charBGender', genderOpts, 'male');

  const looksOpts = [
    { value: 1, label: '普通耐看' },
    { value: 2, label: '清秀惹眼' },
    { value: 3, label: '极品皮囊' }
  ];
  const ambOpts = [
    { value: 1, label: '认命过日子' },
    { value: 2, label: '不甘心想上岸' },
    { value: 3, label: '野心狠人' }
  ];
  const romOpts = [
    { value: 1, label: '清醒抽身' },
    { value: 2, label: '重情有底线' },
    { value: 3, label: '彻底恋爱脑' }
  ];

  buildRadioPills($('#charALooks'), 'charALooks', looksOpts, 2);
  buildRadioPills($('#charAAmbition'), 'charAAmbition', ambOpts, 2);
  buildRadioPills($('#charARomance'), 'charARomance', romOpts, 3);
  buildRadioPills($('#charBLooks'), 'charBLooks', looksOpts, 2);
  buildRadioPills($('#charBAmbition'), 'charBAmbition', ambOpts, 2);
  buildRadioPills($('#charBRomance'), 'charBRomance', romOpts, 2);

  // 4 pure narrative aesthetic filters (no real author names)
  $('#styleGroup').innerHTML = LITERARY_STYLES.map((st, idx) => `
    <label class="opt-card">
      <input type="radio" name="literaryStyle" value="${st.id}" ${idx === 0 ? 'checked' : ''} />
      <span><b>${st.name}</b><small>${st.short}</small></span>
    </label>
  `).join('');

  $('#moralLevelGroup').innerHTML = MORAL_LEVELS.map((m, idx) => `
    <label class="opt-card">
      <input type="radio" name="moralLevel" value="${m.id}" ${idx === 1 ? 'checked' : ''} />
      <span><b>${m.name}</b><small>${m.desc}</small></span>
    </label>
  `).join('');

  $('#moralFlagsGroup').innerHTML = ADVANCED_MORAL_FLAGS.map(f => `
    <label class="opt-card">
      <input type="checkbox" name="moralFlags" value="${f.id}" ${['temptation', 'toxic_push'].includes(f.id) ? 'checked' : ''} />
      <span><b>${f.name}</b><small>${f.desc}</small></span>
    </label>
  `).join('');

  buildRadioPills($('#heatGroup'), 'heatLevel', Object.entries(HEAT_LEVELS).map(([k, v]) => ({ value: k, label: v.label })), 'hot');
  buildRadioPills($('#roleGroup'), 'playerRole', [
    { value: 'A', label: '代入角色 A' },
    { value: 'B', label: '代入角色 B' },
    { value: 'dual', label: '双人上帝视角' }
  ], 'A');

  $('#viewSetup').addEventListener('change', refreshSetupPreviews);
  $('#charAName').addEventListener('input', refreshSetupPreviews);
  $('#charBName').addEventListener('input', refreshSetupPreviews);
  refreshSetupPreviews();
}

function getRadioVal(name, fallback) {
  return $(`input[name="${name}"]:checked`)?.value ?? fallback;
}

function readSetupConfig() {
  return {
    housingId: $('#housingSelect').value,
    relationId: $('#relationSelect').value,
    literaryStyleId: getRadioVal('literaryStyle', 'humid_cinema'),
    playerRole: getRadioVal('playerRole', 'A'),
    heat: getRadioVal('heatLevel', 'hot'),
    charA: {
      name: $('#charAName').value.trim() || '阿晚',
      gender: getRadioVal('charAGender', 'female'),
      jobId: $('#charAJob').value,
      educationId: $('#charAEdu').value,
      debtId: $('#charADebt').value,
      looks: +getRadioVal('charALooks', 2),
      ambition: +getRadioVal('charAAmbition', 2),
      romance: +getRadioVal('charARomance', 3)
    },
    charB: {
      name: $('#charBName').value.trim() || '阿野',
      gender: getRadioVal('charBGender', 'male'),
      jobId: $('#charBJob').value,
      educationId: $('#charBEdu').value,
      debtId: $('#charBDebt').value,
      looks: +getRadioVal('charBLooks', 2),
      ambition: +getRadioVal('charBAmbition', 2),
      romance: +getRadioVal('charBRomance', 2)
    },
    moral: {
      level: getRadioVal('moralLevel', 'grey'),
      flags: $$('input[name="moralFlags"]:checked').map(el => el.value)
    }
  };
}

function refreshSetupPreviews() {
  const cfg = readSetupConfig();
  const h = HOUSING_OPTIONS.find(x => x.id === cfg.housingId) || HOUSING_OPTIONS[0];
  const rel = RELATIONSHIP_STAGES.find(x => x.id === cfg.relationId) || RELATIONSHIP_STAGES[0];
  const estPay = estimateMonthlyIncome(cfg.charA, cfg.charB);
  const debtSum = estimateDebtSummary(cfg.charA, cfg.charB);
  const fixedCost = h.rent + h.utilities + debtSum.monthlyDebt;

  $('#housingNote').textContent = `${h.vibe} ${rel.intro}`;
  $('#budgetPreview').innerHTML = `
    <span>预估月合收：<b>约 ¥${estPay}</b></span>
    <span>固定房租水电：<b>¥${h.rent + h.utilities}</b></span>
    <span>月均还债：<b>¥${debtSum.monthlyDebt}</b></span>
    <span>开局手头现金：<b>¥${debtSum.startCash}</b>（固定开销 ¥${fixedCost}/月）</span>
  `;

  const chem = evaluateChemistry(cfg.charA, cfg.charB);
  $('#chemistryPreview').innerHTML = `
    <span class="chem-title">命运化学反应预判</span>
    ${chem.map(c => `<div class="chem-item ${c.tone}"><b>${c.label}</b><span>${c.note}</span></div>`).join('')}
  `;
}

// ==================== FULL-PAGE VIEW NAVIGATION ====================
function showView(viewId) {
  ui.activeView = viewId;
  $('#viewSetup').hidden = viewId !== 'setup';
  $('#viewPlay').hidden = viewId !== 'play';
  $('#viewPrompt').hidden = viewId !== 'prompt';
  $('#backToSetupBtn').hidden = viewId === 'setup';

  if (viewId === 'setup') {
    refreshResumeBanner();
  }
  if (viewId === 'play' && !ui.sim) {
    startGame();
    return;
  }
  if (viewId === 'prompt') {
    renderPromptView();
  }
  if (ui.sim) persistSession();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function getMcpConfigText() {
  return JSON.stringify({
    mcpServers: {
      'iron-bed-sim': {
        command: 'node',
        args: ['/你的路径/iron-bed-sim/mcp-server.js']
      }
    }
  }, null, 2);
}

function renderPromptView() {
  const state = createInitialState(readSetupConfig());
  $('#dmPromptPreview').textContent = buildSystemCraftPrompt(state, 'dm');
}

// ==================== SMART API PASTE + MODEL FETCH ====================
function parseSmartCredentials(rawText) {
  const text = (rawText || '').trim();
  if (!text) return { baseUrl: '', apiKey: '', model: '' };

  const urlMatch = text.match(/https?:\/\/[^\s"'<>，。；;、\]）)]+/i);
  let baseUrl = urlMatch ? urlMatch[0].replace(/[.,;，。]+$/, '') : '';
  if (baseUrl) {
    baseUrl = baseUrl.replace(/\/chat\/completions\/?$/i, '').replace(/\/models\/?$/i, '').replace(/\/+$/, '');
    if (!/\/v\d+$/i.test(baseUrl) && !/\/openai$/i.test(baseUrl)) {
      baseUrl += '/v1';
    }
  }

  let apiKey = '';
  const skMatch = text.match(/\b(sk-[A-Za-z0-9._-]{16,}|AIza[0-9A-Za-z_-]{20,}|gsk_[A-Za-z0-9_-]{20,}|xai-[A-Za-z0-9_-]{20,}|or-[A-Za-z0-9_-]{20,})\b/);
  if (skMatch) {
    apiKey = skMatch[1];
  } else {
    const labeled = text.match(/(?:api[\s_-]*key|key|token|密钥|秘钥|令牌)\s*[:：=\s]\s*(?:Bearer\s+)?([A-Za-z0-9._-]{16,})/i);
    if (labeled) apiKey = labeled[1];
  }

  let model = '';
  const modelMatch = text.match(/(?:model|模型)\s*[:：=]\s*([A-Za-z0-9._:/-]{3,})/i);
  if (modelMatch) model = modelMatch[1];

  return { baseUrl, apiKey, model };
}

function populateModelSelect(models, currentModel = '') {
  const sel = $('#apiModelSelect');
  if (!models.length) {
    sel.innerHTML = `<option value="">${currentModel ? `当前：${currentModel}` : '请先点击「拉取可用模型」或在下方手填'}</option>`;
    return;
  }
  const preferred = /deepseek|claude|gpt-4|gpt-5|gemini|qwen|kimi|moonshot|grok/i;
  const sorted = [...new Set(models)].sort((a, b) => {
    const pa = preferred.test(a) ? 0 : 1;
    const pb = preferred.test(b) ? 0 : 1;
    return pa - pb || a.localeCompare(b);
  });
  sel.innerHTML = `<option value="">— 共拉取 ${sorted.length} 个模型，点此选择 —</option>` +
    sorted.map(id => `<option value="${id}" ${id === currentModel ? 'selected' : ''}>${id}</option>`).join('');
  if (currentModel && sorted.includes(currentModel)) sel.value = currentModel;
}

async function fetchModelsList() {
  const base = $('#apiBase').value.trim().replace(/\/+$/, '');
  const key = $('#apiKey').value.trim();
  const statusEl = $('#fetchModelsStatus');
  if (!base || !key) {
    statusEl.textContent = '请先填好 API Base URL 和 API Key（或用上方一键识别）。';
    statusEl.className = 'parse-status warn';
    return;
  }
  const btn = $('#fetchModelsBtn');
  btn.disabled = true;
  btn.textContent = '拉取中…';
  statusEl.textContent = '正在请求 /models 列表…';
  statusEl.className = 'parse-status';

  try {
    const resp = await fetch(`${base}/models`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${key}` }
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    const list = Array.isArray(json?.data)
      ? json.data.map(m => m.id || m.name).filter(Boolean)
      : Array.isArray(json?.models)
        ? json.models.map(m => (typeof m === 'string' ? m : m.id || m.name)).filter(Boolean)
        : [];
    if (!list.length) throw new Error('接口返回空列表，请在下方手填模型 ID');
    ui.fetchedModels = list;
    const current = $('#apiModelCustom').value.trim() || ui.api.model || list[0];
    populateModelSelect(list, current);
    if (!$('#apiModelCustom').value.trim()) {
      $('#apiModelCustom').value = $('#apiModelSelect').value || list[0];
    }
    statusEl.textContent = `✓ 已拉取 ${list.length} 个可用模型，可在下拉框直接切换。`;
    statusEl.className = 'parse-status ok';
  } catch (err) {
    statusEl.textContent = `拉取失败（${err.message}），可能是跨域限制或不支持 /models，可以直接在下方手填模型名。`;
    statusEl.className = 'parse-status warn';
  } finally {
    btn.disabled = false;
    btn.textContent = '🔄 拉取可用模型';
  }
}

// ==================== PLAY ENGINE & PAGINATED THEATER ====================
function updateEngineBadge() {
  const badge = $('#engineModeBadge');
  const btn = $('#openApiBtn');
  if (isLiveApiActive()) {
    badge.textContent = `⚡ API 实跑 · ${ui.api.model}`;
    badge.classList.add('live');
    btn.textContent = '⚡ API 已连接';
    btn.classList.add('connected');
  } else {
    badge.textContent = '内置小说引擎';
    badge.classList.remove('live');
    btn.textContent = '⚡ 自填 API';
    btn.classList.remove('connected');
  }
}

function renderHud() {
  const s = ui.sim;
  if (!s) return;
  const dateShort = `${Math.min(s.month, s.maxMonths)}月${s.day}日 · ${s.timeOfDay}`;
  $('#hudMiniTime').textContent = `${Math.min(s.month, s.maxMonths)}月${s.day}日·${s.timeOfDay}`;
  $('#hudMiniCash').textContent = `¥${Math.round(s.cash)}`;
  $('#hudMiniCash').style.color = s.cash < 500 ? '#ff9cbc' : '';
  $('#hudMiniRent').textContent = `距租${s.daysToRent}天`;

  $('#hudMonth').textContent = dateShort;
  $('#hudCash').textContent = `¥${Math.round(s.cash)}`;
  $('#hudCash').style.color = s.cash < 500 ? '#ff9cbc' : '#eef3ef';
  $('#hudDebt').textContent = `¥${Math.round(s.debt)}`;
  $('#hudRent').textContent = `${s.daysToRent} 天 · ¥${s.monthlyRent}`;
  $('#hudWeather').textContent = `🌡️ ${s.weather}`;
  $('#hudFridge').textContent = `🧊 冰箱：${s.fridge.join('、')}`;

  if (s.lastDelta?.note) {
    $('#hudDeltaBadge').hidden = false;
    $('#hudDeltaBadge').textContent = `✦ ${s.lastDelta.note}`;
  } else {
    $('#hudDeltaBadge').hidden = true;
  }

  if (s.phonePing) {
    $('#phonePing').hidden = false;
    $('#phonePing').textContent = `📱 手机亮了一下：${s.phonePing}`;
  } else {
    $('#phonePing').hidden = true;
  }

  if (s.lastBill) {
    const b = s.lastBill;
    $('#billStrip').hidden = false;
    $('#billStrip').textContent =
      `上月结算｜合收 +¥${b.income} ｜ 房租 -¥${b.rent} ｜ 水电 -¥${b.utilities} ｜ 吃穿 -¥${b.food} ｜ 还债 -¥${b.debtPay} ｜ 杂费 -¥${b.misc} ｜ 净变动 ${b.net >= 0 ? '+' : ''}¥${b.net}`;
  } else {
    $('#billStrip').hidden = true;
  }

  const h = s.hidden;
  const rows = [
    ['疲劳', h.fatigue, 'amber'],
    ['无望度', h.despair, 'pink'],
    ['潮湿情欲', h.desire, 'pink'],
    ['羁绊', h.bond, ''],
    ['裂痕', h.crack, 'amber'],
    ['尊严', h.dignity, ''],
    ['希望', h.hope, ''],
    ['代价', h.cost, 'amber']
  ];
  $('#hiddenBars').innerHTML = rows.map(([label, val, cls]) => `
    <div class="stat-item">
      <div class="stat-item-top"><span>${label}</span><b>${Math.round(val)}</b></div>
      <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.round(val)}%"></div></div>
    </div>
  `).join('');

  syncPlayModeUI();
}

function addPage(label, month, isPrologue = false) {
  const page = {
    id: `p_${Date.now()}_${ui.pages.length}`,
    label,
    month,
    isPrologue,
    entries: []
  };
  ui.pages.push(page);
  ui.currentPageIdx = ui.pages.length - 1;
  renderPageView(true);
  return page;
}

function addEntryToLatestPage(tag, title, text, kind = '', extra = {}) {
  if (!ui.pages.length) addPage('第 1 个月', 1, false);
  ui.currentPageIdx = ui.pages.length - 1;
  const page = ui.pages[ui.currentPageIdx];
  page.entries.push({ tag, title, text, kind, ...extra });
  renderPageView(false);
}

function renderPageView(scrollToTop = false) {
  const total = ui.pages.length;
  const idx = Math.max(0, Math.min(ui.currentPageIdx, total - 1));
  ui.currentPageIdx = idx;
  const page = ui.pages[idx];

  $('#prevPageBtn').disabled = idx <= 0;
  $('#nextPageBtn').disabled = idx >= total - 1;
  $('#pageCountLabel').textContent = `${idx + 1} / ${Math.max(1, total)}`;

  const sel = $('#pageJumpSelect');
  sel.innerHTML = ui.pages.map((p, i) => `<option value="${i}" ${i === idx ? 'selected' : ''}>${p.label}</option>`).join('');

  const isLatest = idx === total - 1;
  $('#historyBanner').hidden = isLatest;

  const logEl = $('#storyLog');
  logEl.innerHTML = '';
  if (page) {
    page.entries.forEach(entry => {
      const el = document.createElement('article');
      el.className = `log-entry ${entry.kind || ''}`;
      el.innerHTML = `<span class="log-tag"></span>${entry.title ? '<h3></h3>' : ''}<p></p>`;
      el.querySelector('.log-tag').textContent = entry.tag;
      if (entry.title) el.querySelector('h3').textContent = entry.title;
      el.querySelector('p').textContent = entry.text;

      if (entry.canRetry && isLatest) {
        const act = document.createElement('div');
        act.className = 'log-entry-actions';
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn ghost compact-btn';
        retryBtn.textContent = '🔄 重新生成这一段';
        retryBtn.addEventListener('click', () => regenerateLastLiveTurn());
        act.append(retryBtn);
        el.append(act);
      }
      logEl.append(el);
    });
  }

  syncPlayModeUI();
  persistSession();

  if (scrollToTop) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (logEl.lastElementChild) {
    logEl.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

// Extract clickable A/B/C(D) choice buttons cleanly from a Live API reply!
function extractChoicesFromReply(rawText) {
  const lines = (rawText || '').split('\n');
  const choices = [];
  let firstChoiceIdx = -1;
  const choiceRe = /^\s*(?:[-*•]\s*)?(?:\*\*)?([A-D])(?:\*\*)?\s*[.。、:：)）]\s*(.+)$/;
  const trailingHintRe = /(?:你可以(?:选择|直接|自由)|或者(?:直接|自行|自己)?(?:输入|回复|接话|告诉)|也可以(?:直接|自由)|请(?:做出|输入|选择)|自由(?:输入|接话|发挥|回复)|回复\s*A\s*[\/、,，]?\s*B)/;
  const inlineTailRe = /\s*[（(【\[]?\s*(?:或者|或|也可以)?(?:直接|自行|自由)?(?:输入|回复|接话|发挥)[^）)】\]]*[）)】\]]?\s*$/;
  const expected = ['A', 'B', 'C', 'D'];

  const scanStart = Math.max(0, lines.length - 18);
  let sawBlankAfterChoice = false;
  for (let i = scanStart; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      if (choices.length > 0) sawBlankAfterChoice = true;
      continue;
    }
    const m = line.match(choiceRe);
    if (m && m[1] === expected[choices.length]) {
      if (firstChoiceIdx < 0) firstChoiceIdx = i;
      sawBlankAfterChoice = false;
      const cleanLabel = m[2]
        .replace(/^\*\*(.+?)\*\*/, '$1')
        .replace(inlineTailRe, '')
        .trim();
      choices.push({ key: m[1], label: cleanLabel });
    } else if (choices.length > 0) {
      // Never swallow trailing prompt-hint lines or anything after a blank line into choice C!
      if (sawBlankAfterChoice || trailingHintRe.test(line) || /^(?:或者|也可以|（|\(|【|---|\*\*\*|>)/.test(line)) {
        break;
      }
      if (line.length < 100 && !/^#/.test(line)) {
        choices[choices.length - 1].label += ' ' + line.replace(inlineTailRe, '').trim();
      }
    }
  }

  if (choices.length < 2) {
    return { body: rawText, choices: [] };
  }

  let cutIdx = firstChoiceIdx;
  for (let k = firstChoiceIdx - 1; k >= Math.max(0, firstChoiceIdx - 3); k--) {
    const t = lines[k].trim();
    if (!t) { cutIdx = k; continue; }
    if (/^(?:【|\[|\*\*|#+)?\s*(?:请做出|本轮抉择|你的选择|接下来|选项|抉择|回应)/.test(t) && t.length <= 36) {
      cutIdx = k;
      continue;
    }
    break;
  }

  const body = lines.slice(0, cutIdx).join('\n').trim();
  return { body: body || rawText, choices };
}

function submitLiveAction(text) {
  const txt = (text || '').trim();
  if (!txt || ui.busy || !ui.sim || ui.sim.finished) return;
  addPage(`${ui.sim.month}月${ui.sim.day}日 · 第${ui.pages.length + 1}幕`, ui.sim.month, false);
  addEntryToLatestPage('你的行动', '', txt, 'user');
  callLiveLlm(txt, { userVisibleText: txt, restoreInputOnFail: true });
}

function renderLiveChoicesForPage(page, isLatest) {
  const box = $('#liveChoices');
  const live = isLiveApiActive();
  const lastEntry = page?.entries?.[page.entries.length - 1];
  const choices = lastEntry?.liveChoices || [];

  if (!live || !isLatest || ui.sim?.finished || ui.busy || !choices.length) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }

  box.hidden = false;
  box.innerHTML = choices.map((ch, idx) => `
    <button class="choice-btn" type="button" data-live-idx="${idx}">
      <b>${ch.key}.</b>${ch.label}
    </button>
  `).join('');
  box.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const picked = choices[+btn.dataset.liveIdx];
      if (!picked) return;
      submitLiveAction(`${picked.key}. ${picked.label}`);
    });
  });
}

// Single source of truth for Play View buttons — guarantees ZERO duplicate buttons!
function syncPlayModeUI() {
  const s = ui.sim;
  if (!s) return;
  const isLatest = ui.currentPageIdx === ui.pages.length - 1;
  const page = ui.pages[ui.currentPageIdx];
  const onPrologue = Boolean(page?.isPrologue);
  const live = isLiveApiActive();

  if (s.finished) {
    $('#offlineChoices').hidden = true;
    $('#liveChoices').hidden = true;
    $('#liveInputForm').hidden = true;
    $('#offlineUtilityBar').hidden = true;
    $('#nightSceneOfflineBtn').hidden = true;
    return;
  }

  if (!isLatest) {
    // Reading an earlier turn page -> read-only
    $('#offlineChoices').hidden = true;
    $('#liveChoices').hidden = true;
    $('#liveInputForm').hidden = true;
    $('#offlineUtilityBar').hidden = true;
    $('#nightSceneOfflineBtn').hidden = true;
    return;
  }

  if (live) {
    $('#offlineChoices').hidden = true;
    $('#offlineUtilityBar').hidden = true;
    $('#nightSceneOfflineBtn').hidden = true;
    $('#liveInputForm').hidden = false;
    $('#regenLiveBtn').disabled = !ui.lastLiveTurn || ui.busy;
    $('#rescueDirectBtn').disabled = !ui.lastLiveTurn || ui.busy;
    $('#nightSceneApiBtn').disabled = ui.busy;
    $('#nextDayApiBtn').disabled = ui.busy;
    $('#nextMonthApiBtn').disabled = ui.busy;
    $('#earlyEndApiBtn').disabled = ui.busy;
    $('#sendLiveBtn').disabled = ui.busy;
    renderLiveChoicesForPage(page, isLatest);
  } else {
    $('#liveChoices').hidden = true;
    $('#liveInputForm').hidden = true;
    $('#offlineChoices').hidden = false;
    $('#offlineUtilityBar').hidden = false;
    $('#nightSceneOfflineBtn').hidden = onPrologue;
    $('#nightSceneOfflineBtn').disabled = Boolean(s.flags.nightUsedThisMonth);
    $('#nightSceneOfflineBtn').textContent = s.flags.nightUsedThisMonth ? '🌙 本月已熄灯缠绵过' : '🌙 熄灯 · 今晚回 1.2 米床';
  }
}

function resolveChoiceLabel(ch, s) {
  return typeof ch.label === 'function' ? ch.label(s) : ch.label;
  renderOfflineActionButtons();
}

function renderOfflineActionButtons() {
  const s = ui.sim;
  if (!s || isLiveApiActive() || s.finished) return;
  const page = ui.pages[ui.currentPageIdx];
  const box = $('#offlineChoices');

  if (page?.isPrologue) {
    box.innerHTML = `<button class="btn primary big-btn" id="enterMonth1Btn" type="button">推开铁门，开始第 1 天 →</button>`;
    $('#enterMonth1Btn').addEventListener('click', () => {
      addPage(`1月1日 · ${s.timeOfDay}`, 1, false);
      showOfflineEvent(ui.currentEvent || drawNextEvent(s));
    });
    return;
  }

  if (ui.awaitingNextMonth) {
    const shouldEndMonth = s.day >= 20;
    const nextLabel = shouldEndMonth
      ? (s.month >= s.maxMonths ? '走到终点 · 查看退租清算单 →' : `月底结算账单 · 进入第 ${s.month + 1} 个月 →`)
      : `翻到几天后 · 继续第 ${s.month} 个月 →`;

    box.innerHTML = `<button class="btn primary big-btn" id="flipNextTurnBtn" type="button">${nextLabel}</button>`;
    $('#flipNextTurnBtn').addEventListener('click', () => {
      if (shouldEndMonth) {
        const next = advanceMonth(s);
        renderHud();
        if (next.finished) {
          finishGameNow();
        } else {
          addPage(`${s.month}月${s.day}日 · ${s.timeOfDay}`, s.month, false);
          showOfflineEvent(next.event);
        }
      } else {
        const step = 9 + Math.floor(Math.random() * 4);
        const next = advanceDays(s, step, { chargeDailySpend: false });
        renderHud();
        if (next.finished) {
          finishGameNow();
        } else {
          addPage(`${s.month}月${s.day}日 · ${s.timeOfDay}`, s.month, false);
          showOfflineEvent(next.event);
        }
      }
    });
    return;
  }

  const ev = ui.currentEvent;
  if (!ev) return;
  box.innerHTML = ev.choices.map((ch, idx) => `
    <button class="choice-btn" type="button" data-choice="${idx}">
      <b>${['A', 'B', 'C'][idx]}.</b>${resolveChoiceLabel(ch, s)}
    </button>
  `).join('');
  box.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => handleOfflineChoice(+btn.dataset.choice));
  });
}

function showOfflineEvent(ev) {
  ui.currentEvent = ev;
  ui.awaitingNextMonth = false;
  const s = ui.sim;
  addEntryToLatestPage(`第 ${s.month} 月 · 第 ${s.day} 天 · ${s.timeOfDay}`, ev.title, ev.setup(s));
  renderOfflineActionButtons();
  syncPlayModeUI();
  persistSession();
}

function handleOfflineChoice(choiceIdx) {
  const s = ui.sim;
  const ev = ui.currentEvent;
  if (!s || !ev || s.finished) return;
  const ch = ev.choices[choiceIdx];
  const labelText = resolveChoiceLabel(ch, s);
  applyEffect(s, ch.fx, `${ev.title}→${labelText.slice(0, 14)}`);
  s.timeOfDay = '深夜';
  ui.awaitingNextMonth = true;
  renderHud();

  // One-turn-per-page: immediately turn to a clean new Aftermath Page!
  addPage(`${s.month}月${s.day}日 · 余波`, s.month, false);
  addEntryToLatestPage('你的选择', '', labelText, 'user');
  addEntryToLatestPage(`今夜余波 · ${s.month}月${s.day}日`, '', ch.result(s), 'result');
  renderOfflineActionButtons();
  persistSession();
}

function renderEndingCard(ending, showAiRegen = false) {
  ui.sim.finished = true;
  ui.sim.ending = ending;
  syncPlayModeUI();
  $('#endingReceipt').hidden = false;
  $('#endDate').textContent = ending.date;
  $('#endTitle').textContent = `《${ending.title}》`;
  $('#endSubtitle').textContent = ending.subtitle;
  $('#endEpilogue').textContent = ending.epilogue;
  $('#regenEndingBtn').hidden = !showAiRegen;

  const l = ending.ledger;
  $('#endStats').innerHTML = [
    ['同住时长', `${l.months} 个月`],
    ['退租余额', `¥${l.cash}`],
    ['剩余负债', `¥${l.debt}`],
    ['关系羁绊', `${l.bond} / 100`],
    ['尊严保留', `${l.dignity} / 100`],
    ['尚存希望', `${l.hope} / 100`]
  ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
  $('#endingReceipt').scrollIntoView({ behavior: 'smooth', block: 'start' });
  persistSession();
}

function parseAiEndingReply(text, baseEnding) {
  const titleM = text.match(/【结局标题】\s*([^\n]+)/);
  const subM = text.match(/【时间副标题】\s*([^\n]+)/);
  const epiM = text.match(/【退租终章】\s*([\s\S]+)/);
  const cleanTitle = (titleM ? titleM[1] : baseEnding.title).replace(/[《》]/g, '').trim();
  const cleanSub = (subM ? subM[1] : baseEnding.subtitle).trim();
  const cleanEpi = (epiM ? epiM[1] : text).trim();
  return {
    ...baseEnding,
    title: cleanTitle || baseEnding.title,
    subtitle: cleanSub || baseEnding.subtitle,
    epilogue: cleanEpi || baseEnding.epilogue
  };
}

async function generateLiveEnding(baseEnding) {
  const { baseUrl, apiKey, model } = ui.api;
  renderEndingCard({
    ...baseEnding,
    title: '正在结算这一局的退租终章…',
    subtitle: '大模型正在结合你们刚才演过的所有片段写专属结局',
    epilogue: '请稍等几秒，正在收束你们这间出租屋里的所有记忆、账单与余温……'
  }, true);
  $('#regenEndingBtn').disabled = true;

  try {
    const endpoint = baseUrl.replace(/\/+$/, '') + '/chat/completions';
    const messages = [
      { role: 'system', content: buildSystemCraftPrompt(ui.sim, 'live') },
      ...ui.chatHistory.slice(-16),
      { role: 'user', content: buildEndingPrompt(ui.sim, baseEnding) }
    ];
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({ model, messages, temperature: 0.88 })
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('模型未返回终章内容');
    renderEndingCard(parseAiEndingReply(reply, baseEnding), true);
  } catch (err) {
    renderEndingCard({
      ...baseEnding,
      subtitle: `${baseEnding.subtitle}（模型生成失败：${err.message}，已展示离线结算，可点下方重试）`
    }, true);
  } finally {
    $('#regenEndingBtn').disabled = false;
  }
}

function finishGameNow() {
  if (!ui.sim) return;
  const baseEnding = resolveEnding(ui.sim);
  if (isLiveApiActive()) {
    generateLiveEnding(baseEnding);
  } else {
    renderEndingCard(baseEnding, false);
  }
}

// ==================== BYO-API LIVE LLM CALLS (WITH REGEN & ANTI-SHRINK RESCUE) ====================
async function callLiveLlm(promptText, opts = {}) {
  if (ui.busy) return;
  const { baseUrl, apiKey, model } = ui.api;
  if (!baseUrl || !apiKey || !model) {
    alert('请先在右上角「⚡ 自填 API」里配好网址、Key 和模型。');
    return;
  }

  const pageIdx = ui.pages.length - 1;
  const page = ui.pages[pageIdx];

  if (!opts.isRegen && !opts.isRescue) {
    ui.lastLiveTurn = {
      promptText,
      userVisibleText: opts.userVisibleText || '',
      passEventSeed: Boolean(opts.passEventSeed),
      historyLenBefore: ui.chatHistory.length,
      pageIdx
    };
  }

  ui.busy = true;
  syncPlayModeUI();
  $('#sendLiveBtn').textContent = opts.isRescue ? '正在直白重写…' : '小机子正在写…';

  // Insert a temporary typing indicator entry
  const loadingIdx = page.entries.length;
  page.entries.push({
    tag: `MONTH ${ui.sim.month} · LIVE DM`,
    title: '',
    text: opts.isRescue ? '正在按第一人称与直球尺度重新落笔…' : '正在续写这一幕…',
    kind: 'result',
    isLoading: true
  });
  renderPageView(false);

  try {
    const endpoint = baseUrl.replace(/\/+$/, '') + '/chat/completions';
    const ctx = buildTurnContextPrompt(ui.sim, opts.passEventSeed ? ui.currentEvent : null);
    const messages = [
      { role: 'system', content: buildSystemCraftPrompt(ui.sim, 'live') },
      ...ui.chatHistory.slice(-14),
      { role: 'user', content: `${ctx}\n\n【本轮指令】\n${promptText}` }
    ];
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({ model, messages, temperature: 0.92 })
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${(await resp.text()).slice(0, 180)}`);
    const data = await resp.json();
    const rawReply = data.choices?.[0]?.message?.content?.trim();
    if (!rawReply) throw new Error('模型返回空正文');

    // Parse & strip invisible <!--STATE:{...}--> patch to update HUD every turn!
    const patched = extractAndApplyLiveStatePatch(ui.sim, rawReply);
    const fullCleanReply = patched.cleanText || rawReply;
    const parsedChoices = extractChoicesFromReply(fullCleanReply);

    if (opts.isRescue && ui.chatHistory.length >= 1 && ui.chatHistory[ui.chatHistory.length - 1].role === 'assistant') {
      ui.chatHistory[ui.chatHistory.length - 1].content = fullCleanReply;
    } else {
      ui.chatHistory.push({ role: 'user', content: promptText }, { role: 'assistant', content: fullCleanReply });
    }

    page.label = `${ui.sim.month}月${ui.sim.day}日 · ${ui.sim.timeOfDay}`;
    page.entries[loadingIdx] = {
      tag: opts.isRescue
        ? `${ui.sim.month}月${ui.sim.day}日 · 直白重写`
        : `${ui.sim.month}月${ui.sim.day}日 · ${ui.sim.timeOfDay}`,
      title: '',
      text: parsedChoices.body,
      liveChoices: parsedChoices.choices,
      kind: opts.isNight ? 'night' : 'result'
    };
    renderHud();
    renderPageView(true);
  } catch (err) {
    page.entries[loadingIdx] = {
      tag: 'API 生成中断',
      title: '',
      text: `本次生成失败：${err.message}\n（你的上下文没有丢失，可以直接点下方「重新生成这一段」重试，或检查右上角 API 配置。）`,
      kind: 'error',
      canRetry: true
    };
    if (opts.restoreInputOnFail && opts.userVisibleText) {
      $('#liveUserInput').value = opts.userVisibleText;
    }
    renderPageView(false);
  } finally {
    ui.busy = false;
    $('#sendLiveBtn').textContent = '发送续演 →';
    syncPlayModeUI();
  }
}

function regenerateLastLiveTurn() {
  if (ui.busy || !ui.lastLiveTurn) return;
  const last = ui.lastLiveTurn;
  ui.chatHistory = ui.chatHistory.slice(0, last.historyLenBefore);
  const page = ui.pages[last.pageIdx];
  if (page && page.entries.length) {
    const tail = page.entries[page.entries.length - 1];
    if (tail.kind === 'result' || tail.kind === 'night' || tail.kind === 'error') {
      page.entries.pop();
    }
  }
  ui.currentPageIdx = last.pageIdx;
  callLiveLlm(last.promptText, {
    isRegen: true,
    passEventSeed: last.passEventSeed
  });
}

function rescueDirectLastTurn() {
  if (ui.busy || !ui.lastLiveTurn) return;
  const page = ui.pages[ui.pages.length - 1];
  if (page && page.entries.length) {
    const tail = page.entries[page.entries.length - 1];
    if (tail.kind === 'result' || tail.kind === 'night' || tail.kind === 'error') {
      page.entries.pop();
    }
  }
  ui.currentPageIdx = ui.pages.length - 1;
  callLiveLlm(buildRescueDirectPrompt(ui.sim), { isRescue: true });
}

// ==================== GAME LIFECYCLE ====================
function startGame() {
  ui.sim = createInitialState(readSetupConfig());
  ui.pages = [];
  ui.currentPageIdx = 0;
  ui.chatHistory = [];
  ui.lastLiveTurn = null;
  $('#endingReceipt').hidden = true;
  showView('play');
  renderHud();
  updateEngineBadge();

  const ev = drawNextEvent(ui.sim);
  ui.currentEvent = ev;

  if (isLiveApiActive()) {
    // Live API mode SKIPS both offline preset prologue AND preset phonePing — LLM triggers unexpected phone messages naturally!
    ui.sim.phonePing = '';
    renderHud();
    const pov = getPOV(ui.sim);
    addPage(`1月1日 · ${ui.sim.timeOfDay}`, 1, false);
    const openingInstruction = pov.isDual
      ? `请直接以「${ui.sim.literaryStyle.name}」的叙事美学，先写一段极具代入感的搬入前情与环境白描，随即顺势切入第 1 月第 1 天傍晚的第一幕，并给出 3 个自然抉择（A/B/C），末尾附上隐藏 <!--STATE:{...}--> 状态增量。`
      : `请死锁人称（你扮演 ${pov.partner.name} 一律自称「我」，玩家扮演 ${pov.me.name} 一律称为「你」，绝不写反或写成第三人称），用「${ui.sim.literaryStyle.name}」的美学质感，先交代我们是如何带着各自职业、学历和负债搬进这间屋子的，随后直接拉起第 1 月第 1 天傍晚的第一幕，并给出 3 个贴合你性别与处境的选项（A/B/C），末尾附上隐藏 <!--STATE:{...}--> 状态增量。`;
    callLiveLlm(openingInstruction, { passEventSeed: true });
  } else {
    // Offline mode: Prologue page -> click button -> flips cleanly to Page "第 1 月 · 第 1 天"
    addPage('序幕 · 入住', 0, true);
    addEntryToLatestPage(`PROLOGUE · ${ui.sim.literaryStyle.name}`, `入住序幕 · ${ui.sim.housing.name}`, ui.sim.prologue, 'prologue');
    renderOfflineActionButtons();
    syncPlayModeUI();
    persistSession();
  }
}

// ==================== PNG RECEIPT EXPORT ====================
function wrapLines(ctx, text, maxW) {
  const lines = [];
  let line = '';
  for (const ch of text) {
    if (ch === '\n') { lines.push(line); line = ''; continue; }
    if (ctx.measureText(line + ch).width > maxW) {
      lines.push(line);
      line = ch;
    } else {
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function exportReceiptPng() {
  const end = ui.sim?.ending;
  if (!end) return;
  const W = 900;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = '400 24px "Microsoft YaHei", sans-serif';
  const epiLines = wrapLines(ctx, end.epilogue, W - 150);
  const H = Math.max(1080, 560 + epiLines.length * 39 + 210);
  c.width = W;
  c.height = H;

  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0c1312');
  g.addColorStop(1, '#181016');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(230, 184, 106, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.fillStyle = '#e6b86a';
  ctx.font = '700 20px monospace';
  ctx.fillText('MOVE-OUT LEDGER · 出租屋退租清算单', 72, 92);
  ctx.fillText(end.date, W - 220, 92);

  ctx.fillStyle = '#f4efe2';
  ctx.font = '800 46px "Microsoft YaHei", sans-serif';
  ctx.fillText(`《${end.title}》`, 68, 178);

  ctx.fillStyle = '#7be2c3';
  ctx.font = '600 22px "Microsoft YaHei", sans-serif';
  ctx.fillText(end.subtitle, 72, 224);

  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.moveTo(72, 256); ctx.lineTo(W - 72, 256); ctx.stroke();

  ctx.fillStyle = '#dfe7e2';
  ctx.font = '400 24px "Microsoft YaHei", sans-serif';
  epiLines.forEach((ln, i) => ctx.fillText(ln, 72, 312 + i * 39));

  const l = end.ledger;
  const stats = [
    ['同住时长', `${l.months} 个月`],
    ['退租现金', `¥${l.cash}`],
    ['剩余负债', `¥${l.debt}`],
    ['关系羁绊', `${l.bond}/100`],
    ['尊严保留', `${l.dignity}/100`],
    ['尚存希望', `${l.hope}/100`]
  ];
  const baseY = Math.max(660, 340 + epiLines.length * 39);
  stats.forEach(([k, v], i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 72 + col * 255;
    const y = baseY + row * 94;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 236, 76);
    ctx.fillStyle = '#9aaea7';
    ctx.font = '500 18px "Microsoft YaHei", sans-serif';
    ctx.fillText(k, x + 16, y + 28);
    ctx.fillStyle = '#f4efe2';
    ctx.font = '700 26px monospace';
    ctx.fillText(v, x + 16, y + 60);
  });

  ctx.fillStyle = '#8b9d96';
  ctx.font = '500 18px "Microsoft YaHei", sans-serif';
  ctx.fillText(`居住于：${l.housing} ｜ 出租屋文学模拟器 · 1.2米铁架床`, 72, H - 68);

  const a = document.createElement('a');
  a.download = `退租清算单-${end.title}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
}

// ==================== WIRE EVENTS ====================
function wireEvents() {
  $('#brandHomeBtn').addEventListener('click', () => showView('setup'));
  $('#backToSetupBtn').addEventListener('click', () => showView('setup'));
  $('#promptBackBtn').addEventListener('click', () => showView('setup'));

  // Repo & MCP Modal
  const openMcpModal = () => {
    $('#mcpConfigPreview').textContent = getMcpConfigText();
    $('#mcpModal').hidden = false;
  };
  const closeMcpModal = () => { $('#mcpModal').hidden = true; };
  $('#openMcpBtn').addEventListener('click', openMcpModal);
  $('#closeMcpBtn').addEventListener('click', closeMcpModal);
  $('#closeMcpBtn2').addEventListener('click', closeMcpModal);
  $('#mcpModal').addEventListener('click', e => {
    if (e.target === $('#mcpModal')) closeMcpModal();
  });

  $('#startOfflineBtn').addEventListener('click', () => {
    if (ui.api.enabled) {
      saveApiCfg({ ...ui.api, enabled: false });
    }
    startGame();
  });

  $('#startApiBtn').addEventListener('click', () => {
    if (!ui.api.baseUrl || !ui.api.apiKey || !ui.api.model) {
      openApiModal();
      return;
    }
    saveApiCfg({ ...ui.api, enabled: true });
    startGame();
  });

  $('#goPromptBtn').addEventListener('click', () => showView('prompt'));
  $('#toggleHudDrawerBtn').addEventListener('click', () => {
    const drawer = $('#hudDrawer');
    drawer.hidden = !drawer.hidden;
    const expanded = !drawer.hidden;
    $('#toggleHudDrawerBtn').setAttribute('aria-expanded', String(expanded));
    $('#toggleHudDrawerBtn').textContent = expanded ? '收起屋况 ▴' : '屋况与心电图 ▾';
  });

  // Page turning controls
  $('#prevPageBtn').addEventListener('click', () => {
    if (ui.currentPageIdx > 0) {
      ui.currentPageIdx -= 1;
      renderPageView(true);
    }
  });
  $('#nextPageBtn').addEventListener('click', () => {
    if (ui.currentPageIdx < ui.pages.length - 1) {
      ui.currentPageIdx += 1;
      renderPageView(true);
    }
  });
  $('#pageJumpSelect').addEventListener('change', () => {
    ui.currentPageIdx = Number($('#pageJumpSelect').value) || 0;
    renderPageView(true);
  });
  $('#jumpLatestBtn').addEventListener('click', () => {
    ui.currentPageIdx = ui.pages.length - 1;
    renderPageView(true);
  });

  // Active "Lights Out · 1.2m Iron Bed" in Offline Mode — turns to its own clean page!
  $('#nightSceneOfflineBtn').addEventListener('click', () => {
    if (!ui.sim || ui.sim.finished || ui.sim.flags.nightUsedThisMonth) return;
    const sc = drawNightScene(ui.sim);
    renderHud();
    addPage(`${ui.sim.month}月${ui.sim.day}日 · 熄灯夜`, ui.sim.month, false);
    addEntryToLatestPage('MIDNIGHT · 1.2米铁架床', sc.title, sc.prose, 'night');
  });

  // Active "Lights Out · Midnight Intimacy" in Live API Mode — turns to its own clean page!
  $('#nightSceneApiBtn').addEventListener('click', () => {
    if (!ui.sim || ui.sim.finished || ui.busy) return;
    ui.sim.flags.nightUsedThisMonth = true;
    ui.sim.timeOfDay = '深夜';
    applyEffect(ui.sim, { desire: +12, bond: +8, fatigue: +4 }, '熄灯回 1.2 米床缠绵');
    renderHud();
    const pov = getPOV(ui.sim);
    addPage(`${ui.sim.month}月${ui.sim.day}日 · 熄灯`, ui.sim.month, false);
    addEntryToLatestPage('你的行动', '', '熄灯，今晚回 1.2 米铁架床。', 'user');
    const povHint = pov.isDual
      ? '双视角特写'
      : `死锁人称（${pov.partner.name}=我，${pov.me.name}=你）`;
    callLiveLlm(
      `今晚什么账单和烦心事都先不管了，你把灯按灭贴上来回到这张吱呀响的 1.2 米铁架床上。请遵循${povHint}、双方真实性别、当前「${HEAT_LEVELS[ui.sim.heat].label}」尺度和「${ui.sim.literaryStyle.name}」美学，写一场极有质感、绝不缩词不拉灯的深夜亲密戏，并留一个滚烫又扎心的余韵钩子，末尾附隐藏 <!--STATE:{...}-->。`,
      { isNight: true }
    );
  });

  // Regenerate & Anti-Shrink Rescue buttons
  $('#regenLiveBtn').addEventListener('click', () => regenerateLastLiveTurn());
  $('#rescueDirectBtn').addEventListener('click', () => rescueDirectLastTurn());

  // Live API form submit — ONE TURN PER PAGE!
  $('#liveInputForm').addEventListener('submit', e => {
    e.preventDefault();
    const txt = $('#liveUserInput').value.trim();
    if (!txt || ui.busy) return;
    $('#liveUserInput').value = '';
    submitLiveAction(txt);
  });

  // Daily cycle advance button in Live API Mode
  $('#nextDayApiBtn').addEventListener('click', () => {
    if (!ui.sim || ui.busy) return;
    const res = advanceDays(ui.sim, 1, { chargeDailySpend: true });
    ui.sim.phonePing = ''; // Let LLM decide whether an unexpected phone ping fires today
    renderHud();
    if (res.finished) {
      finishGameNow();
    } else {
      ui.currentEvent = res.event || ui.currentEvent;
      addPage(`${ui.sim.month}月${ui.sim.day}日 · ${ui.sim.timeOfDay}`, ui.sim.month, false);
      const billNote = res.monthRolled ? `（顺带跨月结算了房租工资账单，当前现金 ¥${Math.round(ui.sim.cash)}）` : `（日常吃穿花掉 ¥${res.dailySpend}，当前现金 ¥${Math.round(ui.sim.cash)}，距交租还有 ${ui.sim.daysToRent} 天）`;
      callLiveLlm(
        `时间推进到了第 ${ui.sim.month} 月第 ${ui.sim.day} 天的${ui.sim.timeOfDay}${billNote}。请顺着前面真实发生过的情节，保持人称死锁，自然拉开这一天的新场景与压力，并在末尾附隐藏 <!--STATE:{...}-->。`,
        { passEventSeed: true }
      );
    }
  });

  // Monthly settlement jump button in Live API Mode
  $('#nextMonthApiBtn').addEventListener('click', () => {
    if (!ui.sim || ui.busy) return;
    const next = advanceMonth(ui.sim);
    ui.sim.phonePing = ''; // Let LLM decide whether an unexpected phone ping fires
    renderHud();
    if (next.finished) {
      finishGameNow();
    } else {
      ui.currentEvent = next.event;
      addPage(`${ui.sim.month}月1日 · 月底结账`, ui.sim.month, false);
      callLiveLlm(
        `时间翻到第 ${ui.sim.month} 个月第 1 天，刚结算完上个月的房租、水电、工资与还债账单（当前现金余额 ¥${Math.round(ui.sim.cash)}）。请顺着我们前面真实发生过的情节，保持人称死锁，自然写出这个新月份的第一幕，并在末尾附隐藏 <!--STATE:{...}-->。`,
        { passEventSeed: true }
      );
    }
  });

  $('#earlyEndBtn').addEventListener('click', () => finishGameNow());
  $('#earlyEndApiBtn').addEventListener('click', () => finishGameNow());
  $('#regenEndingBtn').addEventListener('click', () => {
    if (!ui.sim) return;
    generateLiveEnding(resolveEnding(ui.sim));
  });
  $('#playAgainBtn').addEventListener('click', () => showView('setup'));
  $('#exportPngBtn').addEventListener('click', exportReceiptPng);

  $('#copyDmPromptBtn').addEventListener('click', async () => {
    await navigator.clipboard.writeText($('#dmPromptPreview').textContent);
    $('#copyDmPromptBtn').textContent = '✓ 已复制，直接贴给小机子开玩';
    setTimeout(() => { $('#copyDmPromptBtn').textContent = '📋 一键复制发给官端小机子'; }, 2000);
  });
  $('#copyMcpBtn').addEventListener('click', async () => {
    await navigator.clipboard.writeText($('#mcpConfigPreview').textContent);
    $('#copyMcpBtn').textContent = '✓ 已复制 JSON';
    setTimeout(() => { $('#copyMcpBtn').textContent = '复制 MCP 配置 JSON'; }, 1800);
  });

  // API Modal + Smart Paste + Fetch Models
  const openApiModal = () => {
    $('#smartPasteInput').value = '';
    $('#parseStatus').textContent = '';
    $('#fetchModelsStatus').textContent = '';
    $('#apiBase').value = ui.api.baseUrl || '';
    $('#apiKey').value = ui.api.apiKey || '';
    $('#apiModelCustom').value = ui.api.model || '';
    populateModelSelect(ui.fetchedModels, ui.api.model || '');
    $('#apiEnableToggle').checked = Boolean(ui.api.enabled);
    $('#apiModal').hidden = false;
  };
  $('#openApiBtn').addEventListener('click', openApiModal);
  $('#closeApiBtn').addEventListener('click', () => { $('#apiModal').hidden = true; });
  $('#apiModal').addEventListener('click', e => {
    if (e.target === $('#apiModal')) $('#apiModal').hidden = true;
  });

  $('#smartParseBtn').addEventListener('click', () => {
    const res = parseSmartCredentials($('#smartPasteInput').value);
    const hits = [];
    if (res.baseUrl) { $('#apiBase').value = res.baseUrl; hits.push('网址'); }
    if (res.apiKey) { $('#apiKey').value = res.apiKey; hits.push('API Key'); }
    if (res.model) { $('#apiModelCustom').value = res.model; hits.push(`模型(${res.model})`); }
    const st = $('#parseStatus');
    if (hits.length) {
      st.textContent = `✓ 已自动识别：${hits.join(' + ')}。现在可以点「拉取可用模型」啦！`;
      st.className = 'parse-status ok';
    } else {
      st.textContent = '没识别到网址或 sk-... 密钥，请确认粘贴内容里包含完整地址和 Key。';
      st.className = 'parse-status warn';
    }
  });

  $('#fetchModelsBtn').addEventListener('click', fetchModelsList);
  $('#apiModelSelect').addEventListener('change', () => {
    const picked = $('#apiModelSelect').value;
    if (picked) $('#apiModelCustom').value = picked;
  });

  $('#apiForm').addEventListener('submit', e => {
    e.preventDefault();
    const chosenModel = $('#apiModelCustom').value.trim() || $('#apiModelSelect').value.trim();
    saveApiCfg({
      baseUrl: $('#apiBase').value.trim(),
      apiKey: $('#apiKey').value.trim(),
      model: chosenModel,
      enabled: $('#apiEnableToggle').checked
    });
    $('#apiModal').hidden = true;
  });

  $('#clearApiBtn').addEventListener('click', () => {
    localStorage.removeItem(API_STORE_KEY);
    localStorage.removeItem('rental_sim_api_cfg_v1');
    ui.fetchedModels = [];
    saveApiCfg({ baseUrl: '', apiKey: '', model: '', enabled: false });
    $('#apiBase').value = '';
    $('#apiKey').value = '';
    $('#apiModelCustom').value = '';
    populateModelSelect([], '');
    $('#apiEnableToggle').checked = false;
  });
}

function restoreSessionOnLoad(autoEnter = true) {
  try {
    const raw = localStorage.getItem(SAVE_STORE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data?.sim || !Array.isArray(data.pages) || !data.pages.length) return false;

    ui.sim = data.sim;
    ui.pages = data.pages;
    ui.currentPageIdx = Math.max(0, Math.min(data.currentPageIdx ?? data.pages.length - 1, data.pages.length - 1));
    ui.chatHistory = Array.isArray(data.chatHistory) ? data.chatHistory : [];
    ui.lastLiveTurn = data.lastLiveTurn || null;
    ui.awaitingNextMonth = Boolean(data.awaitingNextMonth);
    ui.currentEvent = EVENTS.find(e => e.id === data.currentEventId) || null;

    refreshResumeBanner();
    if (autoEnter && data.activeView === 'play') {
      ui.activeView = 'play';
      $('#viewSetup').hidden = true;
      $('#viewPrompt').hidden = true;
      $('#viewPlay').hidden = false;
      $('#backToSetupBtn').hidden = false;
      renderHud();
      renderPageView(true);
      if (ui.sim.finished && ui.sim.ending) {
        renderEndingCard(ui.sim.ending, isLiveApiActive());
      } else {
        $('#endingReceipt').hidden = true;
        renderOfflineActionButtons();
      }
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

initSetupForm();
wireEvents();
$('#resumeGameBtn').addEventListener('click', () => {
  if (!ui.sim) restoreSessionOnLoad(false);
  if (!ui.sim) return;
  showView('play');
  renderHud();
  renderPageView(true);
  if (ui.sim.finished && ui.sim.ending) {
    renderEndingCard(ui.sim.ending, isLiveApiActive());
  } else {
    $('#endingReceipt').hidden = true;
    renderOfflineActionButtons();
  }
});
$('#clearSaveBtn').addEventListener('click', () => clearSavedSession());
updateEngineBadge();
restoreSessionOnLoad(true);
refreshResumeBanner();
