import { calculateAuthoritativeBazi } from './bazi-authoritative';
import { describeChannels } from './hd-channels-map';
import { getLifeModeInstruction, getTimeConfidenceLabel, type LifeContext } from './lifecycle';

export interface ReportSegment {
  id: string;
  prompt: string;
  maxTokens: number;
}

export interface PersonalReportContext {
  age: number;
  life?: LifeContext;
  gender: string;
  birth: string;
  location: string;
  /** 出生地坐标精度说明：非精确命中城市时，报告必须声明上升/宫位为近似值。 */
  locationNote?: string;
  bazi: {
    pillars: string[];
    dayMaster: string;
    elementDistribution: Record<string, number>;
    shiShen?: Record<string, string>;
    shiShenZhi?: Record<string, string>;
    hiddenStems?: Record<string, string>;
    relations?: string[];
    dayun?: {
      startText: string;
      startSolar: string;
      direction: string;
      steps: { ganzhi: string; shiShen: string; startAge: number; endAge: number; startYear: number; endYear: number }[];
      current: { ganzhi: string; shiShen: string; startAge: number; endAge: number; startYear: number; endYear: number } | null;
    } | null;
  };
  hd: any;
  ziwei: any;
  astrology: any;
  wuyun: any;
  liunian: string;
}

export function calculateReportBazi(year: number, month: number, day: number, hour: number, minute = 0, gender = '男') {
  return calculateAuthoritativeBazi(year, month, day, hour, minute, 'Asia/Shanghai', gender);
}

/**
 * Backward-compatible name for callers that still pass a timezone. The
 * product standard is the birthplace's local civil date and clock, so the
 * timezone is retained only for API compatibility and is not applied here.
 */
export function calculateReportBaziForTimezone(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute = 0,
  _timezone = 'Asia/Shanghai',
  gender = '男',
) {
  return calculateReportBazi(year, month, day, hour, minute, gender);
}

export function calculateWuyunLiuqi(year: number) {
  const stem = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][(year - 4) % 10];
  const branch = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'][(year - 4) % 12];
  const movements: Record<string, string> = {甲:'土运',乙:'金运',丙:'水运',丁:'木运',戊:'火运',己:'土运',庚:'金运',辛:'水运',壬:'木运',癸:'火运'};
  const qi: Record<string, string> = {子:'少阴君火',丑:'太阴湿土',寅:'少阳相火',卯:'阳明燥金',辰:'太阳寒水',巳:'厥阴风木',午:'少阴君火',未:'太阴湿土',申:'少阳相火',酉:'阳明燥金',戌:'太阳寒水',亥:'厥阴风木'};
  const wuyun = movements[stem];
  const liuqi = qi[branch];
  return {
    year,
    stem,
    branch,
    wuyun,
    liuqi,
    description: `按公历出生年份${year}年计算：天干${stem}，主${wuyun}；地支${branch}，主${liuqi}。本节按公历年取值，八字年柱按立春分界，两者在立春前可能不同。`,
  };
}

/** 五行计数必须把 0 也写出来：漏掉「土0」会让读者误以为数据不全，也遮住了缺印/缺官杀这类关键信息。 */
export function formatElementDistribution(distribution: Record<string, number>) {
  const order = ['木', '火', '土', '金', '水'];
  if (!distribution || !Object.keys(distribution).length) return '（数据暂缺）';
  return order.map(element => `${element}${distribution[element] ?? 0}`).join(' ');
}

/** 十神一行：年月日时四柱天干对日主的关系，日柱固定标「日主」。 */
function formatShiShen(bazi: PersonalReportContext['bazi']) {
  const s = bazi.shiShen;
  if (!s) return '';
  return `十神（干）：年${s.year}、月${s.month}、日${s.day}、时${s.time}`;
}

/** 大运一行：起运时间 + 当前大运 + 八步大运干支。无数据时明确说「未提供」，不许编。 */
function formatDayun(bazi: PersonalReportContext['bazi']) {
  const d = bazi.dayun;
  if (!d) return '大运：本次数据未提供起运';
  const current = d.current
    ? `当前大运：${d.current.ganzhi}（${d.current.shiShen}，${d.current.startYear}–${d.current.endYear}，${d.current.startAge}–${d.current.endAge}岁）`
    : '当前大运：不在已列区间内';
  const steps = d.steps.map(item => `${item.startAge}岁${item.ganzhi}${item.shiShen ? `(${item.shiShen})` : ''}`).join('、');
  return `大运：${d.direction}，起运${d.startText}（${d.startSolar}起）｜${current}｜八步：${steps}`;
}

