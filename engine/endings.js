export const ENDINGS = [
  {
    id: 'own_kitchen',
    title: '终于有一间自己的厨房',
    subtitle: '2028 年 4 月 · 你们搬离了城中村',
    check: s => s.cash >= 18000 && s.debt <= 2000 && s.hidden.bond >= 62 && s.hidden.dignity >= 55 && s.hidden.hope >= 55,
    priority: 95,
    epilogue: s =>
      `没有暴富，也没买上房。只是从隔音极差的城中村搬进了一套真正带独立厨房和卫生间的一室户。第一次不用跟六个人抢厕所，第一次买了张翻身不会吱呀响的新床垫。傍晚抽油烟机轰轰响着，${s.charA.name}在切蒜，${s.charB.name}从背后贴上来摸了一把腰——穷日子终于不再追着你们跑了。`
  },
  {
    id: 'ordinary_happiness',
    title: '普通幸福',
    subtitle: '五年后 · 一辆二手车与晚饭后的灯',
    check: s => s.cash >= 10000 && s.debt === 0 && s.hidden.bond >= 72 && s.hidden.dignity >= 68 && s.hidden.hope >= 65 && s.hidden.fatigue <= 65 && s.hidden.cost <= 35,
    priority: 100,
    epilogue: s =>
      `这是整座城市最难拿到的结局。你们依然租着普通的房子，存款刚够应付一场大病，买了一辆摇摇晃晃的二手代步车。没有豪宅婚礼，但债清了、身体没垮、也没在最难那两年把彼此卖掉。晚上七点推门回家，灯亮着，屋里有人问一句：“今晚吃啥？”`
  },
  {
    id: 'still_poor_living',
    title: '我们还是穷，但开始像在生活',
    subtitle: '次年深秋 · 阳台晾着干净床单',
    check: s => s.cash >= 4000 && s.hidden.bond >= 58 && s.hidden.hope >= 48 && s.hidden.dignity >= 48,
    priority: 70,
    epilogue: s =>
      `兜里还是没多少钱，偶尔月底依然要算着花。但债慢慢见底了，阳台上养了一盆十块钱的绿萝，发工资那天不再只敢买打折挂面，会去看一场午夜场便宜电影。贫穷没有消失，只是它终于不再占据你们人生的全部空间。`
  },
  {
    id: 'rich_but_rotten',
    title: '发财了，但是烂掉了',
    subtitle: '高层公寓 · 余额第一次六位数',
    check: s => s.cash >= 22000 && (s.hidden.dignity <= 32 || s.hidden.cost >= 68),
    priority: 90,
    epilogue: s =>
      `钱真的来了。你们搬进了带落地窗的精装公寓，空调开到 22 度毫无声音，外卖再也不用凑满减。可深夜躺在宽大的真皮双人床上，两个人都背对着背刷手机。为了这些钱咽下去的脏水、踩过的灰线和互相装傻的夜晚，把当年在 1.2 米铁架床上分食一碗炒饭的那两个人彻底换掉了。`
  },
  {
    id: 'one_leaves_first',
    title: '一个人先出去',
    subtitle: '“你先走吧，别回头。”',
    check: s => {
      const aClimber = s.charA.ambition === 3 && s.charA.romance === 1;
      const bClimber = s.charB.ambition === 3 && s.charB.romance === 1;
      return (aClimber || bClimber || s.hidden.crack >= 62) && s.hidden.hope >= 32 && s.hidden.bond < 55;
    },
    priority: 85,
    epilogue: s => {
      const leaver = (s.charA.ambition - s.charA.romance) >= (s.charB.ambition - s.charB.romance) ? s.charA : s.charB;
      const stayer = leaver === s.charA ? s.charB : s.charA;
      return `${leaver.name}终于抓住了那个离开城中村的机会——新行业、更好的圈子，或者一段体面得多的捷径。打包行李那天没有大吵，${stayer.name}蹲在门口帮着把箱子拉链拉上，只说了一句“你先走”。几年后偶尔刷到朋友圈，彼此都过得比从前体面，却再也回不去那张汗湿发烫的 1.2 米铁架床。`;
    }
  },
  {
    id: 'last_seen',
    title: '最后上线于三年前',
    subtitle: '没有告别 · 留下一件洗褪色的外套',
    check: s => s.cash <= 500 && s.hidden.bond <= 32 && s.hidden.crack >= 58,
    priority: 88,
    epilogue: s =>
      `没有惊天动地的争吵。只是一个普通的周四晚上，屋里少了一个行李箱、半管牙膏和一把钥匙。手机号停机了，微信头像三年没换过。你永远不知道对方去了哪座城市、有没有过好、身边是不是换了别人——只有每次下雨听见窗外雨声，才恍惚觉得身后那半张床还留着温度。`
  },
  {
    id: 'co_sink',
    title: '共沉',
    subtitle: '外面的门全关上了 · 屋里只剩彼此',
    check: s => (s.cash <= 1200 || s.debt >= 20000 || s.hidden.dignity <= 38) && s.hidden.bond >= 62 && s.hidden.desire >= 62 && s.hidden.hope <= 35,
    priority: 86,
    epilogue: s =>
      `你们从城中村搬到更便宜的隔断间，债还在滚，体面早就掉在泥里。外面没有人看好你们，亲戚断了联系，明天像一堵黑墙。可每天深夜推开门，只要皮肤贴在一起、喘息撞在耳边，那种灭顶的窒息感就会短暂退去。你已经没有别人了，我也没有。那就一起往下掉吧。`
  },
  {
    id: 'only_one_normal',
    title: '只有一个人活成了正常人',
    subtitle: '门里门外 · 两种时区',
    check: s => s.hidden.crack >= 52 && Math.abs(s.charA.ambition - s.charB.ambition) >= 2,
    priority: 78,
    epilogue: s =>
      `一个人咬牙戒掉了熬夜、灰产和无休止的内耗，换了朝九晚五的正经工作，开始按时吃饭、存钱、交正常朋友；另一个人却还困在城中村的湿气、债务和昼夜颠倒里越烂越深。最后一个夜晚站在出租屋门口，是再拉对方最后一次，还是把门轻轻关上？你们都知道答案。`
  },
  {
    id: 'lucky_windfall',
    title: '撞了大运，但未必回得去',
    subtitle: '极小概率 · 荒诞的命运急转弯',
    check: s => s.flags?.windfall === true,
    priority: 92,
    epilogue: s =>
      `人生有时候根本不讲道理——一条随手拍的城中村夜宵视频突然爆了，或者一笔意料之外的赔偿/中奖砸在头上，账面突然多出六位数。你们坐在大排档塑料凳上笑到眼泪出来，可笑完那一秒忽然有点发慌：以前穷得只能死死抱紧彼此，现在有钱了，这感情还经得起试吗？`
  },
  {
    id: 'youth_burned_out',
    title: '我们把青春耗完了',
    subtitle: '没有正式宣布失败 · 只是希望归零了',
    check: () => true,
    priority: 1,
    epilogue: s =>
      `没有车祸，没有背叛，甚至连大吵都很少了。就是工资一直那样，房租年年涨两百，两个人从二十出头过到快三十。以前还会半夜煮挂面、在吱呀响的铁架床上疯到天亮、说着“等明年”；后来回到屋里，只剩脱鞋、洗澡、各自刷短视频，关灯前问一句：“明早几点上班？”你们还在一起，只是火熄了。`
  }
];

export function resolveEnding(state) {
  const matched = ENDINGS.filter(e => e.check(state)).sort((a, b) => b.priority - a.priority);
  const chosen = matched[0] || ENDINGS[ENDINGS.length - 1];
  const rentCount = Math.max(1, state.month);
  const receipt = {
    date: `${2026 + Math.floor((state.month + 5) / 12)} 年 ${((state.month + 5) % 12) + 1} 月`,
    title: chosen.title,
    subtitle: chosen.subtitle,
    epilogue: chosen.epilogue(state),
    ledger: {
      months: rentCount,
      cash: Math.round(state.cash),
      debt: Math.round(state.debt),
      housing: state.housing.name,
      bond: Math.round(state.hidden.bond),
      dignity: Math.round(state.hidden.dignity),
      desire: Math.round(state.hidden.desire),
      hope: Math.round(state.hidden.hope),
      cost: Math.round(state.hidden.cost)
    }
  };
  return receipt;
}
