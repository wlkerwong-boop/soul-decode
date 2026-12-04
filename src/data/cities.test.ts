import { describe, expect, it } from 'vitest';
import { getBirthCoords } from './cities';

describe('出生地坐标解析', () => {
  it('精确城市命中，不标近似', () => {
    const c = getBirthCoords('恩施州', '湖北省恩施州咸丰县清平');
    expect(c.approximate).toBe(false);
    expect(c.lon).toBeCloseTo(109.49, 1);
    expect(c.lat).toBeCloseTo(30.27, 1);
  });

  it('location 里包含县级市名时按最长命中', () => {
    const c = getBirthCoords(undefined, '湖北省恩施土家族苗族自治州咸丰县清平');
    expect(c.matched).toBe('咸丰');
    expect(c.lon).toBeCloseTo(109.15, 1);
    expect(c.approximate).toBe(false);
  });

  it('只有省份时按省会近似并标记 approximate', () => {
    const c = getBirthCoords(undefined, '湖北省某个没收录的小镇');
    expect(c.approximate).toBe(true);
    expect(c.lon).toBeCloseTo(114.30, 1);
  });

  it('完全未知时兜底北京且标记近似', () => {
    const c = getBirthCoords(undefined, 'unknown place');
    expect(c.approximate).toBe(true);
    expect(c.lat).toBeCloseTo(39.9, 1);
  });

  it('湖北 37 个下拉城市不再落到北京', () => {
    const hubei = ['黄石','十堰','鄂州','荆门','孝感','荆州','黄冈','咸宁','随州','恩施州','仙桃','潜江','天门','神农架','大冶','丹江口','宜都','当阳','枝江','老河口','枣阳','宜城','钟祥','应城','安陆','汉川','石首','洪湖','松滋','麻城','武穴','赤壁','广水','利川'];
    for (const city of hubei) {
      const c = getBirthCoords(city);
      expect(c.approximate).toBe(false);
      expect(c.lon).toBeLessThan(117);
      expect(c.lon).toBeGreaterThan(108);
      expect(c.lat).toBeLessThan(33.5);
      expect(c.lat).toBeGreaterThan(29);
    }
  });
});
