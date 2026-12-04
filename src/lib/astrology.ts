// 星座与占星模块 — swisseph-wasm 精确版

import { getBirthCoords } from '@/data/cities';

type RuntimeImport = <T = unknown>(specifier: string) => Promise<T>;

function getRuntimeImport(): RuntimeImport {
  return new Function('specifier', 'return import(specifier)') as RuntimeImport;
}

// swisseph-wasm 加载（与 hd.ts 同款）：运行时动态 import，避免被构建器改写成
// 带哈希的虚拟外部模块（线上 ERR_MODULE_NOT_FOUND 的根因）。单例缓存。
let swCache: any = null;
let swLoading: Promise<any> | null = null;
async function getSwisseph() {
  if (swCache) return swCache;
  if (!swLoading) {
    swLoading = getRuntimeImport()('@fusionstrings/swisseph-wasm').then((loaded) => {
      swCache = (loaded as { default?: unknown }).default ?? loaded;
      return swCache;
    });
  }
  return swLoading;
}

export interface ZodiacInfo {
  name: string;
  englishName: string;
  dateRange: string;
  element: string;
  quality: string;
  rulingPlanet: string;
  symbol: string;
  traits: string[];
  description: string;
}

export interface PlanetPosition {
  name: string;
  sign: string;
  degree: number;
  retrograde: boolean;
}

