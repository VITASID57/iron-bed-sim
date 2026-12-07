export const HOUSING_OPTIONS = [
  {
    id: 'village',
    name: '城中村握手楼 · 12㎡单间',
    rent: 950,
    utilities: 240,
    vibe: '楼距近得伸手能接过对面阳台飘来的烟灰，屋里终年不见直射光，楼下大排档的辣椒油烟顺着生锈防盗网往上钻，墙皮受潮鼓起一块块灰白的水泡。',
    bedSpace: '一张靠墙的 1.2 米二手铁架床，翻身就会发出铁丝勒紧的吱呀声，巴掌大的洗手间紧挨床尾。',
    baseDespair: 38,
    basePrivacy: 35,
    fridge: ['半颗发蔫的大白菜', '两个鸡蛋', '一罐打折啤酒']
  },
  {
    id: 'shared',
    name: '隔断群租房 · 薄板暗间',
    rent: 780,
    utilities: 180,
    vibe: '原本的三居室被黑中介用石膏板硬切出七间，墙薄得隔壁咳嗽、刷短视频和床板撞墙的声音听得一清二楚，每天早上六点半厕所门口准时排队。',
    bedSpace: '推门一步就能跨上的窄单间，稍微重一点的喘息都会被隔壁敲墙警告，逼着人学会把声音死死闷进发潮的枕头里。',
    baseDespair: 44,
    basePrivacy: 12,
    fridge: ['公共冰箱角落的半袋速冻饺子', '一瓶见底的老干妈', '两根蔫葱']
  },
  {
    id: 'container',
    name: '城郊工地旁 · 铁皮集装箱',
    rent: 520,
    utilities: 160,
    vibe: '白天的太阳把铁皮烤得烫手，夜里又透进城郊荒地的湿寒。一遇暴雨，雨点砸在铁皮顶上像千军万马，远处国道的大货车远光灯每隔几分钟就从窄窗扫过一次。',
    bedSpace: '木板搭的通铺铺着洗薄的旧棉絮，摇头电扇嗡嗡吐着热风，插上门栓，外头荒无人烟，这六平米倒像世界尽头的避难所。',
    baseDespair: 52,
    basePrivacy: 68,
    fridge: ['半箱临期红烧牛肉面', '几瓶廉价矿泉水', '两根淀粉火腿肠']
  },
  {
    id: 'basement',
    name: '老小区半地下室 · 潮湿窄间',
    rent: 860,
    utilities: 210,
    vibe: '半扇窄窗开在头顶平齐院子水泥地，白天只能看见路人走过的脚踝与雨水积洼，屋里常年浮着散不掉的土腥和霉味。',
    bedSpace: '潮凉的木床垫紧贴砖墙，暖黄小台灯一开，外界的声音都隔在水下似的，潮气和体温混在一起显得格外隐秘。',
    baseDespair: 46,
    basePrivacy: 50,
    fridge: ['隔夜蛋炒饭', '半盒十块钱碰伤草莓', '一盒冰牛奶']
  },
  {
    id: 'oldflat',
    name: '城郊老破小 · 带小阳台一居',
    rent: 1550,
    utilities: 280,
    vibe: '没电梯的六楼，声控灯坏了三层，但好歹有扇真正吹得进晚风的窗和能晾床单的窄阳台。房租几乎吃掉一个人大半工资，却总算勉强有了点“家”的轮廓。',
    bedSpace: '二手双人床垫中间微微塌陷，翻身总会滚到一起，厨房小得转不开身，但关上门能真正听见彼此的声音。',
    baseDespair: 24,
    basePrivacy: 78,
    fridge: ['一把油麦菜', '半斤五花肉', '两瓶冰啤酒']
  }
];

export const GENDER_OPTIONS = [
  { id: 'female', label: '女', pronoun: '她' },
  { id: 'male', label: '男', pronoun: '他' }
];