function formatRelations(bazi: PersonalReportContext['bazi']) {
  return bazi.relations?.length ? `地支关系：${bazi.relations.join('；')}` : '地支关系：四柱无冲合刑害';
}

/** 紫微四化：iztro 已按生年干给出禄权科忌，缺则明确说未取到。 */
function formatZiweiSihua(ziwei: any) {
  const sihua = ziwei?.sihua;
  if (!Array.isArray(sihua) || !sihua.length) return '';
  const label: Record<string, string> = { 禄: '化禄', 权: '化权', 科: '化科', 忌: '化忌' };
  return `紫微四化：${sihua.map((item: any) => `${item.star}${label[item.mutagen] || `化${item.mutagen}`}（${item.palace}）`).join('、')}`;
}

/** 占星：上升/天顶 + 主要相位。数据缺失时整行不出现，避免误导。 */
function formatAstrologyExtra(astrology: any) {
  const parts: string[] = [];
  if (astrology?.ascendant) parts.push(`上升${astrology.ascendant.sign}${astrology.ascendant.degree}°`);
  if (astrology?.midheaven) parts.push(`天顶${astrology.midheaven.sign}${astrology.midheaven.degree}°`);
  if (Array.isArray(astrology?.aspects) && astrology.aspects.length) {
    parts.push(`主要相位：${astrology.aspects.slice(0, 8).map((a: any) => `${a.a}${a.type}${a.b}（${a.orb}°）`).join('、')}`);
  }
  return parts.join('｜');
}

function serializeContext(context: PersonalReportContext) {
  const hd = context.hd
    ? `类型${context.hd.type}；角色${context.hd.profile}；权威${context.hd.authority}；策略${context.hd.strategy}；通道${describeChannels(context.hd.channels)}；定义中心${(context.hd.definedCenters || []).join('、') || '无'}`
    : '数据暂缺';
  const ziwei = context.ziwei
    ? context.ziwei.palaces.map((palace: any) => `${palace.name}：${(palace.stars || []).slice(0, 5).join('、') || '无主星'}`).join('；')
    : '数据暂缺';
  const planets = context.astrology?.planets?.map((planet: any) => `${planet.name}${planet.sign}座${planet.degree}°`).join('、') || context.astrology?.zodiac || '数据暂缺';
  const life = context.life;
  const ageLabel = life?.ageLabel || `当前年龄：${context.age}岁`;
  const statusZh = { alive: '在世', deceased: '已故', unknown: '未知' } as const;
  const modeZh = { current: '当前观察', historical: '历史回顾', uncertain: '状态待确认' } as const;
  const lifeLine = life
    ? `生命周期：${statusZh[life.status]}；分析模式：${modeZh[life.mode]}；出生时刻可信度：${getTimeConfidenceLabel(life.timeConfidence)}；分析日期：${life.analysisDate}`
    : '生命周期：在世；分析模式：当前观察；出生时刻可信度：精确';
  return `出生：${context.birth}；出生地：${context.location}；${ageLabel}；性别：${context.gender}${context.locationNote ? `；坐标精度：${context.locationNote}` : ''}
${lifeLine}
八字：${context.bazi.pillars.join(' ')}；日主${context.bazi.dayMaster}；五行${formatElementDistribution(context.bazi.elementDistribution)}
${formatShiShen(context.bazi)}
${formatRelations(context.bazi)}
${formatDayun(context.bazi)}
人类图：${hd}
紫微斗数：${ziwei}
${formatZiweiSihua(context.ziwei)}
占星：${context.astrology?.zodiac || ''}；${planets}${formatAstrologyExtra(context.astrology) ? `；${formatAstrologyExtra(context.astrology)}` : ''}
五运六气：${context.wuyun.description}
流年：${context.liunian}`;
}

/**
 * 引擎注入的「## 0. 排盘数据声明」节（K3 加固条款 §三·五）。
 * 所有数字/列表由代码从计算 JSON 直接拼装，禁止 AI 撰写任何数据；
 * AI 只写第 1 节起的叙事，本声明节由调用方在报告最前注入。
 */