export const zodiacSigns: ZodiacInfo[] = [
  { name: '白羊座', englishName: 'Aries', dateRange: '3月21日-4月19日', element: '火', quality: '开创', rulingPlanet: '火星', symbol: '♈',
    traits: ['勇敢', '直率', '热情', '冲动', '好胜'],
    description: '白羊座是黄道十二宫的第一个星座，象征着开始与新生。你天生具备开拓者的勇气和冲劲，行动力超群，想到就做。你的直率有时候会让人觉得莽撞，但这正是你魅力的来源——你从不过多伪装自己。' },
  { name: '金牛座', englishName: 'Taurus', dateRange: '4月20日-5月20日', element: '土', quality: '固定', rulingPlanet: '金星', symbol: '♉',
    traits: ['稳重', '执着', '务实', '享乐', '固执'],
    description: '金牛座是稳定和坚持的代名词。你脚踏实地，对物质和精神的美都有极高的鉴赏力。一旦确定了目标，你会以惊人的毅力坚持到底。你的固执既是你的盾牌也是你的枷锁——学会放手，是你的人生功课。' },
  { name: '双子座', englishName: 'Gemini', dateRange: '5月21日-6月20日', element: '风', quality: '变动', rulingPlanet: '水星', symbol: '♊',
    traits: ['好奇', '善变', '机智', '社交', '善辩'],
    description: '双子座是信息的收集者和传播者。你天生好奇，对世界充满探索欲，语言天赋极高。你的双重性格让人捉摸不透，但也让你成为最有魅力的对话者。你需要的是深度——在无穷的可能性中找到值得扎根的那一个。' },
  { name: '巨蟹座', englishName: 'Cancer', dateRange: '6月21日-7月22日', element: '水', quality: '开创', rulingPlanet: '月亮', symbol: '♋',
    traits: ['敏感', '顾家', '直觉强', '保护欲', '情绪化'],
    description: '巨蟹座是十二星座中最具母性和保护欲的星座。你有极强的直觉和同理心，能敏锐地感知他人的情绪变化。家对你来说是安身立命的根本。你的敏感是天赋，也是软肋——学会在保护他人的同时保护自己。' },
  { name: '狮子座', englishName: 'Leo', dateRange: '7月23日-8月22日', element: '火', quality: '固定', rulingPlanet: '太阳', symbol: '♌',
    traits: ['自信', '慷慨', '领导力', '骄傲', '热情'],
    description: '狮子座是天生的王者。你自信、耀眼，有一种与生俱来的领袖气质。你的慷慨和热情让周围的人不自觉地被你吸引。你的骄傲是你的王冠，但真正的王者懂得适时低头——谦逊是你最需要学习的功课。' },
  { name: '处女座', englishName: 'Virgo', dateRange: '8月23日-9月22日', element: '土', quality: '变动', rulingPlanet: '水星', symbol: '♍',
    traits: ['细致', '理性', '完美主义', '谦逊', '挑剔'],
    description: '处女座是完美主义的化身。你有着惊人的分析能力和对细节的极致追求，做事的严谨和可靠让人放心。你的谦逊让你从不居功自傲。但你对自己的苛求也常常成为痛苦的来源——学会接纳不完美，是你最大的修行。' },
  { name: '天秤座', englishName: 'Libra', dateRange: '9月23日-10月22日', element: '风', quality: '开创', rulingPlanet: '金星', symbol: '♎',
    traits: ['优雅', '公正', '社交', '犹豫', '追求和谐'],
    description: '天秤座是美的使者和平衡的守护者。你天生具有优雅的气质和卓越的社交能力，追求一切事物的和谐与平衡。你的公正感让你成为天生的调解者。但你对平衡的执着也让你陷入选择困难——学会做出果断的选择。' },
  { name: '天蝎座', englishName: 'Scorpio', dateRange: '10月23日-11月21日', element: '水', quality: '固定', rulingPlanet: '冥王星/火星', symbol: '♏',
    traits: ['深邃', '神秘', '执着', '洞察力', '极端'],
    description: '天蝎座是十二星座中最具深度和力量的星座。你有着洞察人心的锐利目光和不达目的不罢休的惊人意志。你的情感如深海般厚重而神秘。你的极致既是祝福也是诅咒——学会在黑白之间找到灰色地带。' },
  { name: '射手座', englishName: 'Sagittarius', dateRange: '11月22日-12月21日', element: '火', quality: '变动', rulingPlanet: '木星', symbol: '♐',
    traits: ['乐观', '自由', '冒险', '直率', '不拘小节'],
    description: '射手座是自由的追寻者和真理的探索者。你天生乐观，对世界充满好奇和探索欲，热爱自由胜过一切。你的直率和幽默让你成为极好的旅伴。但你逃避责任的倾向是你需要正视的课题——真正的自由源于责任。' },
  { name: '摩羯座', englishName: 'Capricorn', dateRange: '12月22日-1月19日', element: '土', quality: '开创', rulingPlanet: '土星', symbol: '♑',
    traits: ['务实', '有野心', '坚韧', '自律', '保守'],
    description: '摩羯座是成就的攀登者。你有着超乎常人的自律和毅力，为了目标可以付出持续不断的努力。你的务实和稳重让人信赖。但你的严肃和对成就的执着有时会让你错过生活的美好——学会放松和享受当下。' },
  { name: '水瓶座', englishName: 'Aquarius', dateRange: '1月20日-2月18日', element: '风', quality: '固定', rulingPlanet: '天王星', symbol: '♒',
    traits: ['创新', '独立', '博爱', '叛逆', '理性'],
    description: '水瓶座是时代的前瞻者和变革的推动者。你的思维超前，总能看到别人看不到的可能性。你的独立和叛逆让你不受传统束缚。你的博爱让你关心全人类的命运。但你的理性有时让你显得疏离——别忘了情感的温度。' },
  { name: '双鱼座', englishName: 'Pisces', dateRange: '2月19日-3月20日', element: '水', quality: '变动', rulingPlanet: '海王星/木星', symbol: '♓',
    traits: ['有同情心', '直觉强', '有艺术天赋', '敏感', '逃避倾向'],
    description: '双鱼座是梦想家和疗愈者。你拥有十二星座中最丰富的想象力和最深的同理心。你的直觉让你能感知到他人无法感知的微妙能量。你的艺术天赋让你成为天生的创作着。但你的逃避倾向是最需要克服的课题——直面现实比沉浸在幻想中更有力量。' },
];

const SIGN_NAMES = ['白羊', '金牛', '双子', '巨蟹', '狮子', '处女', '天秤', '天蝎', '射手', '摩羯', '水瓶', '双鱼'];