export const EDUCATION_OPTIONS = [
  {
    id: 'dropout',
    rank: 1,
    name: '初中 / 职高',
    ceiling: 0.84,
    mindset: '早早被社会推上牌桌，算账极现实、极度缺乏安全感，信奉兜里有现金才算数。'
  },
  {
    id: 'vocational',
    rank: 2,
    name: '中专 / 技校',
    ceiling: 0.93,
    mindset: '攥着一点力气或粗浅手艺，怕折腾也怕欠账，遇事习惯先低头忍过去。'
  },
  {
    id: 'college',
    rank: 3,
    name: '普通大专',
    ceiling: 1.0,
    mindset: '不上不下最容易内耗，既受不了底层脏累的委屈，又摸不到体面圈层的门把手。'
  },
  {
    id: 'bachelor',
    rank: 4,
    name: '普通本科',
    ceiling: 1.12,
    mindset: '行李箱最底下压着毕业证，人却住在城中村，心里那点自尊和不甘最容易在深夜反噬。'
  }
];

export const DEBT_OPTIONS = [
  { id: 'none', name: '暂无外债（兜里也浅）', amount: 0, monthly: 0, startCash: 920, note: '身上干净没背账，但手头同样经不起一场大病或失业。' },
  { id: 'online', name: '网贷以贷养贷（¥18,000）', amount: 18000, monthly: 900, startCash: 360, note: '每个月拆东墙补西墙，手机一响就怕是催收短信。' },
  { id: 'family', name: '原生家庭吸血 / 医疗债（¥32,000）', amount: 32000, monthly: 1150, startCash: 260, note: '家里像填不满的无底洞，一边恨一边又狠不下心彻底割断。' },
  { id: 'gamble', name: '冲动欠下的黑账（¥45,000）', amount: 45000, monthly: 1500, startCash: 160, note: '曾经妄想一把翻盘留下的烂摊子，利滚利压得人喘不过气。' }
];

export const RELATIONSHIP_STAGES = [
  {
    id: 'honeymoon',
    name: '刚同居的穷热恋',
    bond: 68, crack: 8, desire: 74, hope: 62,
    intro: '搬进来还不到两个月。墙皮掉灰、热水器忽冷忽热，可彼此的体温新鲜得发烫，穷得还带一点天真的孤勇，总觉得只要睡在一张床上，明年就会好起来。'
  },
  {
    id: 'roommates_crossed',
    name: '合租省钱，不知哪夜越了界',
    bond: 54, crack: 16, desire: 78, hope: 46,
    intro: '起初只是为了平摊房租凑在一间窄屋里。不知是哪个停电的闷热夜，还是谁喝醉回来的凌晨，界线就那么糊里糊涂烧穿了——既像恋人，又像共用一床薄被的共犯。'
  },
  {
    id: 'worn_years',
    name: '熬了三年的疲惫老伴',
    bond: 62, crack: 28, desire: 56, hope: 38,
    intro: '从二十出头一路熬到现在，换过三间越来越偏的出租屋。对彼此身上每一道旧疤和坏脾气都熟得像自己的掌纹，情分深到骨头里，可现实也磨出了说不出口的倦。'
  },
  {
    id: 'toxic_on_off',
    name: '分分合合，戒不掉彼此体温',
    bond: 48, crack: 36, desire: 82, hope: 32,
    intro: '摔过门、拉黑过微信、发誓再也不回头，可兜兜转转还是把行李箱拖回了这间十平米。心里都清楚这段关系像在消耗青春，却谁也戒不掉熄灯后那股发狠的纠缠。'
  }
];