export function buildPersonalReportDataDeclaration(context: PersonalReportContext): string {
  const hd = context.hd
    ? `类型：${context.hd.type}｜人生角色：${context.hd.profile}｜内在权威：${context.hd.authority}｜策略：${context.hd.strategy}｜签名：${context.hd.signature || '—'}｜非自我主题：${context.hd.notSelfTheme || '—'}｜通道：${describeChannels(context.hd.channels)}｜定义中心：${(context.hd.definedCenters || []).join('、') || '无'}`
    : '数据暂缺';
  const ziwei = context.ziwei
    ? context.ziwei.palaces.map((palace: any) => `${String(palace.name).endsWith('宫') ? palace.name : `${palace.name}宫`}：${(palace.stars || []).slice(0, 5).join('、') || '无主星'}`).join('；')
    : '数据暂缺';
  const planets = context.astrology?.planets?.map((planet: any) => `${planet.name}${planet.sign}座${planet.degree}°`).join('、') || context.astrology?.zodiac || '数据暂缺';
  const life = context.life;
  const ageLabel = life?.ageLabel || `当前年龄：${context.age}岁`;
  const statusLabel = { alive: '在世', deceased: '已故', unknown: '未知' } as const;
  const modeLabel = { current: '当前观察', historical: '历史回顾', uncertain: '状态待确认' } as const;
  const lifeLine = life
    ? `- 生命周期：${statusLabel[life.status]}｜分析模式：${modeLabel[life.mode]}｜出生时刻可信度：${getTimeConfidenceLabel(life.timeConfidence)}｜分析日期：${life.analysisDate}`
    : '- 生命周期：在世｜分析模式：当前观察｜出生时刻可信度：精确';
  const notices = life?.notices?.length ? `\n- 重要边界：${life.notices.join('；')}` : '';
  return [
    '## 0. 排盘数据声明',
    '',
    `- 出生：${context.birth}｜出生地：${context.location}｜${ageLabel}｜性别：${context.gender}`,
    ...(context.locationNote ? [`- 坐标精度：${context.locationNote}`] : []),
    lifeLine + notices,
    `- 八字四柱：${context.bazi.pillars.join(' ')}｜日主：${context.bazi.dayMaster}｜五行：${formatElementDistribution(context.bazi.elementDistribution)}`,
    `- ${formatShiShen(context.bazi)}`,
    `- ${formatRelations(context.bazi)}`,
    `- ${formatDayun(context.bazi)}`,
    `- 人类图：${hd}`,
    `- 紫微斗数：${ziwei}`,
    ...(formatZiweiSihua(context.ziwei) ? [`- ${formatZiweiSihua(context.ziwei)}`] : []),
    `- 占星：${context.astrology?.zodiac || ''}｜${planets}`,
    ...(formatAstrologyExtra(context.astrology) ? [`- 占星补充：${formatAstrologyExtra(context.astrology)}`] : []),
    `- 五运六气：${context.wuyun.description}`,
    `- 流年：${context.liunian}`,
    '',
    '> 本声明节由系统依据排盘数据直接生成，以下解读均以此为准。命理是自我观察的地图，不是判决书；与真人经历不符之处，以本人实际体验为准。',
    '',
  ].join('\n');
}

export const PERSONAL_REPORT_SYSTEM_PROMPT = `你是严谨而温暖的生命蓝图解读者。你必须只依据输入的真实排盘数据写作，不补造通道、宫星、十神、行星、年龄节点或医学结论。

纪律：
1. 每个关键论断必须就近挂至少一个具体数据；优先给出通道编号、宫位主星与四化、日主与十神、大运干支、行星星座与上升/相位。
2. 不同传统体系可作为象征性观察视角，不能互相验证，也不能证明人的性格、能力或未来；避免把推测写成事实。
2.1 五行数量、十神、四化、相位一律只作「象征观察」引用，必须写成「提示/可能」，不得写成因果（例如不可写「水多所以您内向」）。若某一章声明不使用某一层数据，全文都不得再用它反推性格——前后口径必须一致。
2.2 数据声明已给出十神、大运、四化、上升与相位时，直接引用这些字段；只有声明写「未提供」时才可以说缺数据，禁止自行补造。
2.3 不得使用人类图「爻线年龄分段」这类没有公认依据的自创体系来描述年龄阶段；人生角色只写爻位特征与可核对的行为描述。
3. 全篇使用尊称“您”，不要使用“你”；口语化但有专业密度；禁止“您很有魅力”一类无数据空话。
4. 所有建议必须落到动作、时辰、频次或可直接练习的话术。
5. 命理只作自我观察，不替代医疗、法律或财务建议。
6. 最终全文目标约3500-5000个中文字符，以信息清晰、避免重复为优先。你只写本次指定章节，不重复前段，不预写后段。
7. 对任何人尤其是儿童，不凭出生数据推断智力、学习风格、疾病、职业或学校适配，不作为择校或教育决策的依据。对儿童提出的观察问题以实际行为和家长、孩子的意愿为准，不贴标签。
8. 正文必须包含“使用边界与免责声明”小节，明确本报告仅供自我观察、个人成长与关系沟通参考，不构成医疗、法律、教育或投资建议。
9. 通道与中心的连接关系**只准引用数据声明中映射表给出的“X(中心) ↔ Y(中心)”字段**，禁止自行改写或补造任何通道-中心连接；映射表缺项的通道只写编号，不描述连接。`;

