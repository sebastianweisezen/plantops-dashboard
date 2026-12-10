import { summarizeDashboard } from './dashboard-summary';
import { makeAsset, makeComponent } from './test-data';

const TODAY = '2026-12-08';

describe('summarizeDashboard', () => {
  const components = [
    makeComponent({ id: 'c1', lifecycleStatus: 'discontinued', lastVerifiedAt: '2026-01-01' }),
    makeComponent({ id: 'c2', lifecycleStatus: 'end-of-life', lastVerifiedAt: '2026-12-01' }),
    makeComponent({ id: 'c3', lifecycleStatus: 'active', lastVerifiedAt: '2026-09-09' }),
    makeComponent({ id: 'c4', lifecycleStatus: 'nrnd', lastVerifiedAt: '2026-09-08' }),
  ];
  const assets = [
    makeAsset({ id: 'a1', facility: 'North', status: 'critical', componentIds: ['c1', 'c2'] }),
    makeAsset({ id: 'a2', facility: 'South', status: 'operational', componentIds: ['c2'] }),
    makeAsset({ id: 'a3', facility: 'South', status: 'operational', componentIds: [] }),
  ];

  it('derives every figure from the data', () => {
    const summary = summarizeDashboard(components, assets, TODAY);
    expect(summary.assetsMonitored).toBe(3);
    expect(summary.componentsTracked).toBe(4);
    expect(summary.facilityCount).toBe(2);
    expect(summary.alertCount).toBe(3);
    expect(summary.alertBreakdown).toEqual({ 'end-of-life': 1, nrnd: 1, discontinued: 1 });
    // c1 (long ago) and c4 (91 days) are stale; c3 (exactly 90 days) is not.
    expect(summary.staleCount).toBe(2);
    expect(summary.assetHealth.map((entry) => entry.count)).toEqual([2, 0, 1]);
  });

  it('lists alerts most urgent first with their affected asset counts and staleness', () => {
    const { alerts } = summarizeDashboard(components, assets, TODAY);
    expect(alerts.map((item) => item.component.id)).toEqual(['c2', 'c4', 'c1']);
    expect(alerts.map((item) => item.affectedAssetCount)).toEqual([2, 0, 1]);
    expect(alerts.map((item) => item.stale)).toEqual([false, true, true]);
  });

  it('changes when the data changes (nothing is hard-coded)', () => {
    const changed = components.map((component) =>
      component.id === 'c3' ? { ...component, lifecycleStatus: 'end-of-life' as const } : component,
    );
    const summary = summarizeDashboard(changed, assets, TODAY);
    expect(summary.alertCount).toBe(4);
    expect(summary.alertBreakdown['end-of-life']).toBe(2);
  });

  it('returns zeros and empty lists for empty data', () => {
    const summary = summarizeDashboard([], [], TODAY);
    expect(summary).toMatchObject({
      assetsMonitored: 0,
      componentsTracked: 0,
      facilityCount: 0,
      alertCount: 0,
      staleCount: 0,
      alerts: [],
    });
    expect(summary.assetHealth.every((entry) => entry.count === 0 && entry.percent === 0)).toBe(
      true,
    );
  });
});