// Pure narrative aesthetic schools (no real author names)
export const LITERARY_STYLES = [
  {
    id: 'humid_cinema',
    name: '潮湿雨夜 · 手持长镜头',
    short: '雨夜霓虹、霉味水汽、逼仄空间与滚烫肉体的冷热冲撞',
    guide: '采用手持电影长镜头美学：高密度捕捉雨夜霓虹、发霉墙皮、摇头电扇、浸湿衣料、廉价塑料与滚烫年轻肉体的冷热冲撞；节奏在潮湿压抑中蓄力，在亲密与争吵时骤然失控，收尾留一句极现实的冷冽余韵。'
  },
  {
    id: 'southern_ink',
    name: '南方窄巷 · 冷峻白描',
    short: '克制平淡的器物白描里藏着刀子，忧伤又扎心',
    guide: '采用南方窄巷潮湿腐朽的克制白描法：不煽情、不喊苦、不用感叹号堆情绪，用极冷静细密的日常器物（发黄灯泡、裂口塑料盆、油渍灶台、皱巴巴的零钱、发黑指甲缝）写透底层人的自尊、羞辱、隐秘情欲与无可奈何的命运感。'
  },
  {
    id: 'neon_solitude',
    name: '异乡孤灯 · 痛感与体温',
    short: '清冽宿命感、褪色旧棉布与黑夜里彼此啃噬的体温',
    guide: '采用都市漂泊的孤绝感官写法：短句与长呼吸交替，写冷白走廊灯、洗褪色的旧棉布、廉价烟草、潮凉皮肤和留下的齿痕，把亲密写成像两个在异乡无处可去的人，在黑暗里用疼痛、湿热和紧贴确认彼此还活着。'
  },
  {
    id: 'rust_street',
    name: '铁锈市井 · 苦中带贫',
    short: '嘴上贫着乐子、眼里全是茫然，粗粝又护短',
    guide: '带市井江湖气和铁锈味黑色幽默：人物对话活泛、嘴硬、爱贫、骂骂咧咧，喝着五块钱的冰啤酒吹着不着边际的牛，可笑完那半秒底色全是苍凉与心酸，亲密时粗粝、直接、带着护短的狠劲。'
  }
];

// Legacy style id compatibility map
export function findLiteraryStyle(id) {
  const alias = { louye: 'humid_cinema', sutong: 'southern_ink', annie: 'neon_solitude', ban: 'rust_street' };
  const target = alias[id] || id;
  return LITERARY_STYLES.find(s => s.id === target) || LITERARY_STYLES[0];
}