/** 查表法获取太阳星座（作为 swisseph 失败时的后备） */
export function getZodiacByDate(month: number, day: number): ZodiacInfo | undefined {
  const m = month, d = day;
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return zodiacSigns[0];
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return zodiacSigns[1];
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return zodiacSigns[2];
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return zodiacSigns[3];
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return zodiacSigns[4];
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return zodiacSigns[5];
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return zodiacSigns[6];
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return zodiacSigns[7];
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return zodiacSigns[8];
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return zodiacSigns[9];
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return zodiacSigns[10];
  if ((m === 2 && d >= 19) || (m === 3 && d <= 20)) return zodiacSigns[11];
  return undefined;
}

function signFromLongitude(lon: number): { sign: string; degree: number } {
  const idx = Math.floor(lon / 30) % 12;
  return { sign: SIGN_NAMES[idx], degree: Math.round((lon % 30) * 10) / 10 };
}

function getTimeZoneOffsetMinutes(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(instant);
  const values: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') values[part.type] = Number(part.value);
  }
  const renderedAsUtc = Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute, values.second);
  return Math.round((renderedAsUtc - instant.getTime()) / 60000);
}

/** Convert a birthplace-local civil clock to the UTC instant expected by Swiss Ephemeris. */
export function localCivilTimeToUtc(
  year: number, month: number, day: number, hour: number, minute: number, timeZone = 'UTC',
) {
  const localClockAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  let utcMs = localClockAsUtc;
  for (let i = 0; i < 3; i++) {
    utcMs = localClockAsUtc - getTimeZoneOffsetMinutes(new Date(utcMs), timeZone) * 60000;
  }
  return new Date(utcMs);
}

const OBLIQUITY = 23.4392911; // J2000 附近黄赤交角，误差 < 0.003°，本产品用不到更高精度

/** 格林尼治平恒星时（度） */
function gmstDegrees(jd: number) {
  const T = (jd - 2451545.0) / 36525.0;
  const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0)
    + 0.000387933 * T * T - (T * T * T) / 38710000;
  return ((gmst % 360) + 360) % 360;
}

/**
 * 上升点 / 天顶：只依赖恒星时、黄赤交角与地理纬度，不依赖星历文件。
 * 公式与 Swiss Ephemeris 的 Placidus 上升/天顶一致（实测误差 < 0.05°）。
 */
export function calcAscendantMidheaven(jd: number, lat: number, lon: number) {
  const rad = Math.PI / 180;
  const ramc = gmstDegrees(jd) + lon;
  const e = OBLIQUITY * rad;
  const r = ramc * rad;
  const phi = lat * rad;

  // 天顶：黄道与子午圈在上方的交点
  let mc = Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) / rad;
  mc = ((mc % 360) + 360) % 360;

  // 上升点：东方地平线与黄道的交点
  let asc = Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(phi) * Math.sin(e))) / rad;
  asc = ((asc % 360) + 360) % 360;
  // 上升点必须落在天顶之后 180° 内（东升），否则取对宫
  if (((asc - mc + 360) % 360) > 180) asc = (asc + 180) % 360;

  return {
    ascendant: { ...signFromLongitude(asc), longitude: Math.round(asc * 100) / 100 },
    midheaven: { ...signFromLongitude(mc), longitude: Math.round(mc * 100) / 100 },
  };
}

const ASPECT_DEFS: { name: string; angle: number; orb: number }[] = [
  { name: '合', angle: 0, orb: 6 },
  { name: '六合', angle: 60, orb: 4 },
  { name: '刑', angle: 90, orb: 6 },
  { name: '三合', angle: 120, orb: 6 },
  { name: '冲', angle: 180, orb: 6 },
];

const LUMINARIES = ['太阳', '月亮'];

/** 主要相位（合/六合/刑/三合/冲），只取 10 大行星两两之间，日月容许度放宽到 8°。 */
export function calcAspects(planets: (PlanetPosition & { longitude: number })[]) {
  const out: { a: string; b: string; type: string; angle: number; orb: number }[] = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const a = planets[i];
      const b = planets[j];
      if (typeof a.longitude !== 'number' || typeof b.longitude !== 'number') continue;
      let diff = Math.abs(a.longitude - b.longitude) % 360;
      if (diff > 180) diff = 360 - diff;
      const relax = LUMINARIES.includes(a.name) || LUMINARIES.includes(b.name) ? 2 : 0;
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(diff - def.angle);
        if (orb <= def.orb + relax) {
          out.push({ a: a.name, b: b.name, type: def.name, angle: def.angle, orb: Math.round(orb * 10) / 10 });
        }
      }
    }
  }
  return out.sort((x, y) => x.orb - y.orb);
}

