import {
  HOUSING_OPTIONS, EDUCATION_OPTIONS, JOB_OPTIONS, DEBT_OPTIONS,
  RELATIONSHIP_STAGES, findLiteraryStyle,
  estimateMonthlyIncome, estimateDebtSummary, generateOpeningPrologue
} from './presets.js';
import { EVENTS, NIGHT_SCENES } from './events.js';
import { resolveEnding } from './endings.js';

const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n));

const FRIDGE_POOR = [
  ['半颗发蔫的大白菜', '两个鸡蛋', '半瓶见底的老干妈'],
  ['三包临期红烧牛肉面', '两根淀粉肠', '半瓶凉白开'],
  ['隔夜蛋炒饭', '半罐打折啤酒', '一根发软黄瓜'],
  ['冻得发白的速冻水饺半袋', '一袋榨菜', '两个碰软的西红柿']
];
const FRIDGE_OK = [
  ['半斤五花肉', '一把油麦菜', '两瓶冰啤酒'],
  ['一盒十块钱碰伤草莓', '四个鸡蛋', '一盒冰牛奶'],
  ['排骨半斤', '嫩豆腐', '两罐冰可乐']
];
const ROOM_WEATHERS = [
  '闷热 35°C · 摇头扇吱呀转',
  '暴雨夜 · 窗外积水映着红霓虹',
  '回南天 · 墙皮顺着缝往下冒水珠',
  '深夜微凉 · 楼下大排档辣椒油烟味',
  '湿冷寒夜 · 薄被子怎么捂都漏风',
  '雷雨前气压极低 · 空气黏在皮肤上'
];
export const TIME_SLOTS = ['清晨', '午后', '傍晚', '深夜', '凌晨'];

// Strictly job-matched phone notifications
const JOB_PINGS = {
  delivery: c => `【骑手端 · ${c.name}】昨夜 22:18 订单超时 4 分钟收到差评，已自动扣款 ¥50。`,
  waiter: c => `【大排档店长 · ${c.name}】3号桌客人投诉上菜慢，今晚收摊留下来把后厨油污冲干净再走。`,
  factory: c => `【产线组长 · ${c.name}】今晚临时加两小时夜班，不去的自己写请假条扣全勤 ¥300。`,
  construction: c => `【工地工头 · ${c.name}】上月工钱甲方还没拨款，这周先各发五百生活费顶着。`,
  mechanic: c => `【修车行师傅 · ${c.name}】明天早上七点半提前来把那台面包车底盘清了，别又满手黑油蹭坐垫上。`,
  salon: c => `【美发店群 · ${c.name}】本月办卡业绩垫底，明天开早会挨个检讨，洗头提成降两个点。`,
  nightclub: c => `【领班消息 · ${c.name}】888 包厢点名找你续场，今晚小费给得大方，化好妆十点前到。`,
  massage: c => `【足浴前台 · ${c.name}】晚班加两个点钟，老客指定你按，手劲稳点别甩脸子。`,
  streamer: c => `【直播后台 · ${c.name}】榜一大哥发来私信：“下播了没？别总在镜头前笑，出来吃顿夜宵我给你刷十个嘉年华。”`,
  escort: c => `【陌生联系人 · ${c.name}】“老地方酒店，十一点前过来，账还是按上次给，别磨蹭。”`,
  stall: c => `【城中村摊主群 · ${c.name}】今晚八点半城管突击查占道，夜市口那排铁板车赶紧往巷子里挪！`,
  security: c => `【物业队长 · ${c.name}】夜班监控拍到你凌晨三点眯了十分钟，扣五十，下次直接换人。`,
  driver: c => `【车队调度 · ${c.name}】凌晨两点机场有一趟急单加价一百，跑不跑？不跑给别人了。`,
  unemployed: c => `【招聘软件 · ${c.name}】您投递的「仓库文员」已被对方标记为“不合适”。日结群里有明天装卸工 ¥160/天。`
};

export function generatePhonePing(state) {
  const pings = [];
  const jobPingA = JOB_PINGS[state.charA.job.id];
  const jobPingB = JOB_PINGS[state.charB.job.id];
  if (jobPingA) pings.push(jobPingA(state.charA));
  if (jobPingB) pings.push(jobPingB(state.charB));

  if (state.debt > 0) {
    const debtor = state.charA.debt.amount >= state.charB.debt.amount ? state.charA : state.charB;
    pings.push(`【分期提醒 · ${debtor.name}】本月最低应还 ¥${state.monthlyDebt || 900}，逾期将产生违约金并联系紧急联系人。`);
  }
  if (state.cash < 800) {
    pings.push(`【银行短信】尾号 4912 的储蓄卡当前活期余额 ¥${Math.round(state.cash)}.40。`);
  }
  pings.push(`【房东老陈】这月水电一共 ¥${state.housing.utilities + 32}，水表拍照发你了，明晚前转过来。`);
  if (state.hidden.crack >= 36) {
    pings.push(`【微信置顶】你们上一条消息还停留在中午那句“晚上不用等我吃饭了”。`);
  }
  return pings[Math.floor(Math.random() * pings.length)];
}