// Gender-neutral occupations — anyone can pick any job
export const JOB_OPTIONS = [
  { id: 'delivery', name: '暴雨外卖骑手', basePay: 3800, fatigue: 16, dignity: -2, risk: 'injury', clientExposure: 1, tag: '跑单计件、风吹日晒、差评扣钱', workScene: '顶着暴雨抢单爬六楼' },
  { id: 'waiter', name: '夜市 / 大排档服务员', basePay: 2800, fatigue: 14, dignity: -3, risk: 'harass', clientExposure: 2, tag: '油烟味散不掉、凌晨收摊、常遇醉客', workScene: '端着烫手铁板满场跑、熬到凌晨收摊' },
  { id: 'factory', name: '电子厂 / 纺织厂夜班', basePay: 3400, fatigue: 18, dignity: -4, risk: 'burnout', clientExposure: 0, tag: '两班倒、流水线麻木、手指发酸', workScene: '在刺眼日光灯下站足十一个小时流水线' },
  { id: 'construction', name: '工地搬砖 / 电焊小工', basePay: 4300, fatigue: 20, dignity: -1, risk: 'owed', clientExposure: 0, tag: '力气换钱、灰头土脸、怕包工头拖欠', workScene: '扛钢筋焊铁架熬了一整天日头' },
  { id: 'mechanic', name: '修车行 / 汽修学徒', basePay: 2700, fatigue: 14, dignity: 0, risk: 'slow', clientExposure: 1, tag: '满手黑机油、工资低但能偷学点手艺', workScene: '钻在车底拧了一天扳手、满手洗不净的黑机油' },
  { id: 'salon', name: '城中村理发店 / 美甲小工', basePay: 3000, fatigue: 11, dignity: -1, risk: 'tempt', clientExposure: 2, tag: '见人多、爱打扮、常听客人聊捷径', workScene: '泡在洗发水与刺鼻甲油胶里站了一整天' },
  { id: 'nightclub', name: '夜场男模 / KTV 陪酒', basePay: 5600, fatigue: 13, dignity: -12, risk: 'tempt', clientExposure: 3, tag: '来钱快、酒气重、名利与羞辱贴面而来', workScene: '在震耳酒气和推杯换盏里赔笑到凌晨三点' },
  { id: 'massage', name: '足浴 / 推拿夜班技师', basePay: 4200, fatigue: 15, dignity: -8, risk: 'harass', clientExposure: 3, tag: '手腕酸肿、灰边试探多、小费看眼色', workScene: '连着上了五个钟、按得两只手腕发抖发肿' },
  { id: 'streamer', name: '擦边 / 深夜小主播', basePay: 3600, fatigue: 10, dignity: -9, risk: 'tempt', clientExposure: 3, tag: '镜头前笑、下播满屋寂静、大哥私信诱惑', workScene: '对着补光灯赔笑到半夜、下播后嗓子干得发疼' },
  { id: 'escort', name: '失足边缘 / 灰色陪伴', basePay: 6400, fatigue: 14, dignity: -18, risk: 'shame', clientExposure: 3, tag: '钱最救急，但每一次推门回来都要洗很久澡', workScene: '在陌生人的眼神与酒局里周旋了一整个深夜' },
  { id: 'stall', name: '夜市摆摊（烤冷面 / 淀粉肠）', basePay: 3300, fatigue: 15, dignity: 2, risk: 'weather', clientExposure: 1, tag: '看天吃饭、怕城管、收摊满身孜然味', workScene: '推着三轮铁板车躲雨躲城管忙活到半夜' },
  { id: 'security', name: '夜班保安 / 便利店通宵', basePay: 2600, fatigue: 12, dignity: -2, risk: 'empty', clientExposure: 1, tag: '昼夜颠倒、薪水死板、有大把时间胡思乱想', workScene: '在惨白灯光下守着空荡荡的夜班熬到天亮' },
  { id: 'driver', name: '夜班黑车 / 货运跟车', basePay: 4000, fatigue: 16, dignity: -3, risk: 'injury', clientExposure: 1, tag: '熬夜跑夜路、腰酸背痛、常不在屋里', workScene: '沿着绕城高速熬夜跑了一整晚夜车' },
  { id: 'unemployed', name: '待业 / 打零工啃泡面', basePay: 900, fatigue: 5, dignity: -7, risk: 'debt', clientExposure: 0, tag: '日结勉强糊口、闲得发慌、自卑又敏感', workScene: '在招聘软件和日结群里刷了一整天也没个着落' }
];

export const MORAL_LEVELS = [
  { id: 'strict', name: '咬牙守底线', desc: '宁可吃挂面也不碰黑钱与背叛，但越守体面，在现实毒打面前越痛。' },
  { id: 'grey', name: '被逼急会松动', desc: '平时是好人，可一旦交不起房租或遇上大诱惑，底线会一点点往后退。' },
  { id: 'abyss', name: '活下来比体面重要', desc: '在泥潭里早就不讲圣人规矩，只要能攥住钱或抓住彼此，什么代价都敢掂量。' }
];

export const ADVANCED_MORAL_FLAGS = [
  { id: 'grey_money', name: '灰产偏门赚钱线', desc: '允许刷单、黑中介、割韭菜、灰边来快钱与良心代价' },
  { id: 'temptation', name: '捷径与情感背叛线', desc: '允许富客/老板抛橄榄枝、私下联系、肉体或利益交换诱惑' },
  { id: 'toxic_push', name: '猜忌控制与撕裂线', desc: '允许查手机、翻旧账、吵到掀桌又在 1.2 米床上哭着抱紧' },
  { id: 'co_sink', name: '极致共沉堕落线', desc: '允许越烂越互相捆死、失去外界连接只在黑屋里相爱' }
];

