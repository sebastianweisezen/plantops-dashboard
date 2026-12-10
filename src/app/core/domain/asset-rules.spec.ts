import {
  affectedAssets,
  assetHealthBreakdown,
  assetsMonitored,
  componentsTracked,
  facilityCount,
} from './asset-rules';
import { makeAsset, makeComponent } from './test-data';

describe('affectedAssets', () => {
  const assets = [
    makeAsset({ id: 'a1', componentIds: ['c1', 'c2'] }),
    makeAsset({ id: 'a2', componentIds: ['c2'] }),
    makeAsset({ id: 'a3', componentIds: [] }),
  ];

  it('returns the assets that have the component installed', () => {
    expect(affectedAssets(assets, 'c2').map((asset) => asset.id)).toEqual(['a1', 'a2']);
    expect(affectedAssets(assets, 'c1').map((asset) => asset.id)).toEqual(['a1']);
  });

  it('returns an empty list for an unused or unknown component', () => {
    expect(affectedAssets(assets, 'c99')).toEqual([]);
    expect(affectedAssets([], 'c1')).toEqual([]);
  });
});

describe('assetHealthBreakdown', () => {
  it('counts assets per status with percentages, in a fixed order', () => {
    const assets = [
      makeAsset({ status: 'critical' }),
      makeAsset({ status: 'operational' }),
      makeAsset({ status: 'operational' }),
      makeAsset({ status: 'needs-attention' }),
    ];
    expect(assetHealthBreakdown(assets)).toEqual([
      { status: 'operational', count: 2, percent: 50 },
      { status: 'needs-attention', count: 1, percent: 25 },
      { status: 'critical', count: 1, percent: 25 },
    ]);
  });

  it('includes statuses without assets with a count of 0', () => {
    const result = assetHealthBreakdown([makeAsset({ status: 'operational' })]);
    expect(result.map((entry) => entry.count)).toEqual([1, 0, 0]);
    expect(result[0].percent).toBe(100);
  });

  it('returns zeros, not NaN, when there are no assets', () => {
    expect(assetHealthBreakdown([])).toEqual([
      { status: 'operational', count: 0, percent: 0 },
      { status: 'needs-attention', count: 0, percent: 0 },
      { status: 'critical', count: 0, percent: 0 },
    ]);
  });

  it('percentages add up to 100 for a non-empty list', () => {
    const assets = [
      makeAsset({ status: 'operational' }),
      makeAsset({ status: 'critical' }),
      makeAsset({ status: 'critical' }),
    ];
    const total = assetHealthBreakdown(assets).reduce((sum, entry) => sum + entry.percent, 0);
    expect(total).toBeCloseTo(100, 10);
  });
});

describe('totals', () => {
  it('counts components and assets', () => {
    expect(componentsTracked([makeComponent(), makeComponent()])).toBe(2);
    expect(componentsTracked([])).toBe(0);
    expect(assetsMonitored([makeAsset(), makeAsset(), makeAsset()])).toBe(3);
    expect(assetsMonitored([])).toBe(0);
  });

  it('counts distinct facilities', () => {
    const assets = [
      makeAsset({ facility: 'Riverside Plant' }),
      makeAsset({ facility: 'Riverside Plant' }),
      makeAsset({ facility: 'Northgate Works' }),
    ];
    expect(facilityCount(assets)).toBe(2);
    expect(facilityCount([])).toBe(0);
  });
});