export const PERSONAL_REPORT_DISCLAIMER =
  '\n\n---\n\n## 使用边界与免责声明\n\n本报告仅供自我观察、个人成长与关系沟通参考，不构成医疗、法律、教育或投资建议。';

/** Keep the tone respectful and deterministic across model chunks. */
export function normalizePersonalReportAudience(report: string) {
  return report
    .replace(/你们/g, '您们')
    .replace(/你的/g, '您的')
    .replace(/你自己/g, '您自己')
    .replace(/你/g, '您');
}

function appendPersonalDataCheck(report: string, context: PersonalReportContext) {
  const required = [
    ...context.bazi.pillars,
    context.hd?.type,
    context.hd?.profile,
    context.hd?.authority,
  ].filter(Boolean) as string[];
  const missing = required.filter((value) => !report.includes(value));
  if (!missing.length) return report;

  const hd = context.hd
    ? `${context.hd.type} · ${context.hd.profile} · ${context.hd.authority} · 通道${describeChannels(context.hd.channels)}`
    : '数据暂缺';
  return `${report.trimEnd()}\n\n## 数据核验卡\n\n为避免解读文字遮蔽原始数据，本报告最后保留一份可复核摘要：\n\n- 八字四柱：${context.bazi.pillars.join(' ')}\n- 日主：${context.bazi.dayMaster}\n- 人类图：${hd}\n- 本次缺少或未在正文完整出现的字段：${missing.join('、')}\n\n若正文叙述与此卡片不一致，请以排盘数据和您本人实际体验为准。`;
}