export function createInitialState(config = {}) {
  const housing = HOUSING_OPTIONS.find(h => h.id === config.housingId) || HOUSING_OPTIONS[0];
  const relation = RELATIONSHIP_STAGES.find(r => r.id === config.relationId) || RELATIONSHIP_STAGES[0];
  const literaryStyle = findLiteraryStyle(config.literaryStyleId);

  const fallbackEdu = EDUCATION_OPTIONS.find(e => e.id === config.educationId) || EDUCATION_OPTIONS[2];
  const fallbackDebtA = DEBT_OPTIONS.find(d => d.id === config.debtId) || DEBT_OPTIONS[1];
  const fallbackDebtB = DEBT_OPTIONS[0];

  const jobA = JOB_OPTIONS.find(j => j.id === config.charA?.jobId) || JOB_OPTIONS[1];
  const jobB = JOB_OPTIONS.find(j => j.id === config.charB?.jobId) || JOB_OPTIONS[0];
  const eduA = EDUCATION_OPTIONS.find(e => e.id === config.charA?.educationId) || fallbackEdu;
  const eduB = EDUCATION_OPTIONS.find(e => e.id === config.charB?.educationId) || fallbackEdu;
  const debtA = DEBT_OPTIONS.find(d => d.id === config.charA?.debtId) || fallbackDebtA;
  const debtB = DEBT_OPTIONS.find(d => d.id === config.charB?.debtId) || fallbackDebtB;

  const charA = {
    name: (config.charA?.name || '').trim() || '阿晚',
    gender: config.charA?.gender === 'male' ? 'male' : 'female',
    job: jobA,
    education: eduA,
    debt: debtA,
    looks: Number(config.charA?.looks ?? 2),
    ambition: Number(config.charA?.ambition ?? 2),
    romance: Number(config.charA?.romance ?? 3)
  };
  const charB = {
    name: (config.charB?.name || '').trim() || '阿野',
    gender: config.charB?.gender === 'female' ? 'female' : 'male',
    job: jobB,
    education: eduB,
    debt: debtB,
    looks: Number(config.charB?.looks ?? 2),
    ambition: Number(config.charB?.ambition ?? 2),
    romance: Number(config.charB?.romance ?? 2)
  };

  const debtSum = estimateDebtSummary(charA, charB);
  const moralLevel = config.moral?.level || 'grey';
  const moralFlags = Array.isArray(config.moral?.flags) ? config.moral.flags : ['temptation', 'toxic_push'];

  const eduGapCrack = Math.abs(eduA.rank - eduB.rank) >= 2 ? 6 : 0;
  const debtGapCrack = (debtA.amount > 0) !== (debtB.amount > 0) ? 5 : 0;

  const startHope = clamp(
    relation.hope - housing.baseDespair * 0.25 + (charA.ambition + charB.ambition - 4) * 5 - (debtSum.totalDebt > 0 ? 7 : 0)
  );

  const state = {
    id: 'sim_' + Date.now().toString(36),
    month: 1,
    day: 1, // 1..30 within current month
    timeOfDay: '傍晚',
    turn: 1,
    maxMonths: Number(config.maxMonths || 12),
    daysToRent: 29,
    playerRole: config.playerRole || 'A',
    heat: config.heat || 'hot',
    housing,
    relation,
    literaryStyle,
    charA,
    charB,
    moral: { level: moralLevel, flags: moralFlags },
    monthlyRent: housing.rent,
    monthlyDebt: debtSum.monthlyDebt,
    payBonus: 0,
    cash: debtSum.startCash,
    debt: debtSum.totalDebt,
    fridge: [...housing.fridge],
    weather: ROOM_WEATHERS[0],
    phonePing: '',
    hidden: {
      fatigue: clamp(32 + Math.round((jobA.fatigue + jobB.fatigue) / 2)),
      despair: clamp(housing.baseDespair + (debtSum.totalDebt > 15000 ? 10 : 0) + (debtSum.totalDebt > 35000 ? 6 : 0)),
      desire: clamp(relation.desire + (charA.romance + charB.romance - 4) * 3),
      bond: clamp(relation.bond),
      crack: clamp(relation.crack + eduGapCrack + debtGapCrack + (moralFlags.includes('toxic_push') ? 5 : 0)),
      dignity: clamp(68 + jobA.dignity + jobB.dignity),
      hope: startHope,
      cost: 0,
      shame: 8
    },
    flags: { windfall: false, nightUsedThisMonth: false },
    usedEvents: [],
    usedNights: [],
    memories: [],
    lastBill: null,
    lastDelta: null,
    finished: false,
    ending: null
  };
  state.prologue = generateOpeningPrologue(state);
  state.phonePing = generatePhonePing(state);
  return state;
}