export const HEAT_LEVELS = {
  humid: {
    label: '潮湿暧昧',
    rule: '重在逼仄空间里的汗湿、体温、呼吸错乱、克制失守与青春肉欲的压抑张力，点到即止但极有电影画面感。'
  },
  hot: {
    label: '直球热辣',
    rule: '直白写出身体贴合、湿热汗味、揉弄吮吸、进入顶撞、捂嘴压抑喘息与潮湿水声，严禁用“交融/绽放/不可言喻”等委婉含糊词缩手，也禁止拉灯跳过。'
  },
  wild: {
    label: '彻底放开',
    rule: '彻底拿掉含蓄滤镜，现代直白写透器官触感、湿滑汁水、进出抽送、边缘折磨、床板吱呀、粗重喘息、直白台词与事后湿黏余韵，把“现实越绝望、肉体越滚烫”的反差写到骨头里。'
  }
};

export const LOOKS_LABELS = { 1: '普通耐看', 2: '清秀惹眼', 3: '极品皮囊' };
export const AMBITION_LABELS = { 1: '认命过日子', 2: '不甘心想上岸', 3: '极度野心狠人' };
export const ROMANCE_LABELS = { 1: '极其清醒抽身快', 2: '重情但有底线', 3: '彻底恋爱脑飞蛾扑火' };

export function getGenderLabel(g) {
  return g === 'male' ? '男' : '女';
}
export function getPronoun(g) {
  return g === 'male' ? '他' : '她';
}

export function getPOV(state) {
  const isDual = state.playerRole === 'dual';
  const me = state.playerRole === 'B' ? state.charB : state.charA;
  const partner = state.playerRole === 'B' ? state.charA : state.charB;
  return {
    isDual,
    me, // Player's character
    partner, // Companion / AI's character
    // In offline narrator & AI companion voice: player is addressed as "你" (second person), never stolen as AI's "我"
    meRef: isDual ? me.name : '你',
    partnerRef: partner.name,
    partnerPronoun: getPronoun(partner.gender),
    mePronoun: isDual ? getPronoun(me.gender) : '你',
    meCanPenetrate: me.gender === 'male',
    partnerCanPenetrate: partner.gender === 'male'
  };
}

export function estimateMonthlyIncome(charA, charB) {
  const jobA = typeof charA.job === 'object' ? charA.job : JOB_OPTIONS.find(j => j.id === charA.jobId) || JOB_OPTIONS[1];
  const jobB = typeof charB.job === 'object' ? charB.job : JOB_OPTIONS.find(j => j.id === charB.jobId) || JOB_OPTIONS[0];
  const eduA = typeof charA.education === 'object' ? charA.education : EDUCATION_OPTIONS.find(e => e.id === charA.educationId) || EDUCATION_OPTIONS[2];
  const eduB = typeof charB.education === 'object' ? charB.education : EDUCATION_OPTIONS.find(e => e.id === charB.educationId) || EDUCATION_OPTIONS[2];
  return Math.round(jobA.basePay * eduA.ceiling + jobB.basePay * eduB.ceiling);
}

export function estimateDebtSummary(charA, charB) {
  const dA = typeof charA.debt === 'object' ? charA.debt : DEBT_OPTIONS.find(d => d.id === charA.debtId) || DEBT_OPTIONS[0];
  const dB = typeof charB.debt === 'object' ? charB.debt : DEBT_OPTIONS.find(d => d.id === charB.debtId) || DEBT_OPTIONS[0];
  return {
    totalDebt: dA.amount + dB.amount,
    monthlyDebt: dA.monthly + dB.monthly,
    startCash: dA.startCash + dB.startCash,
    debtA: dA,
    debtB: dB
  };
}