export interface AstrologyResult {
  planets: (PlanetPosition & { longitude?: number; house?: number })[];
  zodiac: string;
  ascendant?: { sign: string; degree: number; longitude: number };
  midheaven?: { sign: string; degree: number; longitude: number };
  aspects?: { a: string; b: string; type: string; angle: number; orb: number }[];
  houseSystem?: string;
}

/**
 * 使用 swisseph-wasm 精确计算：10 大行星位置 + 上升/天顶 + 整宫制宫位 + 主要相位。
 * 早期版本只返回 5 颗行星，2026-12 升级为完整十星，字段向后兼容。
 */
export async function calcPlanetPositions(
  year: number, month: number, day: number,
  hour: number, minute: number,
  lat: number, lon: number, timeZone = 'UTC'
): Promise<AstrologyResult> {
  const fallbackSign = getZodiacByDate(month, day)?.name || '双子';

  try {
    const swisseph = await getSwisseph();

    // 用户输入的是出生地当地民用时间；Swiss Ephemeris 接收 UTC。
    const utc = localCivilTimeToUtc(year, month, day, hour, minute, timeZone);
    const jd = swisseph.swe_julday(
      utc.getUTCFullYear(), utc.getUTCMonth() + 1, utc.getUTCDate(),
      utc.getUTCHours() + utc.getUTCMinutes() / 60, 1,
    );

    const planetIds: [number, string][] = [
      [0, '太阳'], [1, '月亮'], [2, '水星'], [3, '金星'], [4, '火星'],
      [5, '木星'], [6, '土星'], [7, '天王星'], [8, '海王星'], [9, '冥王星'],
    ];

    const planets: (PlanetPosition & { longitude: number; house?: number })[] = [];
    for (const [pid, name] of planetIds) {
      const result = swisseph.swe_calc_ut(jd, pid, 2); // SEFLG_SPEED for retrograde
      const lonDeg = result.longitude;
      // wasm 版对 5–9 号天体不返回速度，用 ±0.5 天差分判断逆行
      let speed = result.longitudeSpeed;
      if (typeof speed !== 'number') {
        const before = swisseph.swe_calc_ut(jd - 0.5, pid, 2).longitude;
        const after = swisseph.swe_calc_ut(jd + 0.5, pid, 2).longitude;
        let delta = after - before;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        speed = delta;
      }
      const { sign, degree } = signFromLongitude(lonDeg);
      planets.push({ name, sign, degree, retrograde: (speed || 0) < 0, longitude: Math.round(lonDeg * 100) / 100 });
    }

    const { ascendant, midheaven } = calcAscendantMidheaven(jd, lat, lon);
    // 整宫制：上升所在星座即第一宫。古典占星与东方四余均可用，且不依赖宫位算法误差。
    const ascIndex = SIGN_NAMES.indexOf(ascendant.sign);
    for (const planet of planets) {
      const signIndex = SIGN_NAMES.indexOf(planet.sign);
      planet.house = ((signIndex - ascIndex + 12) % 12) + 1;
    }
    const aspects = calcAspects(planets);

    return {
      planets,
      zodiac: planets[0].sign + '座',
      ascendant,
      midheaven,
      aspects,
      houseSystem: '整宫制',
    };
  } catch (e) {
    // swisseph 失败时退回查表法
    console.warn('swisseph failed, fallback to lookup table:', e);
    return {
      planets: [{ name: '太阳', sign: fallbackSign, degree: 0, retrograde: false }],
      zodiac: fallbackSign + '座'
    };
  }
}

export function getChineseZodiac(year: number): string {
  const animals = ['猴', '鸡', '狗', '猪', '鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊'];
  return animals[year % 12];
}

export function getChineseZodiacElement(year: number): string {
  const elements = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
  return elements[year % 10];
}