export function advanceTimeOfDay(state) {
  const idx = TIME_SLOTS.indexOf(state.timeOfDay);
  if (idx < 0 || idx >= TIME_SLOTS.length - 1) {
    state.timeOfDay = '清晨';
    return advanceDays(state, 1);
  }
  state.timeOfDay = TIME_SLOTS[idx + 1];
  state.turn += 1;
  return { monthRolled: false, finished: false };
}

// Daily cycle progression: advances N days, deducts modest daily food/living cost, updates rent countdown & ping;
// if day passes 30, automatically settles the monthly rent/salary ledger and rolls to next month!
export function advanceDays(state, days = 1, opts = {}) {
  const step = Math.max(1, Math.round(days));
  state.day += step;
  state.turn += 1;
  if (opts.timeOfDay) {
    state.timeOfDay = opts.timeOfDay;
  } else {
    state.timeOfDay = ['傍晚', '深夜', '清晨', '午后'][Math.floor(Math.random() * 4)];
  }

  // Daily living spend (groceries / transit) when moving day-by-day in live mode
  let dailySpend = 0;
  if (opts.chargeDailySpend) {
    dailySpend = Math.round((32 + Math.random() * 24) * step);
    state.cash = Math.round(state.cash - dailySpend);
    state.lastDelta = { cash: -dailySpend, note: `日常吃穿交通 -¥${dailySpend}` };
  }

  state.weather = ROOM_WEATHERS[Math.floor(Math.random() * ROOM_WEATHERS.length)];
  state.phonePing = generatePhonePing(state);

  if (state.day > 30) {
    state.day = ((state.day - 1) % 30) + 1;
    const res = advanceMonth(state);
    return { monthRolled: true, dailySpend, ...res };
  }

  state.daysToRent = Math.max(1, 30 - state.day);
  state.fridge = state.cash >= 1600
    ? FRIDGE_OK[Math.floor(Math.random() * FRIDGE_OK.length)]
    : FRIDGE_POOR[Math.floor(Math.random() * FRIDGE_POOR.length)];
  return { monthRolled: false, finished: false, dailySpend, event: drawNextEvent(state) };
}

export function settleMonthlyBudget(state) {
  const gross = estimateMonthlyIncome(state.charA, state.charB) + state.payBonus;
  const variance = Math.round((Math.random() - 0.5) * 320);
  const income = Math.max(1200, Math.round(gross + variance));
  const rent = state.monthlyRent;
  const utilities = state.housing.utilities + Math.round(Math.random() * 90);
  const food = 1350 + Math.round(Math.random() * 260);
  const debtPay = state.debt > 0 ? Math.min(state.debt, state.monthlyDebt || 900) : 0;
  const misc = 240 + Math.round(Math.random() * 220);

  const net = income - rent - utilities - food - debtPay - misc;
  state.cash = Math.round(state.cash + net);
  state.debt = Math.max(0, state.debt - debtPay);

  if (state.cash < 0) {
    const shortfall = Math.abs(state.cash);
    state.debt += shortfall + 120;
    state.cash = 68;
    state.hidden.despair = clamp(state.hidden.despair + 10);
    state.hidden.hope = clamp(state.hidden.hope - 8);
    state.hidden.crack = clamp(state.hidden.crack + 6);
  }

  state.hidden.fatigue = clamp(state.hidden.fatigue + Math.round((state.charA.job.fatigue + state.charB.job.fatigue) / 4) - 4);
  if (state.cash < 500) {
    state.hidden.despair = clamp(state.hidden.despair + 6);
    state.hidden.desire = clamp(state.hidden.desire + 5);
  }

  state.fridge = state.cash >= 1600
    ? FRIDGE_OK[Math.floor(Math.random() * FRIDGE_OK.length)]
    : FRIDGE_POOR[Math.floor(Math.random() * FRIDGE_POOR.length)];
  state.weather = ROOM_WEATHERS[Math.floor(Math.random() * ROOM_WEATHERS.length)];
  state.day = 1;
  state.timeOfDay = '傍晚';
  state.daysToRent = 29;
  state.phonePing = generatePhonePing(state);
  state.flags.nightUsedThisMonth = false;

  state.lastBill = { income, rent, utilities, food, debtPay, misc, net, remainingCash: state.cash };
  state.lastDelta = { cash: net, note: `第 ${state.month - 1} 月账单结算 ${net >= 0 ? '+' : ''}¥${net}` };
  return state.lastBill;
}