export function evaluateChemistry(charA, charB) {
  const tags = [];
  const check = (c, otherName) => {
    if (c.looks === 3 && c.ambition === 3 && c.romance === 1) {
      tags.push({
        tone: 'danger',
        label: `${c.name}：皮囊是跳板`,
        note: `长得太惹眼又野心极重、毫无恋爱脑——一旦外面伸来阶梯，很可能会头也不回抛下${otherName}先上岸。`
      });
    } else if (c.looks === 3 && c.ambition === 1 && c.romance === 3) {
      tags.push({
        tone: 'tragic',
        label: `${c.name}：一把好牌打烂`,
        note: `明明靠脸原本有无数更轻松的路，偏偏没野心还死心塌地恋爱脑，极易为了${otherName}扛债兜底、越陷越深。`
      });
    } else if (c.looks === 1 && c.ambition === 3) {
      tags.push({
        tone: 'cool',
        label: `${c.name}：只能靠命换的狠人`,
        note: `没有皮囊捷径可走，向上爬的每一级台阶都只能拿熬夜、力气和狠心去硬换。`
      });
    } else if (c.ambition === 3 && c.romance === 3) {
      tags.push({
        tone: 'intense',
        label: `${c.name}：拼命型疯批深情`,
        note: `既不甘心一辈子烂在城中村，又死活不肯松开${otherName}的手，容易为了钱透支身体或铤而走险。`
      });
    } else if (c.ambition === 1 && c.romance === 3) {
      tags.push({
        tone: 'warm',
        label: `${c.name}：泥潭依恋者`,
        note: `对明天没什么指望，唯一的盼头就是下班回这十平米抱住${otherName}，极容易滑向「共沉」。`
      });
    } else if (c.romance === 1 && c.ambition >= 2) {
      tags.push({
        tone: 'cool',
        label: `${c.name}：清醒算计型`,
        note: `爱归爱，但账算得很清；一旦关系拖垮生存或尊严，会比${otherName}先一步冷静抽身。`
      });
    }
  };
  check(charA, charB.name);
  check(charB, charA.name);

  // Education & debt contrast dynamics
  const eduA = typeof charA.education === 'object' ? charA.education : EDUCATION_OPTIONS.find(e => e.id === charA.educationId) || EDUCATION_OPTIONS[2];
  const eduB = typeof charB.education === 'object' ? charB.education : EDUCATION_OPTIONS.find(e => e.id === charB.educationId) || EDUCATION_OPTIONS[2];
  if (Math.abs(eduA.rank - eduB.rank) >= 2) {
    const higher = eduA.rank > eduB.rank ? charA.name : charB.name;
    const lower = eduA.rank > eduB.rank ? charB.name : charA.name;
    tags.push({
      tone: 'cool',
      label: '眼界与三观落差',
      note: `${higher}心里总憋着一口往体面圈子挤的劲，${lower}早已习惯按当下兜里的现金活命——遇上大事和花钱分歧时，最容易吵到彼此痛处。`
    });
  }

  const dA = typeof charA.debt === 'object' ? charA.debt : DEBT_OPTIONS.find(d => d.id === charA.debtId) || DEBT_OPTIONS[0];
  const dB = typeof charB.debt === 'object' ? charB.debt : DEBT_OPTIONS.find(d => d.id === charB.debtId) || DEBT_OPTIONS[0];
  if ((dA.amount >= 18000 && dB.amount === 0) || (dB.amount >= 18000 && dA.amount === 0)) {
    const debtor = dA.amount > 0 ? charA.name : charB.name;
    const clean = dA.amount > 0 ? charB.name : charA.name;
    tags.push({
      tone: 'tragic',
      label: `${debtor}背债 · ${clean}贴钱`,
      note: `债务全压在${debtor}一个人头上，${clean}嘴上不说，暗地里多扛了半边天——这种恩情既能绑死两个人，也最容易在吵架时变成最伤人的旧账。`
    });
  }

  if (!tags.length) {
    tags.push({
      tone: 'warm',
      label: '普通人的拉锯',
      note: '两个人都不是圣人也不是恶鬼，既想在城中村里彼此取暖，又都在暗地里盘算明年还能不能熬出头。'
    });
  }
  return tags;
}

