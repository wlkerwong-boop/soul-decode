// 八字深化层：十神、藏干、大运、地支刑冲合害
// 所有结果只用于「数据声明」与解读锚点，不做吉凶断言。
import { Solar } from 'lunar-javascript';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const STEM_ELEMENT: Record<string, string> = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
  己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
};
const GENERATES: Record<string, string> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
const CONTROLS: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

/** 十神：以日主天干为参照，判断目标天干与日主的关系。 */
export function shiShen(dayStem: string, target: string): string {
  const de = STEM_ELEMENT[dayStem];
  const te = STEM_ELEMENT[target];
  if (!de || !te) return '';
  const samePolarity = STEMS.indexOf(dayStem) % 2 === STEMS.indexOf(target) % 2;
  if (de === te) return samePolarity ? '比肩' : '劫财';
  if (GENERATES[de] === te) return samePolarity ? '食神' : '伤官';
  if (CONTROLS[de] === te) return samePolarity ? '偏财' : '正财';
  if (CONTROLS[te] === de) return samePolarity ? '七杀' : '正官';
  if (GENERATES[te] === de) return samePolarity ? '偏印' : '正印';
  return '';
}

const CLASH: [string, string][] = [
  ['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥'],
];
const SIX_HARMONY: [string, string, string][] = [
  ['子', '丑', '土'], ['寅', '亥', '木'], ['卯', '戌', '火'],
  ['辰', '酉', '金'], ['巳', '申', '水'], ['午', '未', '土'],
];
const HARM: [string, string][] = [
  ['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌'],
];
const TRIPLE_HARMONY: [string, string, string, string][] = [
  ['申', '子', '辰', '水'], ['亥', '卯', '未', '木'], ['寅', '午', '戌', '火'], ['巳', '酉', '丑', '金'],
];
const TRIPLE_MEETING: [string, string, string, string][] = [
  ['寅', '卯', '辰', '木'], ['巳', '午', '未', '火'], ['申', '酉', '戌', '金'], ['亥', '子', '丑', '水'],
];
const PUNISH_PAIRS: [string, string][] = [
  ['子', '卯'], ['寅', '巳'], ['巳', '申'], ['申', '寅'], ['丑', '戌'], ['戌', '未'], ['未', '丑'],
];
const SELF_PUNISH = ['辰', '午', '酉', '亥'];

const pairKey = (a: string, b: string) => [a, b].sort().join('');

/** 四柱地支之间的关系（六合、六冲、六害、刑、三合、三会）。 */
export function branchRelations(branches: string[]): string[] {
  const labels = ['年', '月', '日', '时'];
  const out: string[] = [];
  const pairs = new Set<string>();
  for (let i = 0; i < branches.length; i++) {
    for (let j = i + 1; j < branches.length; j++) {
      const a = branches[i];
      const b = branches[j];
      const key = pairKey(a, b);
      if (pairs.has(key)) continue;
      const where = `${labels[i]}${a}·${labels[j]}${b}`;
      for (const [x, y] of CLASH) {
        if (key === pairKey(x, y)) { out.push(`${where}相冲`); pairs.add(key); }
      }
      for (const [x, y, el] of SIX_HARMONY) {
        if (key === pairKey(x, y)) { out.push(`${where}六合${el}`); pairs.add(key); }
      }
      for (const [x, y] of HARM) {
        if (key === pairKey(x, y)) { out.push(`${where}相害`); pairs.add(key); }
      }
      for (const [x, y] of PUNISH_PAIRS) {
        if (key === pairKey(x, y)) { out.push(`${where}相刑`); pairs.add(key); }
      }
      if (a === b && SELF_PUNISH.includes(a)) { out.push(`${where}自刑`); pairs.add(key); }
    }
  }
  for (const [x, y, z, el] of TRIPLE_HARMONY) {
    const hit = [x, y, z].filter((v) => branches.includes(v));
    if (hit.length === 3) out.push(`三合${el}局（${x}${y}${z}）`);
  }
  for (const [x, y, z, el] of TRIPLE_MEETING) {
    const hit = [x, y, z].filter((v) => branches.includes(v));
    if (hit.length === 3) out.push(`三会${el}局（${x}${y}${z}）`);
  }
  return out;
}

export interface DayunStep {
  ganzhi: string;
  shiShen: string;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
}

export interface BaziDeep {
  dayMaster: string;
  stemShiShen: Record<string, string>;
  branchShiShen: Record<string, string>;
  hiddenStems: Record<string, string>;
  relations: string[];
  dayun: {
    startText: string;
    startSolar: string;
    direction: string;
    steps: DayunStep[];
    current: DayunStep | null;
  } | null;
}

const PILLAR_KEYS = ['year', 'month', 'day', 'time'] as const;

export function computeBaziDeep(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  gender: string,
  currentYear = new Date().getFullYear(),
): BaziDeep {
  const lunar = (Solar as any).fromYmdHms(year, month, day, hour, minute, 0).getLunar();
  const eightChar = lunar.getEightChar();
  const dayStem = eightChar.getDayGan() as string;

  const stems = [eightChar.getYearGan(), eightChar.getMonthGan(), eightChar.getDayGan(), eightChar.getTimeGan()] as string[];
  const branches = [eightChar.getYearZhi(), eightChar.getMonthZhi(), eightChar.getDayZhi(), eightChar.getTimeZhi()] as string[];
  const branchShiShenRaw = [
    eightChar.getYearShiShenZhi(),
    eightChar.getMonthShiShenZhi(),
    eightChar.getDayShiShenZhi(),
    eightChar.getTimeShiShenZhi(),
  ] as string[][];
  const hiddenRaw = [
    eightChar.getYearHideGan(),
    eightChar.getMonthHideGan(),
    eightChar.getDayHideGan(),
    eightChar.getTimeHideGan(),
  ] as string[][];

  const stemShiShen: Record<string, string> = {};
  const branchShiShen: Record<string, string> = {};
  const hiddenStems: Record<string, string> = {};
  PILLAR_KEYS.forEach((key, i) => {
    stemShiShen[key] = i === 2 ? '日主' : shiShen(dayStem, stems[i]);
    branchShiShen[key] = (branchShiShenRaw[i] || []).join('、');
    hiddenStems[key] = (hiddenRaw[i] || []).join('');
  });

  let dayun: BaziDeep['dayun'] = null;
  try {
    const yun = eightChar.getYun(gender === '女' ? 0 : 1);
    const steps: DayunStep[] = (yun.getDaYun() || [])
      .slice(1, 9)
      .map((item: any) => ({
        ganzhi: item.getGanZhi(),
        shiShen: shiShen(dayStem, item.getGanZhi()[0]),
        startAge: item.getStartAge(),
        endAge: item.getEndAge(),
        startYear: item.getStartYear(),
        endYear: item.getEndYear(),
      }))
      .filter((item: DayunStep) => item.ganzhi);
    const current = steps.find((item) => currentYear >= item.startYear && currentYear <= item.endYear) || null;
    const yangYear = STEMS.indexOf(eightChar.getYearGan()) % 2 === 0;
    const forward = (yangYear && gender !== '女') || (!yangYear && gender === '女');
    dayun = {
      startText: `${yun.getStartYear()}年${yun.getStartMonth()}个月${yun.getStartDay()}天`,
      startSolar: yun.getStartSolar().toYmd(),
      direction: forward ? '顺排' : '逆排',
      steps,
      current,
    };
  } catch {
    dayun = null;
  }

  return {
    dayMaster: dayStem,
    stemShiShen,
    branchShiShen,
    hiddenStems,
    relations: branchRelations(branches),
    dayun,
  };
}