export function drawNextEvent(state) {
  const eligible = EVENTS.filter(ev => ev.when(state) && !state.usedEvents.includes(ev.id));
  const pool = eligible.length ? eligible : EVENTS.filter(ev => ev.when(state));
  const weighted = pool.map(ev => ({ ev, w: Math.max(1, ev.weight(state)) }));
  const sum = weighted.reduce((a, x) => a + x.w, 0);
  let r = Math.random() * sum;
  for (const item of weighted) {
    r -= item.w;
    if (r <= 0) {
      state.usedEvents.push(item.ev.id);
      if (state.usedEvents.length > 10) state.usedEvents.shift();
      return item.ev;
    }
  }
  return pool[0];
}

export function drawNightScene(state) {
  const eligible = NIGHT_SCENES.filter(sc => sc.when(state) && !state.usedNights.includes(sc.id));
  const pool = eligible.length ? eligible : NIGHT_SCENES.filter(sc => sc.when(state));
  const chosen = pool[Math.floor(Math.random() * pool.length)] || NIGHT_SCENES[0];
  state.usedNights.push(chosen.id);
  if (state.usedNights.length > 5) state.usedNights.shift();
  state.flags.nightUsedThisMonth = true;
  state.timeOfDay = '深夜';
  applyEffect(state, chosen.fx || {}, `深夜回屋：${chosen.title}`);
  return {
    id: chosen.id,
    title: chosen.title,
    prose: chosen.prose(state)
  };
}

// Parse hidden <!--STATE:{...}--> tag from live LLM replies and apply live HUD updates!
export function extractAndApplyLiveStatePatch(state, rawReply) {
  const match = rawReply.match(/<!--\s*STATE\s*:\s*(\{[\s\S]*?\})\s*-->/i);
  const cleanText = rawReply.replace(/<!--\s*STATE\s*:\s*\{[\s\S]*?\}\s*-->/gi, '').trim();
  const deltaSummary = [];

  if (match) {
    try {
      const patch = JSON.parse(match[1]);
      const fx = {};
      if (typeof patch.cash === 'number' && patch.cash !== 0) {
        fx.cash = Math.max(-5000, Math.min(15000, Math.round(patch.cash)));
        deltaSummary.push(`现金 ${fx.cash > 0 ? '+¥' + fx.cash : '-¥' + Math.abs(fx.cash)}`);
      }
      if (typeof patch.debt === 'number' && patch.debt !== 0) {
        fx.debt = Math.max(-10000, Math.min(15000, Math.round(patch.debt)));
        deltaSummary.push(`负债 ${fx.debt > 0 ? '+¥' + fx.debt : '-¥' + Math.abs(fx.debt)}`);
      }
      for (const k of ['fatigue', 'despair', 'desire', 'bond', 'crack', 'dignity', 'hope', 'cost', 'shame']) {
        if (typeof patch[k] === 'number' && patch[k] !== 0) {
          fx[k] = Math.max(-25, Math.min(25, Math.round(patch[k])));
        }
      }
      applyEffect(state, fx, typeof patch.memory === 'string' ? patch.memory.slice(0, 60) : '');

      if (typeof patch.weather === 'string' && patch.weather.trim()) {
        state.weather = patch.weather.trim().slice(0, 28);
      }
      if (typeof patch.fridge === 'string' && patch.fridge.trim()) {
        state.fridge = patch.fridge.split(/[、,，]/).map(s => s.trim()).filter(Boolean).slice(0, 4);
      }
      if (typeof patch.phonePing === 'string') {
        state.phonePing = patch.phonePing.trim().slice(0, 90);
      } else {
        state.phonePing = '';
      }
      if (typeof patch.timeOfDay === 'string' && patch.timeOfDay.trim()) {
        const nextT = patch.timeOfDay.trim().slice(0, 6);
        if (nextT !== state.timeOfDay) deltaSummary.push(`时段 → ${nextT}`);
        state.timeOfDay = nextT;
      }
      if (typeof patch.dayDelta === 'number' && patch.dayDelta > 0) {
        const dStep = Math.min(10, Math.round(patch.dayDelta));
        state.day += dStep;
        deltaSummary.push(`+${dStep} 天`);
        if (state.day > 30) {
          state.day = ((state.day - 1) % 30) + 1;
          advanceMonth(state);
          deltaSummary.push(`已结算进入第 ${state.month} 月`);
        } else {
          state.daysToRent = Math.max(1, 30 - state.day);
        }
      }
      state.turn += 1;
      if (fx.bond > 0) deltaSummary.push('羁绊↑');
      if (fx.bond < 0) deltaSummary.push('羁绊↓');
      if (fx.desire > 0) deltaSummary.push('升温↑');
      if (fx.crack > 0) deltaSummary.push('裂痕↑');
      state.lastDelta = deltaSummary.length ? { note: deltaSummary.join(' · ') } : null;
      return { cleanText, applied: true, summary: deltaSummary.join(' · ') };
    } catch {
      // Fall through to gentle fallback tick
    }
  }

  // Fallback gentle progression when model omits STATE block
  const prevTime = state.timeOfDay;
  const idx = TIME_SLOTS.indexOf(prevTime);
  state.timeOfDay = idx >= 0 && idx < TIME_SLOTS.length - 1 ? TIME_SLOTS[idx + 1] : '深夜';
  state.turn += 1;
  state.lastDelta = { note: `时段 → ${state.timeOfDay}` };
  return { cleanText, applied: false, summary: `时段 → ${state.timeOfDay}` };
}