export function appendPersonalReportDisclaimer(report: string) {
  const withoutInlineCopies = report
    .replace(/^\s*(?:\*\*)?使用边界与免责声明(?:\*\*)?[：:][^\n]*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd();
  if (/^##\s*使用边界与免责声明\s*$/m.test(withoutInlineCopies)) return withoutInlineCopies;
  return `${withoutInlineCopies}${PERSONAL_REPORT_DISCLAIMER}`;
}

export function finalizePersonalReport(report: string, context: PersonalReportContext) {
  const normalized = normalizePersonalReportAudience(report);
  return appendPersonalReportDisclaimer(appendPersonalDataCheck(normalized, context));
}

/**
 * Normalize both the current local-generation path and the legacy report-api
 * path to one verifiable report contract. The legacy service predates the
 * engine-owned declaration section, so inject it here before finalization.
 */
export function preparePersonalReport(report: string, context: PersonalReportContext) {
  const hasDeclaration = /##\s*0[.、．]\s*(?:家庭排盘数据声明|双方排盘数据声明|排盘数据声明)/.test(report);
  const withDeclaration = hasDeclaration
    ? report
    : `${buildPersonalReportDataDeclaration(context)}\n${report.trimStart()}`;
  return finalizePersonalReport(withDeclaration, context);
}

export function buildPersonalReportSegments(context: PersonalReportContext): ReportSegment[] {
  const data = serializeContext(context);
  const mode = context.life?.mode || 'current';
  const minor = mode === 'current' && context.age < 18;
  const perspective = mode === 'historical'
    ? `对象为已故人物，采用历史回顾视角。第三章写“人生阶段与公开经历回顾”，第四章写“天赋与影响的历史主题”，第五章只做文本中的文化观察，不给出现实健康判断，第六章写“可供读者反思的行动提问”。不得生成面向当前年份的未来规划、退休建议、健康安排或在世行动清单。`
    : mode === 'uncertain'
      ? `对象的生命周期状态未知，禁止断言其在世或已故。第三章避免依赖当前年龄的现实推断，第六章只写条件式反思问题。${context.life?.notices.join(' ') || ''}`
      : minor
    ? `对象未满18岁，全文采用家长视角，围绕生命节律、自我认识、兴趣探索、关系沟通和成长支持展开。不得将排盘解释为孩子的能力、性格或未来定论，也不得用于择校、分班或筛选。第三章写“成长阶段与生命节律”，第四章写“兴趣与潜能探索”，第六章写“家庭实践清单”。建议以孩子的真实经历、表达和意愿核对，不贴标签。`
    : `对象已成年，第三章聚焦“此刻的人生”，第四章聚焦“天赋与方向”，第六章聚焦个人实践。`;
  const lifeInstruction = context.life ? getLifeModeInstruction(context.life) : '这是在世对象的当前人生模式。';
  const shared = `\n\n【唯一可信数据】\n${data}\n\n【视角】\n${perspective}\n\n【生命周期规则】\n${lifeInstruction}\n\n全文总长度目标3500-5000字。每章聚焦最有价值的2-3点，优先短段落和清晰表格，避免重复、长篇铺陈和同义反复。`;

  return [
    {
      id: 'foundation',
      // 2200-3200 中文字 ≈ 3300-4800 token（含 markdown/表格），3500 会被截断。
      // 2026-08-15 修复：提到 6000，并禁止本段写免责声明/收尾语（finalize 统一追加）。
      maxTokens: 4000,
      prompt: `这是三段报告的第1段。**注意：「## 0. 排盘数据声明」已由系统依据排盘数据直接生成在报告开头，禁止你重复输出或改写任何排盘数字、列表、通道连接**。只输出以下两章，约700-900字：\n\n## 1. 核心命盘总览\n用“系统 × 关键数据 × 一句话主题”的七行表格；收尾以“七个系统说的是同一个人：”给出开放式观察问题；不得断言多个体系相互验证。\n\n## 2. 多视角观察\n提炼3-5个核心特质。每个特质可以列出不同体系的象征解释，但不能将它们称为独立证据或科学验证，并写“给你的提醒”：阴影面 + 一句可执行动作。至少写一处系统矛盾及整合解释。\n\n**本段结束时直接结束，禁止写免责声明、禁止写任何收尾语或总结——后续章节会继续。**${shared}`,
    },
    {
      id: 'direction',
      maxTokens: 4000,
      prompt: `这是三段报告的第2段。直接从第3章开始，不重复数据声明，约900-1200字。\n\n## 3. ${mode === 'historical' ? '人生阶段与公开经历回顾' : minor ? '成长阶段与生命节律' : mode === 'uncertain' ? '条件式人生观察' : '此刻的人生'}\n解释${mode === 'historical' ? '已发生的人生阶段和公开影响，不写当前年龄的现实规划' : '当前大运干支与十神、紫微身命结构与四化、占星上升与主要相位所象征的阶段主题'}。数据声明里已有大运时，必须写出当前大运的干支与十神及其象征含义；只有声明写「本次数据未提供起运」时才说明缺数据，任何情况下不得编造大运。\n\n## 4. ${mode === 'historical' ? '天赋与历史影响主题' : minor ? '兴趣与潜能探索' : '天赋与方向'}\n提供探索方向表；每个方向写作可以尝试的可能性，并以实际兴趣和经历核对，不作为能力结论；给出具体编号避坑清单。${minor ? '补充尊重孩子自主表达的家庭支持方式与家长可直接使用的话术。' : ''}\n\n## 5. ${mode === 'historical' ? '文本中的健康与情绪主题边界' : '健康与情绪养护'}\n${mode === 'historical' ? '只说明报告文本中的象征性主题，不对已故人物作医学、现实健康或未来寿命判断。' : '不依据出生数据推断体质、疾病或健康风险；提供一般性的情绪觉察和休息建议，明确不构成诊断或治疗。'}\n\n**本段结束时直接结束，禁止写免责声明、禁止写任何收尾语或总结——后续章节会继续。**${shared}`,
    },
    {
      id: 'practice',
      maxTokens: 3500,
      prompt: `这是三段报告的第3段（最后一段）。直接从第6章开始，约700-900字。\n\n## 6. ${mode === 'historical' ? '可供读者反思的行动提问' : minor ? '家庭实践清单' : mode === 'uncertain' ? '条件式反思清单' : '实践纲领'}\n${mode === 'historical' ? '围绕公开人生主题提出每日、每周、每月各1-3个供读者反思的问题，不写已故人物当下行动建议。' : mode === 'uncertain' ? '使用“如果对象目前在世/如果对象正在经历某阶段”的条件式表达，不把状态未知写成事实。' : '每日、每周、每月、每年各1-3条。每条包含具体做法、触发条件和完成标准；至少给出两句“练习说：……”的话术。'}\n\n## 7. 最终寄语\n第二人称，回扣报告中至少三个真实具体数据，有温度但不滥情，不承诺命运结果。${mode === 'historical' ? '明确这是历史回顾，不向已故人物发出未来指令。' : ''}结尾再次提醒把报告当地图而非判决书。**这是报告最后一段，请务必写完整第6、7两章，以完整的第7章最终寄语自然结束。**${shared}`,
    },
  ];
}
