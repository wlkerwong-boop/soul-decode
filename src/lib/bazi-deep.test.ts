import { describe, expect, it } from 'vitest';
import { computeBaziDeep, shiShen, branchRelations } from './bazi-deep';
import { calculateReportBazi, formatElementDistribution } from './report-depth';
import { calcAscendantMidheaven } from './astrology';

describe('十神', () => {
  it('以庚金日主为准的十神全表', () => {
    const expected: Record<string, string> = {
      庚: '比肩', 辛: '劫财', 壬: '食神', 癸: '伤官',
      甲: '偏财', 乙: '正财', 丙: '七杀', 丁: '正官',
      戊: '偏印', 己: '正印',
    };
    for (const [stem, name] of Object.entries(expected)) {
      expect(shiShen('庚', stem)).toBe(name);
    }
  });

  it('以癸水日主为准抽样', () => {
    expect(shiShen('癸', '癸')).toBe('比肩');
    expect(shiShen('癸', '甲')).toBe('伤官');
    expect(shiShen('癸', '戊')).toBe('正官');
    expect(shiShen('癸', '辛')).toBe('偏印');
  });
});

describe('地支关系', () => {
  it('识别六合、相冲、相害、相刑', () => {
    expect(branchRelations(['寅', '亥', '子', '午']).join('|')).toContain('六合木');
    expect(branchRelations(['寅', '亥', '子', '午']).join('|')).toContain('相冲');
    expect(branchRelations(['子', '未', '卯', '卯']).join('|')).toContain('相害');
    expect(branchRelations(['子', '未', '卯', '卯']).join('|')).toContain('相刑');
    expect(branchRelations(['辰', '辰', '申', '子']).join('|')).toContain('三合水局');
  });
});

describe('八字深化：1994-01-04 22:00 女（萧坤灵盘）', () => {
  const deep = computeBaziDeep(1994, 1, 4, 22, 0, '女', 2026);

  it('日主庚，四柱十神与手算一致', () => {
    expect(deep.dayMaster).toBe('庚');
    expect(deep.stemShiShen).toEqual({ year: '伤官', month: '偏财', day: '日主', time: '正官' });
  });

  it('藏干与四柱藏干一致', () => {
    expect(deep.hiddenStems.year).toBe('辛');
    expect(deep.hiddenStems.day).toBe('甲丙戊');
  });

  it('寅亥六合木被识别', () => {
    expect(deep.relations.join('|')).toContain('六合木');
  });

  it('阴年女命顺排，起运与大运干支可复算', () => {
    expect(deep.dayun).not.toBeNull();
    expect(deep.dayun!.direction).toBe('顺排');
    expect(deep.dayun!.startText).toBe('0年4个月0天');
    expect(deep.dayun!.steps[0].ganzhi).toBe('乙丑');
    expect(deep.dayun!.steps[0].shiShen).toBe('正财'); // 庚日见乙 = 正财
    expect(deep.dayun!.current?.ganzhi).toBeTruthy();
  });
});

describe('夜间 23 点：日主必须与四柱同源', () => {
  it('1982-10-10 23:40 四柱丁卯时，日主也是丁', () => {
    const bazi = calculateReportBazi(1982, 10, 10, 23, 40, '女');
    expect(bazi.pillars[2][0]).toBe('丁');
    expect(bazi.dayMaster.startsWith('丁')).toBe(true);
    expect(bazi.dayMaster.startsWith('丙')).toBe(false);
  });
});

describe('五行分布', () => {
  it('0 必须写出来，不能漏土', () => {
    expect(formatElementDistribution({ 木: 2, 火: 1, 金: 2, 水: 3 })).toBe('木2 火1 土0 金2 水3');
    expect(formatElementDistribution({})).toBe('（数据暂缺）');
  });
});

describe('上升 / 天顶', () => {
  it('1994-01-04 14:00 UT、恩施 29.68N/109.15E：上升处女 6.6°、天顶双子 5.0°', () => {
    const { ascendant, midheaven } = calcAscendantMidheaven(2449357.0833333335, 29.68, 109.15);
    expect(ascendant.sign).toBe('处女');
    expect(Math.abs(ascendant.degree - 6.6)).toBeLessThan(0.2);
    expect(midheaven.sign).toBe('双子');
    expect(Math.abs(midheaven.degree - 5.0)).toBeLessThan(0.2);
  });
});