export function applyEffect(state, fx = {}, memorySummary = '') {
  const tags = [];
  if (fx.cash) {
    state.cash = Math.round(state.cash + fx.cash);
    tags.push(`现金 ${fx.cash > 0 ? '+¥' + fx.cash : '-¥' + Math.abs(fx.cash)}`);
  }
  if (fx.debt) {
    state.debt = Math.max(0, Math.round(state.debt + fx.debt));
    tags.push(`负债 ${fx.debt > 0 ? '+¥' + fx.debt : '-¥' + Math.abs(fx.debt)}`);
  }
  if (fx.rentDelta) {
    state.monthlyRent = Math.max(380, state.monthlyRent + fx.rentDelta);
    tags.push(`月租 ${fx.rentDelta > 0 ? '+¥' + fx.rentDelta : '-¥' + Math.abs(fx.rentDelta)}`);
  }
  if (fx.payBonus) state.payBonus += fx.payBonus;
  if (fx.windfall) state.flags.windfall = true;

  for (const key of ['fatigue', 'despair', 'desire', 'bond', 'crack', 'dignity', 'hope', 'cost', 'shame']) {
    if (typeof fx[key] === 'number') {
      state.hidden[key] = clamp(state.hidden[key] + fx[key]);
    }
  }
  if (fx.bond > 0) tags.push('羁绊↑');
  if (fx.bond < 0) tags.push('羁绊↓');
  if (fx.desire >= 6) tags.push('升温↑');
  if (fx.crack >= 5) tags.push('裂痕↑');
  if (fx.hope >= 5) tags.push('希望↑');
  if (tags.length) state.lastDelta = { note: tags.join(' · ') };

  [state.charA, state.charB].forEach(c => {
    if (c.ambition === 3 && c.romance === 1 && state.cash < 1500) {
      state.hidden.crack = clamp(state.hidden.crack + 3);
      state.hidden.bond = clamp(state.hidden.bond - 2);
    }
    if (c.romance === 3 && state.hidden.despair > 55) {
      state.hidden.desire = clamp(state.hidden.desire + 2);
    }
  });

  if (memorySummary) {
    state.memories.push({ month: state.month, day: state.day, summary: memorySummary });
    if (state.memories.length > 24) state.memories.shift();
  }

  return state;
}

export function advanceMonth(state) {
  state.month += 1;
  const bill = settleMonthlyBudget(state);
  if (state.month > state.maxMonths) {
    state.finished = true;
    state.ending = resolveEnding(state);
    return { finished: true, ending: state.ending, bill };
  }
  const event = drawNextEvent(state);
  return { finished: false, bill, event };
}

export function getPublicHud(state) {
  return {
    month: state.month,
    day: state.day,
    timeOfDay: state.timeOfDay,
    turn: state.turn,
    maxMonths: state.maxMonths,
    daysToRent: state.daysToRent,
    cash: Math.round(state.cash),
    debt: Math.round(state.debt),
    monthlyRent: state.monthlyRent,
    housing: state.housing.name,
    fridge: state.fridge,
    weather: state.weather,
    phonePing: state.phonePing,
    lastBill: state.lastBill,
    lastDelta: state.lastDelta
  };
}
