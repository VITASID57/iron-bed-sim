import { getPOV } from './presets.js';

// Helper: strictly find who realistically attracts wealthy/shortcut offers
function findTemptationTarget(s) {
  const candidates = [s.charA, s.charB].filter(
    c => c.looks === 3 || (c.looks >= 2 && (c.job.clientExposure || 0) >= 2)
  );
  if (!candidates.length) return null;
  candidates.sort((a, b) => (b.looks * 3 + b.ambition * 2 - b.romance) - (a.looks * 3 + a.ambition * 2 - a.romance));
  return candidates[0];
}

// Helper: gender-accurate intimacy snippet based on POV & heat
function intimacyBurst(s, context = 'bed') {
  const pov = getPOV(s);
  const heat = s.heat || 'hot';
  const me = pov.meRef;
  const p = pov.partnerRef;
  const pp = pov.partnerPronoun;

  if (heat === 'humid') {
    return `${p}的掌心滚烫得吓人，隔着洗薄的旧棉布按在${me}发抖的腰窝上。呼吸一寸寸撞在颈侧，嘴唇沿着耳垂一路磨到锁骨，谁也没说软话，只剩急促错乱的吞咽声和铁架床轻轻发颤的声响在暗夜里拉长。`;
  }

  // Female POV + Male partner
  if (!pov.meCanPenetrate && pov.partnerCanPenetrate) {
    if (context === 'thinwall') {
      return `${p}温热的掌心死死捂住${me}的嘴，另一只手托着${me}的大腿根往怀里一提，滚烫坚硬的轮廓就着湿滑一点点抵进来。不敢让铁架床晃出响动，${pp}故意磨得极慢、极沉，每一次顶到最深处都逼得${me}喉咙里溢出一声被掌心捂碎的呜咽，湿热气全喷在${pp}指缝里，腿根颤得合不拢。`;
    }
    return heat === 'wild'
      ? `湿冷的衣服刚剥到一半，${p}就掐着${me}的腰把人按进吱呀响的 1.2 米铁架床。${pp}滚烫的指腹先沿着腿根滑进早就湿软的一片，揉得${me}倒抽一口凉气，紧接着掰开膝弯整根沉进去。窗外雨声盖不住床板撞墙的闷响和黏腻水声，${me}死死勾着${pp}汗湿的脖颈，指甲在${pp}背上抠出一道道红印，喘息全碎在${pp}发狠的顶弄里。`
      : `${p}把${me}按进 1.2 米铁架床的旧床单里，滚烫的唇舌从锁骨一路舔咬到胸口。手掌顺着腰线滑下去托起臀肉，带着发烫的汗意贴紧顶了进来。每一次深撞都让生锈的床架吱呀作响，${me}揪着${pp}后背湿透的衣料仰起脖子，连骂人的力气都化成了一串压不住的湿软喘息。`;
  }

  // Male POV + Female partner
  if (pov.meCanPenetrate && !pov.partnerCanPenetrate) {
    if (context === 'thinwall') {
      return `${me}伸手轻轻捂住${p}发烫的嘴唇，贴着${pp}潮红的耳廓压低气音，手掌托着${pp}发软的腰臀慢慢沉进去。怕惊动隔壁，抽送被迫压得极慢极深，${pp}里面湿热得发紧，憋在喉咙里的颤音全震在${me}掌心上，指节死死攥皱了身下发白的床单。`;
    }
    return heat === 'wild'
      ? `${me}扯掉挂在臂弯的湿衣，掐着${p}的细腰按上 1.2 米铁架床，指尖探进腿间已经湿透的软肉胡乱揉弄两下，趁着${pp}弓腰喘气的工夫扶着腰沉腰整根顶了进去。铁架床被撞得吱呀乱响，汗水混着湿滑水声在十平米黑屋里肆无忌惮地放大，${pp}两条腿发抖地盘在${me}腰后，声音发哭却越抱越紧。`
      : `${me}俯身把${p}压在吱呀响的铁架床上，吻过${pp}微凉的锁骨和发烫的胸口，手掌揉开${pp}发抖的大腿根顺着湿润顶了进去。呼吸很快乱成一团，${pp}咬着${me}肩膀闷哼，指甲抓紧床单，汗湿的皮肤贴得密不透风。`;
  }

  // Same-sex (F+F or M+M) — completely natural & vivid
  if (context === 'thinwall') {
    return `${p}的手掌捂住${me}发颤的唇，另一只手顺着卷起的衣摆钻进滚烫的皮肤里，指腹带着汗湿沿着敏感处一点点深揉慢磨。不敢发出半点大声响，每一次贴紧碾压都逼得喉咙里的闷哼震在掌心，热气烘得指缝潮黏，两个人死死抵着墙忍到浑身发抖。`;
  }
  return heat === 'wild'
    ? `衣服还没扯干净，两个人就发狠地滚进吱呀作响的 1.2 米铁架床。唇舌凶狠地纠缠到缺氧，手掌顺着汗湿的脊背一路摸进腿间最滚烫潮湿的地方，指节贴着敏感处又重又慢地研磨抵进，皮肤死死贴合摩擦出黏腻的声响。窗外霓虹扫过发白的床单，喘息和低骂混成一团，像要把明天全烧干净。`
    : `湿衣被胡乱剥到床尾，滚烫的身体立刻严丝合缝贴进 1.2 米窄床里。唇瓣沿着锁骨、胸口一路亲到小腹，手掌贴着汗湿的腰臀和腿根反复摩挲挤压，呼吸越缠越乱，压抑的喘息声在发潮的十平米黑屋里久久散不开。`;
}

// Helper: gender-accurate choice label
function pickByGender(s, { fm, mf, same }) {
  const pov = getPOV(s);
  if (!pov.meCanPenetrate && pov.partnerCanPenetrate) return fm;
  if (pov.meCanPenetrate && !pov.partnerCanPenetrate) return mf;
  return same;
}