export function generateOpeningPrologue(state) {
  const { charA, charB, housing, relation, literaryStyle } = state;
  const pov = getPOV(state);
  const estPay = estimateMonthlyIncome(charA, charB);
  const debtSum = estimateDebtSummary(charA, charB);
  const fixedCost = housing.rent + housing.utilities + debtSum.monthlyDebt;

  const atmosphereByStyle = {
    humid_cinema: `傍晚六点半，城中村的天比别处暗得更早。潮湿的热风裹着楼下大排档的油烟贴着纱窗往里钻，头顶那根发白的日光灯管嗡嗡响了两声，才勉强亮起一层发青的光。`,
    southern_ink: `南方漫长的潮季还没过去，连楼梯扶手都浮着一层擦不干的湿气。两个滚轮发涩的旧行李箱一路磕碰着拖上楼，铁门合上的一声闷响，把外头喧闹的街市关在了另一个世界里。`,
    neon_solitude: `走廊尽头的灯泡每隔几秒就闪一下，像某种来不及说出口的告别。洗褪色的棉布旧床单刚铺上那张生锈的铁架床，还没沾染上洗衣粉以外的气味，屋里就已经弥漫起年轻身体与廉价烟草混杂的热度。`,
    rust_street: `拖着两个塞满冬夏衣服的编织袋爬上楼，喘得跟刚跑完三千米似的。房东收完押一付一头也不回走了，留下一屋子二手家具和一台转起来像拖拉机的摇头扇。`
  };

  const formatDebtOwner = () => {
    const aHas = charA.debt.amount > 0;
    const bHas = charB.debt.amount > 0;
    if (aHas && bHas) {
      return `更糟的是，两个人各自都背着债——${charA.name}压着「${charA.debt.name}」，${charB.name}背着「${charB.debt.name}」，合起来 ¥${debtSum.totalDebt}。每个月光是房租、水电和最低还款就得先划走 ¥${fixedCost}，而两个人拼命干活一个月合收也不过 ¥${estPay} 上下。`;
    }
    if (aHas || bHas) {
      const who = aHas ? charA : charB;
      const other = aHas ? charB : charA;
      return `账本打一开始就不平衡：${who.name}身上压着「${who.debt.name}」，${other.name}虽然暂时没背外债，可交完押金后两个人合在一起的现金也只剩 ¥${Math.round(state.cash)}。每个月房租水电加还债要先划走 ¥${fixedCost}，合收预估 ¥${estPay}，谁都不敢病、不敢歇。`;
    }
    return `虽然两个人都没背外债，可交完押金和头月房租后，银行卡里一共只剩下 ¥${Math.round(state.cash)}，离下次发薪还有漫长的半个月。`;
  };

  const whoIntro = pov.isDual
    ? `${charA.name}（${getGenderLabel(charA.gender)}，${charA.education.name}）干着「${charA.job.name}」，${charB.name}（${getGenderLabel(charB.gender)}，${charB.education.name}）干着「${charB.job.name}」。`
    : `你（${pov.me.name}，${pov.me.education.name}）现在干着「${pov.me.job.name}」，${pov.partner.name}（${pov.partner.education.name}）干着「${pov.partner.job.name}」。`;

  const chemLine = (charA.looks === 3 || charB.looks === 3)
    ? `走在街上总有人忍不住多看几眼——在这座现实的城市里，长着一副好皮囊既是诱惑，也是随时可能撕裂穷日子的刀。`
    : `你们长着最普通、最容易淹没在晚高峰地铁里的脸，没有捷径可走，能攥在手里的只有年轻的力气、一点不甘心，和此刻屋里这具发烫的身体。`;

  return `${atmosphereByStyle[literaryStyle.id] || atmosphereByStyle.humid_cinema}

这就是落脚的新窝——「${housing.name}」。${housing.vibe} ${housing.bedSpace}

${relation.intro} ${whoIntro}${formatDebtOwner()}

${chemLine}

夜色彻底压下来了。窗外空调外机嗡嗡作响，屋里闷得发潮。塑料桌上摆着刚买的两瓶廉价矿泉水，手机屏亮起又暗下去。离下个月交租还有 ${state.daysToRent} 天，可今晚还很长。`;
}