export const EVENTS = [
  {
    id: 'ev_rain_towel',
    kind: 'desire',
    title: '暴雨夜，屋里只剩一条洗硬的旧毛巾',
    when: () => true,
    weight: s => (s.month === 1 ? 22 : 12) + (s.hidden.desire > 55 ? 6 : 0),
    setup: s => {
      const pov = getPOV(s);
      return `晚上十一点半，一场南方雷暴雨把城中村窄巷淹到了脚踝。${pov.meRef}刚结束「${pov.me.job.name}」的活推开生锈铁门，廉价雨衣早被风撕开半边，湿透的衣料死死贴在锁骨、胸口和腰线上，雨水顺着裤脚在水泥地上积出一滩浑浊的水洼。

屋里没开刺眼的白炽灯，只有床头那盏二十块钱的暖黄台灯亮着。空调外机在窗外轰鸣，连多余的干毛巾都没有，铁丝衣架上只挂着那条洗得发硬的旧毛巾。${pov.partnerRef}起身把铁门插销合上，隔绝了楼道里潮湿的脚步声，拿过毛巾按在${pov.meRef}冻得发白的脖颈上。一冷一热撞在一起，两个人的呼吸同时顿了半拍。`;
    },
    choices: [
      {
        label: s => pickByGender(s, {
          fm: `反手攥住${getPOV(s).partnerRef}发烫的手腕，顺着毛巾把人一起拽倒在 1.2 米铁架床上`,
          mf: `毛巾擦过锁骨和大腿根，擦着擦着把${getPOV(s).partnerRef}按上吱呀响的 1.2 米铁架床`,
          same: `毛巾擦着擦着滑落在地，反手扣住${getPOV(s).partnerRef}后颈一起跌进 1.2 米铁架床`
        }),
        fx: { desire: +14, bond: +9, fatigue: +4, hope: +3 },
        result: s => {
          const pov = getPOV(s);
          return `旧毛巾粗糙地蹭过微凉的锁骨，手掌的温度却早就烧穿了湿透的布料。${pov.meRef}低声骂了一句“手怎么这么烫”，话尾却在衣摆被卷到胸口那一瞬直接劈成了发颤的气音。

${intimacyBurst(s, 'bed')}

窗外暴雨砸在防盗网上噼啪作响，盖过了床板的吱呀。彻底发软下来后，屋里只剩两个人起伏不平的喘息。${pov.partnerRef}把滚烫的额头抵在${pov.meRef}湿透的颈窝里缓了很久，手指无意识摩挲着发红的腰侧，忽然极轻地说了一句：“鞋明天要是烘不干，早班还得穿湿的。”屋里静了足足五秒，谁也没有松手。`;
        }
      },
      {
        label: () => '先进巴掌大的洗手间冲掉一身寒气，在窄灶台煮两碗加蛋热挂面',
        fx: { cash: -12, bond: +11, fatigue: -8, hope: +6, desire: +4 },
        result: s => {
          const pov = getPOV(s);
          return `廉价电热水器勉强撑了十分钟，滚烫的水汽把巴掌大的出租屋熏得雾蒙蒙的，连墙皮上的霉斑都显得温柔了些。${pov.meRef}裹着洗褪色的宽大旧 T 恤推门出来时，电磁炉上的挂面刚好滚起白沫，碗底卧着两个煎得焦黄的荷包蛋和一点翠绿葱花。

塑料矮凳权当饭桌，两个人并排坐在床沿，呼噜呼噜把带猪油香的面汤喝得见底。钻进薄被子后，${pov.meRef}把还有点发凉的脚丫贴上${pov.partnerRef}温热的小腿肚，${pov.partnerPronoun}骂了句“冰死人了”，却反手把被角掖得严严实实。窗外雷声滚过，这间十平米破屋里却难得生出一点让人鼻酸的安稳。`;
        }
      },
      {
        label: () => '盯着满地黑泥脚印和发潮的破鞋，攒了一天的火气没忍住脱口抱怨出来',
        fx: { bond: -7, crack: +9, despair: +6, desire: -4 },
        result: s => {
          const pov = getPOV(s);
          return `“明知道这几天有雷雨，连把结实点的伞都舍不得买，现在满地黑水谁来擦？”话一出口，连空气都像瞬间冻住了。

${pov.partnerRef}握着毛巾的手僵在半空，眼神一点点暗下去，什么也没顶嘴，只是沉默地弯腰把湿鞋摆到门后，蹲在裂了口的塑料盆边拧干衣服。脏水滴答滴答砸进盆底，每一声都敲在太阳穴上。那一晚两个人背对着背躺在那张 1.2 米窄床上，明明后背只隔着两寸，却冷得像隔着一条怎么也跨不过去的河。`;
        }
      }
    ]
  },
  {
    id: 'ev_thin_wall',
    kind: 'desire',
    title: '薄板墙外拖鞋声停在门口，捂着嘴不敢发出一点声',
    when: s => s.housing.basePrivacy <= 52,
    weight: s => 15 + (s.hidden.desire > 50 ? 9 : 0),
    setup: s => {
      const pov = getPOV(s);
      return `凌晨一点，屋里闷得连空气都发了潮。刚亲到呼吸彻底失控、衣摆卷到腰际，薄得像纸壳一样的隔断墙外突然亮起走廊惨白的声控灯——隔壁住户踢踏着拖鞋走过来，就在门板外头咳嗽了两声，接着拧开公共水龙头哗哗冲水。

门缝底下漏进一条刺眼的白光，恰好切过床尾凌乱的衣角。铁架床只要稍微一晃就会发出清脆的铁丝响。黑暗里，${pov.partnerRef}的呼吸正滚烫地喷在${pov.meRef}发抖的耳廓上。`;
    },
    choices: [
      {
        label: s => pickByGender(s, {
          fm: `咬着下唇任由${getPOV(s).partnerRef}捂住你的嘴，压着声线让${getPOV(s).partnerPronoun}放慢节奏往深里磨`,
          mf: `掌心轻轻捂住${getPOV(s).partnerRef}的嘴，贴着耳膜压低气音，故意放慢节奏往深里磨`,
          same: `捂住彼此快压不住的喘息，借着门外水声贴紧皮肤，在黑暗里放慢动作往深里磨`
        }),
        fx: { desire: +17, bond: +7, dignity: -2, fatigue: +5 },
        result: s => {
          const pov = getPOV(s);
          return `“嘘……别出声。”气音带着滚烫热气钻进耳朵眼，连喉咙里细小的吞咽声在寂静里都清晰得吓人。

${intimacyBurst(s, 'thinwall')}

门外水龙头终于关上，拖鞋声慢悠悠退回隔壁房间，走廊声控灯“啪”地灭了。那一刻两个人都浑身薄汗、腿软得像刚从深水里挣出来，并排瘫在发潮的床单上盯着天花板喘了足足五分钟。${pov.partnerRef}伸手擦掉${pov.meRef}眼角逼出来的生理泪水，沙哑地笑了一声：“在这破房子里，连快活都跟做贼似的。”`;
        }
      },
      {
        label: () => '硬生生屏住呼吸僵在原位，在黑暗里四目相对无声闷笑，等外头彻底安静',
        fx: { desire: +11, bond: +10, hope: +4 },
        result: s => {
          const pov = getPOV(s);
          return `黑暗里四只眼睛亮得惊人，胸口紧贴着胸口，连对方骤然加速的心跳都撞在肋骨上。两个二十出头的人像偷情的中学生似的死死憋着那口气，谁先动一下谁就会破功笑出声。

直到隔壁木门“咔哒”反锁，${pov.meRef}才一把把脸埋进${pov.partnerRef}肩窝里笑得浑身发抖。还没等笑声彻底咽下去，${pov.partnerRef}已经翻身把人重新罩回阴影里，把刚才憋回去的吻连本带利加倍讨了回来。那一夜虽然简陋得要命，可笑意和汗水混在一起，竟让人短暂忘了银行卡里难看的余额。`;
        }
      },
      {
        label: () => '被这种连喘气都要看别人脸色的憋屈彻底浇凉了血，翻身刷起租房软件',
        fx: { desire: -10, despair: +10, hope: -4, crack: +5 },
        result: s => {
          const pov = getPOV(s);
          return `滚烫的兴致像被一盆冰水从头顶劈下来。${pov.meRef}默默拉下皱巴巴的衣摆翻过身，手机屏幕惨白的光打在发青的眼睑上。

租房软件里，最便宜的一室一厅也要两千七起步，押二付一就能直接抽干两个人的骨髓。身后${pov.partnerRef}静默地躺了一会儿，轻轻叹了口气，伸手把凉下来的被角拉到${pov.meRef}肩头。穷最恶毒的地方，从来不是饿肚子，而是连两个相爱的人好好抱在一起，都显得偷鸡摸狗、无地自容。`;
        }
      }
    ]
  },
  {
    id: 'ev_streamer_attention',
    kind: 'temptation',
    title: '凌晨下班，榜一大哥 / 老客发来一条带转账的私信',
    when: s => ['streamer', 'nightclub', 'massage', 'salon', 'escort', 'waiter'].includes(s.charA.job.id) || ['streamer', 'nightclub', 'massage', 'salon', 'escort', 'waiter'].includes(s.charB.job.id),
    weight: s => (s.month === 1 ? 18 : 14) + (s.moral.flags.includes('temptation') ? 6 : 0),
    setup: s => {
      const pov = getPOV(s);
      const clientJobs = ['streamer', 'nightclub', 'massage', 'salon', 'escort', 'waiter'];
      const target = clientJobs.includes(pov.me.job.id) ? pov.me : pov.partner;
      const other = target === pov.me ? pov.partner : pov.me;
      const targetIsMe = !pov.isDual && target === pov.me;
      const msgText = target.job.id === 'streamer'
        ? `手机屏幕突然亮起来——直播间那个常刷礼物的榜一大哥直接甩过来一笔 ¥1,200 的私下红包：“下播嗓子哑了吧？别在出租屋吃泡面了，穿好看点出来陪哥吃顿宵夜，车在巷口等你。”`
        : `手机屏幕在昏暗屋里突然亮起——今天干「${target.job.name}」时遇上的那个阔气客人不知从哪要到了微信，直接甩来 ¥1,000 转账：“看你干活怪辛苦的，出来喝两杯聊聊天，这钱算给你的辛苦费。”`;
      return `凌晨一点半，${targetIsMe ? '你' : target.name}刚卸完脸上的疲惫坐在床边揉发酸的肩膀，屋里摇头扇正吹着闷热的风。${other === pov.me && !pov.isDual ? '你' : other.name}刚结束「${other.job.name}」回来，正蹲在洗手间搓洗沾着汗渍的工服。

${msgText}

屋里静得只剩洗手间哗哗的水声。下周就要交 ¥${s.monthlyRent} 的房租了，微信界面上那个橙红色的转账气泡刺眼得发烫。`;
    },
    choices: [
      {
        label: () => '当面直接拉黑退回转账，回头推开洗手间门把正在搓衣服的人从背后抱紧',
        fx: { bond: +12, dignity: +9, crack: -6, desire: +8, hope: +4 },
        result: s => {
          const pov = getPOV(s);
          return `指尖在“退还”和“加入黑名单”上停了两秒，还是干脆利落地按了下去。屏幕暗掉的瞬间，胸口那股憋屈又荒谬的躁动奇异地平复了一半。

推开咯吱作响的洗手间塑料门，潮湿的肥皂味扑面而来。${pov.meRef}从背后环住${pov.partnerRef}微凉的腰，把脸贴在${pov.partnerPronoun}发酸的肩胛骨上。${pov.partnerRef}甩了甩手上的泡沫，回头皱眉问：“咋了？谁欺负你了？”${pov.meRef}没提那笔脏钱，只闷声回了一句“没事，快洗完，床太凉了”。屋里依旧穷得叮当响，可至少今晚这具身体干干净净、只属于彼此。`;
        }
      },
      {
        label: () => '先不回消息，也没删——把手机扣在枕头底下，眼神忍不住飘向桌上催租的账单',
        fx: { crack: +10, despair: +6, dignity: -4, hope: -3 },
        result: s => {
          const pov = getPOV(s);
          return `既没收，也没删。手机屏幕扣在发黄的枕巾上，仿佛压着一块烫手的碳。脑子里忍不住飞快地算了一笔账：那个人随手扔出来的一顿宵夜钱，抵得上${pov.partnerRef}咬牙熬大半个月的辛苦工钱。

熄灯躺下后，${pov.partnerRef}像往常一样伸手把${pov.meRef}捞进怀里，掌心还带着干活留下的粗糙茧子。黑暗里${pov.meRef}睁着眼睛听着耳边平稳的呼吸，心里第一次生出一种让人发冷的羞愧——原来穷到一定份上，人的底线真的不是崩塌的，是这样无声无息松开一条缝的。`;
        }
      },
      {
        label: () => '收下转账，随便编个“朋友叫我吃夜宵”的借口换了件干净衣服推门出去',
        fx: { cash: +1200, dignity: -16, crack: +18, bond: -12, cost: +14, shame: +15 },
        result: s => {
          const pov = getPOV(s);
          return `转账收进余额那一秒，刺目的数字像一针麻药。换衣服时拉链响了一声，${pov.partnerRef}从水汽里探出头问：“这么晚还出去？”一句含糊的“同事叫帮忙”脱口而出，连自己听着都发虚。

凌晨三点半带着满身陌生的烟酒香水味推回铁门，巷口霓虹早灭了。${pov.partnerRef}没睡，就坐在黑漆漆的床沿抽着烟，听见门响也没开灯，只把烟头按灭在易拉罐底：“钱够交房租了？”屋里死寂得吓人，兜里多了实打实的 ¥1,200，可两个人之间有什么极脆的东西，就这么当着面裂开了口子。`;
        }
      }
    ]
  },
  {
    id: 'ev_overtime_hands',
    kind: 'reality',
    title: '满手红肿与老茧，凌晨在台灯底下笨拙地抹碘伏',
    when: s => ['delivery', 'factory', 'construction', 'mechanic', 'waiter', 'stall', 'massage'].includes(s.charA.job.id) || ['delivery', 'factory', 'construction', 'mechanic', 'waiter', 'stall', 'massage'].includes(s.charB.job.id),
    weight: s => 15 + (s.month === 1 ? 8 : 0),
    setup: s => {
      const pov = getPOV(s);
      const manualJobs = ['delivery', 'factory', 'construction', 'mechanic', 'waiter', 'stall', 'massage'];
      const worker = manualJobs.includes(pov.partner.job.id) ? pov.partner : pov.me;
      const carer = worker === pov.me ? pov.partner : pov.me;
      const workerRef = (!pov.isDual && worker === pov.me) ? '你' : worker.name;
      const carerRef = (!pov.isDual && carer === pov.me) ? '你' : carer.name;
      return `收工回屋脱掉沾满灰尘与汗渍的外套，${workerRef}虎口和指节磨破了一大块皮，渗着暗红血丝。白天${worker.job.workScene}，伤口早被汗水蛰麻了，直到进屋拧开水龙头才猛地缩了一下手。

${carerRef}什么也没说，翻箱倒柜从抽屉深处找出半瓶快过期的碘伏和几根棉签，拉着人坐到床沿。暖黄台灯光圈很小，刚好照亮两双才二十出头、却已经被生活磨出粗粝痕迹的手。`;
    },
    choices: [
      {
        label: () => '一边低头吹着凉气轻声上药，一边忍不住把人拉进怀里吻干眼底的疲惫',
        fx: { bond: +12, desire: +11, fatigue: -6, hope: +5 },
        result: s => {
          const pov = getPOV(s);
          return `碘伏碰到破皮处蛰得指尖轻颤，温热的吹气却立刻落在了手背上。原本只是低头涂药，指尖却顺着对方紧绷发酸的小臂一路抚上去，把整个人拉进怀里按在滚烫的胸口。

嘴上骂着“这么不会照顾自己，钱是赚不完的”，唇却已经从发红的耳根一路吻到跳动的颈侧。手掌隔着旧 T 恤揉过僵硬的腰背，那些白天咽下去的委屈、臭汗和低声下气，全在这场带着碘伏味和体温的拥吻里一点点化开，变成让人眼眶发酸的滚烫悸动。`;
        }
      },
      {
        label: () => '认真缠好创可贴，顺手把明天带去干活的干粮和凉白开提前装进袋子',
        fx: { bond: +10, fatigue: -10, hope: +6, dignity: +4 },
        result: s => {
          const pov = getPOV(s);
          return `棉签一根根扔进套着超市购物袋的垃圾桶，创可贴歪歪扭扭缠了两圈。屋里谁也没说肉麻的情话，只是沉默地把明天一早要带出门的馒头、咸菜和塑料水壶摆在门边鞋柜上。

熄灯后，${pov.partnerRef}隔着薄被轻轻勾住了${pov.meRef}没受伤的那根小指。城中村的夜晚照旧闷热喧闹，可至少明天推门走进人海时，心里实实在在多了一点撑下去的底气。`;
        }
      },
      {
        label: () => '盯着这双越变越糙的手，心里突然冒出一股难言的恐慌：难道这辈子就这样了？',
        fx: { despair: +9, crack: +5, hope: -6, bond: -2 },
        result: s => {
          const pov = getPOV(s);
          return `碘伏的褐红色染在指甲缝洗不干净的黑灰旁边，刺眼得让人心里发堵。${pov.meRef}忽然想起几年前刚来这座城市时，也曾以为咬咬牙就能住进带阳台的亮堂房子。

上完药，两个人各自沉默着把灯关了。窗外远处高架桥上车灯连成一条永不停歇的亮河，屋里却黑得伸手不见五指。谁也没开口问“明年会好吗”，因为彼此心里都清楚，现在连吹牛的力气都快磨没了。`;
        }
      }
    ]
  },
  {
    id: 'ev_debt_clash',
    kind: 'reality',
    title: '凌晨催收短信炸响，谁背的债谁在扛，账本彻底摊在了桌上',
    when: s => s.debt > 0 && s.month >= 2,
    weight: s => 16 + (s.debt >= 20000 ? 8 : 0),
    setup: s => {
      const pov = getPOV(s);
      const debtor = s.charA.debt.amount >= s.charB.debt.amount ? s.charA : s.charB;
      const other = debtor === s.charA ? s.charB : s.charA;
      const debtorRef = (!pov.isDual && debtor === pov.me) ? '你' : debtor.name;
      const otherRef = (!pov.isDual && other === pov.me) ? '你' : other.name;
      return `晚上十一点，床头充电的手机连着震了五下——又是「${debtor.debt.name}」发来的逾期预警和自动扣款失败通知。屏幕亮光照出 ${debtorRef} 发白的侧脸。

${otherRef}把手机拿起来看了一眼，眉心拧得死紧。这个月房租水电刚交完，剩下的现金连下周菜钱都得精打细算。学历与过往养成的不同金钱观在狭小的屋里撞了个正着：一个习惯了拆东墙补西墙、死要面子不肯开口，另一个却被这种随时会爆雷的日子压得神经紧绷。`;
    },
    choices: [
      {
        label: () => '把两张银行卡余额全亮在桌上，咬牙凑钱先还掉最低额，说好以后一笔不瞒',
        fx: { cash: -600, debt: -900, bond: +10, crack: -8, hope: +5, fatigue: +5 },
        result: s => {
          const pov = getPOV(s);
          return `两部贴着破钢化膜的手机并排摊在掉漆的小方桌上，微信零钱、支付宝和工资卡一笔笔加起来，寒酸得让人想笑又笑不出来。转完那笔最低还款，卡里只剩下一百多块零头。

${pov.partnerRef}把手机扣下，长长吐出一口浊气，伸手把${pov.meRef}拉进怀里按住后脑勺：“下回别自己扛着等爆雷了，咱们现在是拴一根绳上的蚂蚱。”额头相抵那一刻，虽然明天还得啃挂面，可那堵横在两个人中间冷冰冰的墙，总算裂开了一道透气的缝。`;
        }
      },
      {
        label: () => '压抑了太久的委屈终于炸了，脱口喊出“这债又不是我欠的，凭什么拖着一起烂”',
        fx: { bond: -12, crack: +16, despair: +9, dignity: -4 },
        result: s => {
          const pov = getPOV(s);
          return `那句话说出口的瞬间，屋里安静得连摇头扇转动的声音都显得刺耳。最伤人的从来不是骂脏话，而是把藏在心底最现实、最冰冷的实话直接撕开摆在台面上。

${pov.partnerRef}脸色白了一瞬，扯了扯嘴角没再争辩，只默默拿起外套坐到了床尾最靠墙的角落。那一夜谁也没关台灯，刺眼的黄光一直亮到窗外泛白。两个人都知道，有些话一旦脱口而出，往后就算抱得再紧，心里也永远多了一根拔不出来的刺。`;
        }
      },
      {
        label: () => '谁也不想再看那堆令人窒息的红字，干脆把手机开了飞行模式关灯贴进彼此怀里',
        fx: { debt: +450, desire: +14, despair: +7, bond: +5, hope: -7 },
        result: s => {
          const pov = getPOV(s);
          return `手指按下飞行模式，世界总算彻底安静了。利息明天照样会滚，催收电话明天照样会打，可至少此刻在这间拉紧破窗帘的黑屋里，没有人能闯进来要债。

黑暗里呼吸骤然变得粗重而绝望。${intimacyBurst(s, 'bed')} 事后两个人都像虚脱了一样瘫在汗湿的床单上，谁也没敢再把手机开机——用滚烫的身体逃避账单像喝毒药止渴，明知道明天会更痛，今晚却戒不掉。`;
        }
      }
    ]
  },
  {
    id: 'ev_38_yuan',
    kind: 'reality',
    title: '为了账单里莫名少掉的 38 块钱，掀翻了塑料小桌',
    when: s => s.month >= 2 && s.cash < 2800,
    weight: s => 15 + (s.cash < 1000 ? 12 : 0),
    setup: s => {
      const pov = getPOV(s);
      return `月底还剩五天发工资，手机银行卡余额停在难看的三位数。对账时发现少了 38 块钱——不过是实在走不动路打的一次起步价，加两杯街头便宜奶茶。

放在别人眼里连顿午饭都不够的零头，在逼仄发潮的十平米里却成了点燃火药桶的那根火柴。连着半个月的熬夜、受气、腰酸背痛和不敢生病的恐惧一瞬间全涌到了嗓子眼。一句带刺的重话顶回去，${pov.partnerRef}脸色铁青一抬手，塑料小方桌翻倒在地，半杯隔夜凉茶泼了满地。`;
    },
    choices: [
      {
        label: () => '吵到眼眶通红声音发哑，熄灯后却哭着在窄床上撕咬亲吻，把狠话全咽回去',
        fx: { crack: +5, bond: +7, desire: +16, fatigue: +6, despair: +4 },
        result: s => {
          const pov = getPOV(s);
          return `谁也没先低头说对不起。只是关掉那盏刺眼的白炽灯后，黑暗里响起压抑的抽气声，下一秒滚烫发抖的身体就发狠地撞在了一起。

吻里带着咸涩的眼泪和发苦的委屈，牙齿不轻不重磨过肩窝留下一圈红印。${intimacyBurst(s, 'bed')} 穷到连体面分房冷战的地方都没有——摔门出去又能去哪儿呢？只能在这 1.2 米的方寸之地里，用最直白失控的肉欲确认彼此还没散。`;
        }
      },
      {
        label: () => '深吸一口气蹲下来用旧抹布把地擦干，摊开记账本把下个月每一笔钱算清',
        fx: { bond: +6, crack: -6, hope: +6, fatigue: +5 },
        result: s => {
          const pov = getPOV(s);
          return `旧抹布拧出灰黑的脏水，两颗滚烫炸毛的头脑一点点凉下来。${pov.partnerRef}站在旁边看了一会儿，默默蹲下来把摔翻的塑料桌扶正，低声说了句“刚才我声音太大了”。

你们并排坐在裂了条缝的塑料凳上，把下个月的房租、伙食和交通费一条条写清。生活依然沉重得像一块吸满水的湿棉被，但至少今晚没有因为区区 38 块钱，把刀捅进最亲近的人心里。`;
        }
      },
      {
        label: () => '摔门走进深夜城中村的巷口蹲着吹冷风，心里第一次冷静算起“分开是不是更好”',
        fx: { bond: -12, crack: +15, hope: -8, despair: +9 },
        result: s => {
          const pov = getPOV(s);
          return `巷口烧烤摊刚收了炭盆，空气里漂浮着呛人的孜然灰。昏黄路灯底下飞蛾一头接一头往玻璃罩上撞。${pov.meRef}抱膝蹲在马路牙子上，直到小腿彻底发麻，心里忽然清醒得发冷。

手机一直没响，${pov.partnerRef}也没有追下楼来。那一刻终于彻底看清了一个残酷的真相：打败穷情侣的从来不是什么惊天大难，就是这 38 块钱、满地凉茶水，和一眼望不到头的明天。`;
        }
      }
    ]
  },
  {
    id: 'ev_power_outage',
    kind: 'desire',
    title: '38 度夏夜整栋楼跳闸停电，黑屋里只剩汗味与呼吸',
    when: () => true,
    weight: s => 13 + (s.hidden.desire > 50 ? 6 : 0),
    setup: s => {
      const pov = getPOV(s);
      return `晚上十点半，整栋城中村握手楼突然“啪”一声彻底陷入漆黑——老旧线路又撑不住高温跳闸了。摇头电扇嘎吱转了两圈停住，屋里热气像蒸笼盖子一样瞬间闷了下来。

楼道里立刻炸开各家租客的骂娘声，唯独你们这间窄屋安安静静。窗外远处高楼的红蓝霓虹透进防盗网，把两个人的轮廓切得明明暗暗。汗珠顺着${pov.meRef}锁骨滑进领口，黏得衣服贴在背上。`;
    },
    choices: [
      {
        label: () => '热得受不了干脆把湿衣服全剥掉，在漆黑里拿硬纸板互相扇风，摸着摸着擦枪走火',
        fx: { desire: +15, bond: +9, fatigue: +4, hope: +3 },
        result: s => {
          const pov = getPOV(s);
          return `湿黏的 T 恤刚一脱掉，夜风没来，彼此滚烫的手掌却先贴了上来。硬纸板扇了几下就掉到床底，黑暗把十平米破屋里的霉斑、掉漆墙皮和催租单全藏了起来，只剩两具年轻发烫、微微泛着汗光的身体。

${intimacyBurst(s, 'bed')} 直到凌晨两点“滴”一声突然来电，日光灯刺眼地亮起，摇头扇呼呼重新转起来，照出满床凌乱的旧床单和两个满身汗光、互相枕着手臂笑出声的狼狈模样。`;
        }
      },
      {
        label: () => '拎两瓶三块钱的冰啤酒爬上黑漆漆的天台吹夜风，吹牛说以后要买带大阳台的房',
        fx: { cash: -6, bond: +12, hope: +9, despair: -8, fatigue: -5 },
        result: s => {
          const pov = getPOV(s);
          return `铁皮天台上风很大，吹得廉价拖鞋啪嗒响。整座城市远处的 CBD 亮得像星河，脚底下密密麻麻的握手楼却黑成一片海。拉环“啵”地拉开，廉价啤酒泡沫涌出一手，冰得人打了个哆嗦。

${pov.partnerRef}靠着水泥护栏喝了一大口，指着远处最亮那栋楼信口胡诌：“等明年攒够钱，咱们至少换个带独立厨房和真空调的房子。”明知道那牛皮吹得离谱，${pov.meRef}却还是靠过去把头枕在${pov.partnerPronoun}肩上笑着应了一声“好”。天台上的风很凉，可胸口那团火竟然又烧起来了一点。`;
        }
      },
      {
        label: () => '被热到烦躁透顶，对着停电的破楼大发脾气，觉得这破日子一天都过不下去了',
        fx: { despair: +9, crack: +7, bond: -5, hope: -6 },
        result: s => {
          const pov = getPOV(s);
          return `闷热把最后一点耐心彻底烤干。${pov.meRef}烦躁地把硬纸板摔在桌上，喘着粗气说连睡觉吹个风扇都是奢望，当初到底图什么留在这座破城里受罪。

黑暗里看不清${pov.partnerRef}的表情，只听见${pov.partnerPronoun}沉默着起身走到窗边点了根劣质烟。猩红的烟头一明一灭，照出紧锁的眉头。这一晚热得没人睡着，汗水把凉席泡得发黏，心里那股无力感比夏夜还要窒息。`;
        }
      }
    ]
  },
  {
    id: 'ev_boss_humiliate',
    kind: 'reality',
    title: '当众被上司 / 老板指着鼻子羞辱克扣 ¥800，回屋后一声不吭',
    when: s => s.charA.job.id !== 'unemployed' || s.charB.job.id !== 'unemployed',
    weight: s => 14 + (s.hidden.dignity < 55 ? 6 : 0),
    setup: s => {
      const pov = getPOV(s);
      const victim = pov.partner.job.id !== 'unemployed' ? pov.partner : pov.me;
      const victimRef = (!pov.isDual && victim === pov.me) ? '你' : victim.name;
      const otherRef = victim === pov.me ? pov.partnerRef : pov.meRef;
      return `晚上十点，${victimRef}从「${victim.job.name}」的活里提前回来了。没脱鞋，就那么坐在掉漆的小木凳上盯着水泥地发呆。

白天明明不是${victimRef}的错，却被老板 / 负责人当着一堆人的面指着鼻子骂了二十分钟“没本事就滚蛋”，还硬生生扣掉了 ¥800 绩效。为了月底房租，硬是把攥紧的拳头松开、低头赔了笑。此刻一进屋，眼眶红得吓人，却死咬着嘴唇不肯掉一滴泪。${otherRef}把门轻轻带上，屋里静得能听见水管滴水声。`;
    },
    choices: [
      {
        label: () => '什么道理也不讲，直接抱紧把人按进怀里吻掉满身憋屈，在床上把那点尊严哄回来',
        fx: { cash: -800, bond: +15, desire: +15, dignity: +6, despair: -4 },
        result: s => {
          const pov = getPOV(s);
          return `没有说一句“忍忍吧”“外面都这样”的废话。直接蹲下去把那双冰凉发抖的手握进掌心，再一点点把人拉上吱呀响的铁架床，吻干眼角死死憋住的热意。

${intimacyBurst(s, 'bed')} 呼吸和汗水彻底失控的那一刻，白天的指责、扣钱和卑微全被死死关在了铁门之外。事后${pov.partnerRef}把脸埋在${pov.meRef}颈窝里闷声骂了一句“操他妈的”，声音哑得不成样子，却终于重新有了活人气。`;
        }
      },
      {
        label: () => '拉着人下楼去大排档花 ¥45 点两瓶冰啤一盘炒河粉，大骂老板一顿喘口气',
        fx: { cash: -845, bond: +11, hope: +5, despair: -6, fatigue: -6 },
        result: s => {
          const pov = getPOV(s);
          return `巷口大排档的铁锅轰轰喷着火苗，油烟呛人，冰啤酒却爽得直冲天灵盖。两个人碰着塑料杯，把那个黑心老板从头到脚祖宗十八代骂了个遍，引得邻桌几个光着膀子的大哥跟着哈哈大笑。

回到十平米破屋时夜风凉了不少，少掉的 ¥800 依然肉疼，可胸口那块压得人喘不过气的石头总算松动了半寸。穷日子最怕的不是吃苦，是受了委屈连个陪你骂娘的人都没有。`;
        }
      },
      {
        label: () => '心里发急忍不住数落：“忍一下怎么了？这 ¥800 扣完下周拿什么交租？”',
        fx: { cash: -800, bond: -11, crack: +13, dignity: -9, despair: +8 },
        result: s => {
          const pov = getPOV(s);
          return `话一落地，屋里原本还剩的一点委屈瞬间冻成了冰碴子。${pov.partnerRef}猛地抬起头看了${pov.meRef}三秒，眼眶里的红血丝清晰得刺眼，却连一句解释都懒得再给，转身进了洗手间重重反锁上门。

哗哗的水声响了半个小时。门外${pov.meRef}盯着手机账单心里又悔又涩——原来人穷到兜里见底时，连安慰爱人的温柔都会先一步破产。`;
        }
      }
    ]
  },
  {
    id: 'ev_landlord_rent',
    kind: 'reality',
    title: '房东叼着烟拍门：下个月起房租涨 ¥200，不租三天内搬走',
    when: s => s.month >= 2,
    weight: s => 13 + (s.month >= 4 ? 6 : 0),
    setup: s =>
      `周日难得想多睡一小时，防盗门就被拍得震天响。房东叼着半截烟站在门外，连鞋套都懒得穿，扫了一眼发霉的墙角直接报数：“周边全涨了，下月起加两百，水电照旧。接受就签字，不租三天内把押金扣完水电退你们。”

门外楼道散发着潮湿的垃圾桶味，屋里堆着两个人用编织袋和二手货攒起来的全部家当。换房要重新交押二付一，连搬家货拉拉都得花掉三百块。`,
    choices: [
      {
        label: () => '咬碎后槽牙低头签字认涨 ¥200，关上门后彼此脸色难看得像吞了苍蝇',
        fx: { rentDelta: +200, dignity: -9, despair: +8, fatigue: +4 },
        result: s => {
          const pov = getPOV(s);
          return `笔尖划过粗糙的续租合同，沙沙响得像在割肉。房东收起单子哼着小曲下了楼，生锈铁门合上的瞬间，屋里安静得落针可闻。

多出来的 ¥200，意味着每个月少吃四顿肉、少买一件换季衣服。${pov.meRef}盯着墙皮上那块越来越大的发黑霉斑，突然觉得自己像寄居在潮湿石头缝里的虫子——连发脾气的资格，都是按房租明码标价的。`;
        }
      },
      {
        label: () => '死活咽不下这口气，连夜打包搬去更偏更便宜的隔断间省房租',
        fx: { cash: -180, rentDelta: -240, despair: +8, fatigue: +11, dignity: -3 },
        result: s => {
          const pov = getPOV(s);
          return `花了一百八叫了辆最便宜的小面包车，两个人在闷热的午夜像蚂蚁搬家似的来回扛了六趟编织袋。汗水把后背浸透，手掌被塑料绳勒出深紫的血痕。

新窝更偏、更暗，隔音纸一样薄，可每个月实打实省下了 ¥240。铺完旧床单躺上去，两个人浑身散架似的动弹不得，却还是忍不住凑过去碰了碰彼此汗湿的额头——至少这一局，没被黑心房东白白宰一刀。`;
        }
      },
      {
        label: () => '拍着墙角漏水裂纹和私接电线据理力争，硬生生把涨幅压到了 ¥80',
        fx: { rentDelta: +80, dignity: +7, hope: +5, bond: +5 },
        result: s => {
          const pov = getPOV(s);
          return `一口气拍了七八张漏水墙皮、老化电线和虚高水表的照片，嗓门虽然发颤，眼神却死死顶着房东没退半步，直接挑明大不了去街道办投诉违规隔断。

房东骂骂咧咧僵持了十分钟，最后甩下一句“算你们狠”松了口只涨八十。关上门那一刻，两个人手心全是冷汗，相视笑了一声——原来在这座冷酷的城市里，偶尔硬起一次腰杆，真的能从狼嘴里抢回几块肉。`;
        }
      }
    ]
  },
  {
    id: 'ev_rich_shortcut',
    kind: 'temptation',
    title: '体面圈子抛来的一张烫金名片：只要肯松开现在这只手',
    when: s => s.month >= 2 && s.moral.flags.includes('temptation') && Boolean(findTemptationTarget(s)),
    weight: s => {
      const t = findTemptationTarget(s);
      if (!t) return 0;
      return 12 + (t.looks === 3 ? 10 : 0) + (t.ambition === 3 ? 6 : 0) - (t.romance === 3 ? 4 : 0);
    },
    setup: s => {
      const pov = getPOV(s);
      const target = findTemptationTarget(s);
      const other = target === s.charA ? s.charB : s.charA;
      const targetRef = (!pov.isDual && target === pov.me) ? '你' : target.name;
      const otherRef = (!pov.isDual && other === pov.me) ? '你' : other.name;
      return `因为${targetRef}那张在人群里藏不住的脸，加上「${target.job.name}」平时见的人杂，今晚一位开着豪车、衣领熨得笔挺的体面人悄悄递来一张写着私人号码的名片。

话没说透，却每个字都砸在软肋上：“你条件这么好，跟着住城中村太糟蹋了。下周换个轻松的岗位，或者干脆搬去江边精装公寓，只要你肯把现在那段拖后腿的关系断干净。”

回到发潮的 1.2 米铁架床边，${otherRef}刚忙完「${other.job.name}」累得和衣睡着了，手腕上还留着干活蹭的灰印。兜里那张硬挺的烫金名片硌得指尖发凉。`;
    },
    choices: [
      {
        label: () => '站在洗手间垃圾桶前把名片撕成碎纸冲进下水道，翻身上床把熟睡的人抱紧',
        fx: { bond: +12, dignity: +11, crack: -8, hope: +4, desire: +7 },
        result: s => {
          const pov = getPOV(s);
          return `硬质名片撕开时发出清脆的响声，碎纸片随着发黄的自来水打着旋沉进下水道。抬头看了一眼起雾的破镜子，心里既松了一口气，又隐隐有一丝说不出口的颤栗——刚才那一秒，自己是真真切切动过心的。

轻手轻脚躺回吱呀响的铁架床，贴进${pov.partnerRef}温暖带着微汗的怀里。${pov.partnerPronoun}迷迷糊糊在梦里嘟囔了一句什么，手臂本能地收紧把${pov.meRef}箍住。也许以后会后悔放弃了捷径，可至少今晚，不想把这颗滚烫的心拿去称斤卖了。`;
        }
      },
      {
        label: () => '趁着对方熟睡背过身加上了那个私号，发去一句克制的试探：“先聊聊看”',
        fx: { crack: +18, bond: -11, dignity: -9, cost: +11, despair: +3 },
        result: s => {
          const pov = getPOV(s);
          return `验证几乎是秒通过。对方发来一张落地窗外流光溢彩的江景夜景，配文只有五个字：“明晚八点见？”屏幕冷白的光照在发白的指尖上，回头看了一眼身旁熟睡的${pov.partnerRef}，心里涌起的不是愧疚，而是一种荒诞的割裂感。

把聊天框设成免打扰、左滑藏进折叠列表。铁架床依旧窄小逼仄，可这一刻躺在同一床薄被下的两个人，已经悄悄走向了两条彻底不同的分岔路。`;
        }
      },
      {
        label: () => '彻底狠下心赴约拿了第一笔大额好处费（+¥4,500），回屋后在冷雾里洗了半小时澡',
        fx: { cash: +4500, dignity: -24, shame: +22, cost: +22, crack: +22, bond: -14 },
        result: s => {
          const pov = getPOV(s);
          return `四千五百块到账的提示音清脆得像一记耳光。回到城中村窄巷时已经凌晨两点，浑身那股不属于这里的昂贵香水和酒气怎么散都散不掉。

把冷水开到最大冲了足足半小时，搓得锁骨和肩头一片通红。裹着毛巾走出洗手间，${pov.partnerRef}并没有睡，正坐在黑漆漆的床边盯着桌上的房租单，声音轻得发抖：“这钱……以后别再去挣了，行吗？”没人回答，只有热水器滴答滴答的余响把整间屋子冻透。`;
        }
      }
    ]
  },
  {
    id: 'ev_fever_night',
    kind: 'desire',
    title: '高烧 39.2 度不敢去大医院，窄床边一整个发烫失控的深夜',
    when: s => s.month >= 2 && (s.hidden.fatigue >= 46 || s.cash < 1800),
    weight: s => 13 + (s.hidden.fatigue > 62 ? 8 : 0),
    setup: s => {
      const pov = getPOV(s);
      return `连轴转熬了大半个月，身体终于还是扛不住了。半夜滚烫得像块炭，体温计水银柱死死停在 39.2 度。

去三甲医院挂急诊拍片抽血输液，一晚上就得吞掉六七百块——那是大半个月房租。屋里闷得喘不过气，${pov.partnerRef}脸色发白地翻遍药盒，只找到两片压扁的退烧药和一条湿冷的毛巾。`;
    },
    choices: [
      {
        label: () => '咬牙去医院挂急诊输液（-¥650）：再穷也不能拿命硬扛',
        fx: { cash: -650, fatigue: -14, bond: +16, hope: +7, dignity: +5 },
        result: s => {
          const pov = getPOV(s);
          return `凌晨三点的急诊大厅白灯惨亮，消毒水味刺鼻。交费单打印出来时心疼得发紧，可看着冰凉的吊瓶一点点滴进血管、额头滚烫的温度慢慢降下来，悬着的心才算落回肚子里。

${pov.partnerRef}在冰硬的金属排椅上守了一整夜，天蒙蒙亮时手心里还紧紧攥着${pov.meRef}没扎针的那只手，眼底全是青黑。走出医院大门迎面撞上清晨微凉的微风，两个人兜里又空了一大块，却无比庆幸身边还有个敢为你掏空口袋的人。`;
        }
      },
      {
        label: () => '舍不得花钱，吞两片退烧药用湿毛巾硬扛，发汗后黏在一起抵死缠绵',
        fx: { cash: -28, fatigue: +9, bond: +11, desire: +14, despair: +5 },
        result: s => {
          const pov = getPOV(s);
          return `药片卡在发干的喉咙里咽下去，冰冷的湿毛巾一遍遍擦过滚烫的额头、脖颈和胸口。熬到凌晨四点终于闷出一身透汗，高烧退下去那阵虚脱感让整个人又软又脆弱，皮肤敏感得一碰就颤。

退烧后的体温依然灼人，两个人在潮湿发暖的薄被里抱得死紧，唇瓣贴着唇瓣交换着微微发苦的药味与湿热呼吸。那种在病痛与贫穷夹缝里劫后余生般的紧贴，比任何情话都更让人眼眶发热。`;
        }
      },
      {
        label: () => '顶着发沉的脑袋咬牙刷了 ¥800 借呗去输液，债务雪球又滚大了一圈',
        fx: { debt: +800, fatigue: -9, despair: +8, hope: -4, bond: +6 },
        result: s => {
          const pov = getPOV(s);
          return `点下“确认借款”那一刻手指微微发僵。病是治好了，可看着账单里又多出的一笔高息分期，回到出租屋躺在床上时胸口像压了块青石板。

${pov.partnerRef}倒了杯温水递过来，轻声说“下个月我多加几个夜班补上”。屋里没人哭，只是两个人都在心里暗暗明白：穷人的每一次生病，都是被现实连本带利记在账本上的。`;
        }
      }
    ]
  },
  {
    id: 'ev_ebike_stolen',
    kind: 'reality',
    title: '楼下赖以谋生的旧电驴 / 摆摊三轮，一夜之间只剩一把剪断的铁链',
    when: s => s.month >= 2 && (['delivery', 'stall', 'driver'].includes(s.charA.job.id) || ['delivery', 'stall', 'driver'].includes(s.charB.job.id)),
    weight: s => 16,
    setup: s => {
      const pov = getPOV(s);
      const owner = ['delivery', 'stall', 'driver'].includes(pov.me.job.id) ? pov.me : pov.partner;
      const ownerRef = (!pov.isDual && owner === pov.me) ? '你' : owner.name;
      return `清早六点半推门下楼，昨晚明明锁在城中村巷口铁栏杆上的谋生家当不见了踪影——水泥地上只剩一把被液压剪齐齐剪断的生锈铁链。

抬头看了一圈，城中村窄巷监控早坏了半年，报了警也只留下一张石沉大海的回执单。没有车，${ownerRef}的「${owner.job.name}」活计立刻断炊。站在闷热清晨的巷口，浑身血液一寸寸凉透。`;
    },
    choices: [
      {
        label: () => '咬牙掏出 ¥950 再淘一辆更破的二手车，绝不能断了活路',
        fx: { cash: -950, despair: +10, fatigue: +6, hope: +2 },
        result: s =>
          `在城郊旧货市场顶着大太阳磨了两个小时嘴皮子，花 ¥950 推回一辆刹车吱吱响、座垫裂了口子的二手破车。回来路上风吹在脸上发干，半个月辛苦熬出来的血汗钱就这么打了水漂。

晚上回到屋里，两个人连肉都没敢买，就着咸菜啃完冷馒头。生活就是这样，从不打招呼，看你刚喘过一口气，就伸腿绊你一个狗吃屎。`
      },
      {
        label: () => '先月租一辆顶着（-¥350），把仅剩的现金死死捏在手里防身',
        fx: { cash: -350, debt: +300, despair: +7, fatigue: +5 },
        result: s =>
          `签下押金条租了辆车行最便宜的换电车，账面勉强保住了一点活钱，可以后每个月又多了一笔固定吸血的租金。看着车把上磨掉漆的贴纸，只觉得四面八方全是伸手要钱的窟窿。`
      },
      {
        label: () => '实在凑不出钱，干脆停工三天躺在黑屋里互相舔舐伤口、逃避现实',
        fx: { cash: -500, despair: +12, desire: +12, hope: -9, bond: +4 },
        result: s =>
          `拉严褪色的破窗帘，把手机调成静音扔到床尾。整整三天没出过铁门，外面太阳毒辣、人声鼎沸，屋里却黑得像一口沉底的枯井。饿了煮一包临期方便面分着吃，闷了就赤着身子在窄床上发狠纠缠——明明知道越躲明天越烂，可此刻只想把自己埋进对方滚烫的体温里装死。`
      }
    ]
  },
  {
    id: 'ev_grey_money',
    kind: 'temptation',
    title: '老乡酒桌上递来一条偏门快钱路：干一票顶你们熬三个月',
    when: s => s.month >= 2 && s.moral.level !== 'strict' && s.moral.flags.includes('grey_money'),
    weight: s => 12 + (s.cash < 1000 ? 9 : 0) + (s.moral.level === 'abyss' ? 7 : 0),
    setup: s =>
      `同乡发小请在大排档喝了两瓶廉价啤酒，借着酒劲压低声音递来一条灰边路子——替人跑分过账、帮黑中介拉人头，或者做游走在违禁边缘的刷单抽成。

“别装清高了，你看你们这双手磨成啥样了？帮我跑半个月，纯利至少 ¥3,800 现结。出了事？小虾米能出啥事，饿死才是真事。”路灯昏黄，对面桌醉汉的划拳声震耳欲聋，桌上那只油腻的杯子沉得像块秤砣。`,
    choices: [
      {
        label: () => '喝完杯里最后一口酒直接拒绝：再穷也不碰踩线昧心钱',
        fx: { dignity: +12, bond: +7, hope: +5, despair: +2 },
        result: s => {
          const pov = getPOV(s);
          return `把玻璃杯重重顿在油腻塑料桌上，笑骂了一句“留着你自己发财吧”。老乡嗤笑一声摇头走了，留下你们两个慢慢走回漆黑的城中村巷子。

路灯把影子拉得很长。兜里依然干瘪，可迎面吹来的夜风居然清爽了几分。${pov.partnerRef}伸手牵住${pov.meRef}的手指晃了晃，低声说：“没拿是对的，咱俩真要进去了，谁给谁送衣服？”`;
        }
      },
      {
        label: () => '只接外围最擦边的活狠捞一笔（+¥2,800），发誓“只干这一次”',
        fx: { cash: +2800, dignity: -15, cost: +18, shame: +12, hope: -4 },
        result: s =>
          `两千八百块现金摸在手里厚实又滚烫，第一次不用为了几块钱菜钱跟小贩磨破嘴皮。可一连半个月，夜里只要楼道响起急促的脚步声，心脏就会猛地吊到嗓子眼。

钱真的救了急，也真的把心里那条干干净净的线擦花了。两个人都嘴硬说“就这一次”，却谁都不敢直视彼此发亮的眼睛——原来快钱的味道，尝过一口就再难忘掉。`
      },
      {
        label: () => '彻底放开底线深干一票（+¥6,500），先活下来再谈体面',
        fx: { cash: +6500, dignity: -28, cost: +34, shame: +22, crack: +9, hope: -10 },
        result: s =>
          `六千五百块砸进余额，连买菜都第一次敢挑最贵的那筐。你们破天荒点了顿丰盛的烧烤，空调也敢整夜开着，可吃到一半却突然谁都笑不出来。

看着手里干干净净的钞票，背后却总像有一双看不见的眼睛盯着。你们确实暂时赢了贫穷这一回合，却也亲手把一部分曾经滚烫清澈的自己，卖给了夜色。`
      }
    ]
  },
  {
    id: 'ev_phone_suspicion',
    kind: 'reality',
    title: '凌晨三点，浴室水声哗哗响，桌上的手机亮起一条没备注的暧昧消息',
    when: s => s.month >= 3 && s.moral.flags.includes('toxic_push'),
    weight: s => 11 + (s.hidden.crack > 30 ? 11 : 0),
    setup: s => {
      const pov = getPOV(s);
      return `凌晨三点，${pov.partnerRef}刚进巴掌大的洗手间冲澡。搁在塑料小桌上的手机突然“嗡”地亮了一下。

锁屏弹窗只有短短一行没备注昵称的消息：“刚才没聊尽兴，明天还老地方见？”浴室里水声哗哗作响，热气顺着门缝钻出来。屋里安静得能听见自己太阳穴突突乱跳的声音。`;
    },
    choices: [
      {
        label: () => '忍住没偷翻手机，等对方擦着头发出来，直视着眼睛平静问一句：“是谁？”',
        fx: { bond: +6, crack: -5, dignity: +7 },
        result: s => {
          const pov = getPOV(s);
          return `${pov.partnerRef}顶着湿漉漉的头发推门出来，迎上${pov.meRef}直勾勾的目光顿了一秒，坦坦荡荡把手机解锁递过来：“干活认识的傻逼客户/熟人，发疯乱发消息，你看，我压根没回。”

虚惊一场，可心里那根绷紧的弦松开时，后背已经渗了一层薄汗。穷日子让人变得太敏感、太输不起，还好今晚没有让猜忌把屋子先烧成灰。`;
        }
      },
      {
        label: () => '彻底失控翻看全部聊天记录，等对方一出门直接爆发撕扯大吵，又哭着抱死',
        fx: { crack: +15, bond: -4, desire: +15, dignity: -7, fatigue: +7 },
        result: s => {
          const pov = getPOV(s);
          return `翻记录的手指冰凉发抖，等浴室门一开，所有积攒的委屈、不安和自卑彻底决堤。嗓子喊哑了、枕头摔在地上，两个人红着眼撕扯到最后却一起摔进吱呀响的铁架床里。

${intimacyBurst(s, 'bed')} 哭声、喘息和狠话混作一团，明明刚刚还恨不得撕碎对方，身体却比理智更害怕被丢下。这一夜缠绵得近乎惨烈，天亮时满身红痕，谁也分不清这究竟是爱，还是怕孤单的病。`;
        }
      },
      {
        label: () => '一声不吭把手机放回原位，心彻底冷掉半截，开始悄悄攒自己的私房退路',
        fx: { crack: +19, bond: -14, hope: +2, dignity: +4, despair: +6 },
        result: s => {
          const pov = getPOV(s);
          return `没有质问，没有哭闹，甚至在${pov.partnerRef}擦着水珠躺进被窝时，还像往常一样轻轻“嗯”了一声。

只是从这一夜起，心底那扇门无声地落了锁。第二天发薪后，${pov.meRef}悄悄把一小笔钱转进了另一张对方不知道密码的卡里。原来一段感情真正走向死局，从来不是大吵大闹，而是你连查个明白的力气都懒得再花了。`;
        }
      }
    ]
  },
  {
    id: 'ev_exam_breakthrough',
    kind: 'hope',
    title: '夜宵摊灯光下，一个可能把你们拽出城中村的实在机会',
    when: s => s.month >= 3 && s.hidden.hope >= 26,
    weight: s => 11 + (s.charA.ambition + s.charB.ambition >= 5 ? 8 : 0),
    setup: s => {
      const pov = getPOV(s);
      return `折腾了这么久，终于有一扇窄门透进了一线光——一家正规公司招学徒/转正岗，或是考证/技能培训班正好开放名额。需要咬牙交 ¥1,400 学费押金，而且接下来两个月每天下班都得熬到凌晨两点苦学。

如果熬过去，底薪和社保能实实在在涨一截；如果半途而废，这 ¥1,400 就彻底打了水漂。暖黄台灯下，招生简章被翻得卷了边，${pov.partnerRef}看着${pov.meRef}，眼里闪着很久没见过的光。`;
    },
    choices: [
      {
        label: () => '狠心交掉 ¥1,400 拼一把：另一个人多扛两个月家务和房租，一起赌个明天',
        fx: { cash: -1400, payBonus: +1150, hope: +18, bond: +14, fatigue: +11, dignity: +11 },
        result: s => {
          const pov = getPOV(s);
          return `扫码付完 ¥1,400 的瞬间，余额薄得像一张纸。接下来整整六十个夜晚，那盏二十块的暖黄台灯每天亮到凌晨两点——一个伏在塑料小桌上死磕教材与实操，另一个轻手轻脚递来一杯冲好的廉价速溶咖啡，顺手替对方揉开僵硬发酸的肩膀。

拿到录用通知和资格证那天，你们在楼下小馆子点了一盘红烧肉，夹起第一块时眼眶居然有点发烫。原来命运这堵厚墙，只要两个人死命往同一个缝里凿，真的能凿出一束光来。`;
        }
      },
      {
        label: () => '现实太紧不敢赌这一千四，决定先稳稳攒够防身现金再说',
        fx: { hope: -6, despair: +4, bond: +2 },
        result: s =>
          `把招生简章折好塞进抽屉最底层，跟自己说“等明年手头宽裕一点再去”。屋里依旧安稳无波，可关灯躺下时心里空落落的——两个人隐约都明白，在城中村里，“等明年”往往就是一辈子的开始。`
      }
    ]
  },
  {
    id: 'ev_co_sink_spiral',
    kind: 'desire',
    title: '暴雨连下三天没法干活，把窗帘拉死在十平米里彻底沉沦',
    when: s => s.month >= 3 && s.moral.flags.includes('co_sink') && (s.hidden.despair >= 48 || s.cash < 900),
    weight: s => 14 + (s.hidden.despair > 65 ? 10 : 0),
    setup: s => {
      const pov = getPOV(s);
      return `暴雨像要把整座城淹了似的连下了三天。手机里催债、催租和扣款消息全响成一片，索性全按了静音。

拉紧发黄的破窗帘，屋里黑得彻底分不清白天黑夜。床头堆着吃剩的泡面桶、压扁的啤酒罐和没洗的衣服。外面那个冷酷体面的世界仿佛已经把你们除名了，这间 1.2 米铁架床成了唯一还肯收留你们的孤岛。${pov.partnerRef}赤着脚踩过冰凉水泥地，眼底一片赤红与疲惫，径直朝${pov.meRef}走过来。`;
    },
    choices: [
      {
        label: () => '彻底不管明天和账单了，在发潮的黑屋里抵死纠缠到筋疲力尽',
        fx: { cash: -240, desire: +22, bond: +12, hope: -15, despair: +11, dignity: -9 },
        result: s => {
          const pov = getPOV(s);
          return `把最后一点理智和羞耻全扔出了门外。黑屋里没有时间、没有学历、没有房租和债务，只剩两具年轻滚烫、发狠互相啃噬的身体。

${intimacyBurst(s, 'bed')} 一次又一次筋疲力尽地纠缠，汗水把床单洇出大片深色水痕。喘息平复时，${pov.partnerRef}用发抖的唇吻过${pov.meRef}锁骨上的红印，沙哑地呢喃：“外面没人要咱们了……没事，你还有我。”那种灭顶的坠落感既可怕又让人上瘾。`;
        }
      },
      {
        label: () => '狠心一把拉开窗帘让刺眼天光照进来：不能再这样一起烂下去了！',
        fx: { hope: +12, dignity: +9, despair: -9, fatigue: +5, bond: +4 },
        result: s => {
          const pov = getPOV(s);
          return `“哗啦”一声猛地扯开窗帘，刺眼的阴天白光劈进发闷的屋子，照出满地泡面桶、灰尘和两个脸色苍白的年轻人。

${pov.partnerRef}下意识抬手挡住眼睛，声音发哑：“你干嘛……”${pov.meRef}拿起扫帚和垃圾袋开始收拾狼藉的地面，一边扫一边眼圈发红地喊：“洗把脸！收拾完出门找活干，烂死在这屋里谁也不会来收尸！”那场狼狈的大扫除之后，空气总算重新流进来了。`;
        }
      }
    ]
  },
  {
    id: 'ev_windfall',
    kind: 'hope',
    title: '荒诞的命运急转弯：随手拍的城中村夜宵视频一夜爆了 200 万播放',
    when: s => s.month >= 5 && !s.flags.windfall,
    weight: () => 5,
    setup: s =>
      `谁也没料到，前几天夜里随手拿旧手机拍的一段“十平米出租屋五块钱做出两菜一汤”的碎碎念短视频，一觉醒来后台 99+ 爆了，播放量一路狂飙过两百万，品牌商和 MCN 私信把卡顿的旧手机直接干死机了。

第一笔广告合作预付款居然直接报出 ¥15,000——比你们以前省吃俭用大半年攒下的钱还多。坐在嘎吱响的铁架床上看着满屏跳动的数据，两个人都觉得像在做梦。`,
    choices: [
      {
        label: () => '立刻签下正规合同拿钱还清压顶债务、顺手改善伙食（+¥15,000）',
        fx: { cash: +15000, hope: +18, windfall: true, dignity: +6 },
        result: s => {
          const pov = getPOV(s);
          return `一万五千块实打实打进银行卡那一晚，你们跑去巷口大排档点了一整桌以前从来舍不得点的烤鱼、毛豆和冰啤酒，笑得眼泪都飚了出来。

可酒过三巡走回那间逼仄出租屋时，夜风吹醒了三分醉意。${pov.meRef}看着身旁终于眉眼舒展的${pov.partnerRef}，心里突然闪过一丝微妙的发慌：以前穷得只能靠彼此体温熬命，现在日子突然有了转机，这段感情还经得起后面的风雨吗？`;
        }
      },
      {
        label: () => '把这笔意外之财全存进死期当换房基金，照常上班不飘不浮（+¥15,000）',
        fx: { cash: +15000, hope: +20, bond: +12, windfall: true, dignity: +9 },
        result: s =>
          `没去挥霍，也没急着辞职飘起来。两个人并排坐在床沿，把这笔钱一笔笔划进专用的定期账户，只花二十块钱买了盒打折草莓庆祝。

咬下甜津津的草莓那一刻，头顶那盏发黄的旧灯泡好像第一次不那么刺眼了——苦熬了这么久，命运终于罕见地朝你们偏了一次头。`
      }
    ]
  }
];

// Active player-triggered "Lights Out · 1.2m Iron Bed" midnight intimate vignettes (gender & heat adaptive!)
export const NIGHT_SCENES = [
  {
    id: 'nt_after_fight',
    title: '熄灯后的和解：谁也没道歉，却先吻上了对方发烫的锁骨',
    when: () => true,
    fx: { desire: +14, bond: +9, crack: -6, fatigue: +3 },
    prose: s => {
      const pov = getPOV(s);
      return `白炽灯“啪”一声按灭，屋里瞬间沉进城中村闷热发潮的黑夜。白天攒了一肚子的疲惫和别扭谁也没开口说软话，只是翻身时，滚烫的膝盖不经意蹭上了对方微凉的小腿肚。

黑暗把防备剥得一干二净。${pov.partnerRef}沉沉吐出一口气，一把将${pov.meRef}捞进怀里按在胸口，带着汗意和烟草味的吻猛地砸了下来。

${intimacyBurst(s, 'bed')}

窗外远处隐约传来大货车拉响的汽笛。彻底松开彼此躺平喘息时，谁也没有提明天的房租和账单，只在黑夜里默默扣紧了彼此湿漉漉的十指。`;
    }
  },
  {
    id: 'nt_thin_wall_whisper',
    title: '隔断墙外脚步声刚走，压在枕头里那场无声又失控的缠绵',
    when: () => true,
    fx: { desire: +16, bond: +7, despair: -4, fatigue: +4 },
    prose: s => {
      const pov = getPOV(s);
      return `夜里十二点半，楼道声控灯灭了又亮，隔壁住户的关门声震得薄木板墙微微发抖。这种连叹气都怕被人听见的破房子，偏偏把黑夜里的体温衬得格外滚烫。

${pov.partnerRef}把台灯拧到最暗，整个人贴上来把${pov.meRef}罩进阴影里，滚烫的唇贴着耳垂低声哑着嗓子说：“别出声……墙薄。”

${intimacyBurst(s, 'thinwall')}

事后两个人都像刚从水里捞出来一样浑身汗湿发软。摇头扇吱呀吱呀吹过汗凉的脊背，${pov.partnerRef}扯过薄被盖住${pov.meRef}发颤的肩，极轻地吻了吻发烫的额角。`;
    }
  },
  {
    id: 'nt_warm_lamp_slow',
    title: '暖黄小台灯下，一场把疲惫慢慢磨散的缠绵',
    when: () => true,
    fx: { desire: +13, bond: +12, hope: +5, fatigue: -5 },
    prose: s => {
      const pov = getPOV(s);
      return `洗完热水澡出来，屋里还飘着几块钱一瓶的廉价沐浴露香味。今晚难得没有吵架，也没有催命的短信，只有床头那盏二十块钱的暖黄小台灯把十平米照得发柔。

${pov.meRef}刚擦干发梢坐上床沿，${pov.partnerRef}就从身后贴了上来，掌心覆上腰侧慢慢摩挲，湿热的呼吸喷在敏感的后颈：“今天累坏了吧？”

${intimacyBurst(s, 'bed')}

没有平时那种逃避现实的发狠，这场熄灯后的缠绵慢得让人鼻酸。彻底安静下来后，${pov.meRef}听着耳边平稳有力的心跳，恍惚觉得就算外头下再大的雨，今晚这张 1.2 米的铁架床也足够接住两个疲惫的人。`;
    }
  }
];
