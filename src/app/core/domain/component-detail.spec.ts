import {
  buildComponentDetail,
  findComponent,
  informationSourceLabel,
  lifecycleWarning,
} from './component-detail';
import { makeAsset, makeComponent } from './test-data';

const TODAY = '2026-12-08';
const target = makeComponent({ id: 'c1', name: 'Target', lifecycleStatus: 'end-of-life' });
const alt1 = makeComponent({ id: 'c2', name: 'Alt B' });
const alt2 = makeComponent({ id: 'c3', name: 'Alt A' });
const components = [target, alt1, alt2];

describe('findComponent', () => {
  it('finds by id and returns undefined for an unknown id', () => {
    expect(findComponent(components, 'c2')).toBe(alt1);
    expect(findComponent(components, 'xyz')).toBeUndefined();
    expect(findComponent([], 'c1')).toBeUndefined();
  });

  it('is case sensitive, as ids are', () => {
    expect(findComponent(components, 'C1')).toBeUndefined();
  });
});

describe('lifecycleWarning', () => {
  it('warns for End of Life and NRND only', () => {
    expect(lifecycleWarning('end-of-life')).toContain('End of Life');
    expect(lifecycleWarning('nrnd')).toContain('NRND');
    expect(lifecycleWarning('active')).toBeNull();
    expect(lifecycleWarning('discontinued')).toBeNull();
  });
});

describe('informationSourceLabel', () => {
  it('maps every source to a readable label', () => {
    expect(informationSourceLabel('manufacturer-notice')).toBe('Manufacturer notice');
    expect(informationSourceLabel('distributor-bulletin')).toBe('Distributor bulletin');
    expect(informationSourceLabel('internal-review')).toBe('Internal review');
  });
});

describe('buildComponentDetail', () => {
  it('derives affected assets from the assets, most critical first, then by name', () => {
    const assets = [
      makeAsset({ id: 'a1', name: 'Zeta', criticality: 'low', componentIds: ['c1'] }),
      makeAsset({ id: 'a2', name: 'Beta', criticality: 'high', componentIds: ['c1', 'c2'] }),
      makeAsset({ id: 'a3', name: 'Alpha', criticality: 'high', componentIds: ['c1'] }),
      makeAsset({ id: 'a4', name: 'Other', criticality: 'high', componentIds: ['c2'] }),
    ];
    const detail = buildComponentDetail(target, components, assets, [], TODAY);
    expect(detail.affectedAssets.map((asset) => asset.id)).toEqual(['a3', 'a2', 'a1']);
  });

  it('has no affected assets when the component is installed nowhere', () => {
    expect(buildComponentDetail(target, components, [], [], TODAY).affectedAssets).toEqual([]);
  });

  it('does not modify the input assets', () => {
    const assets = [
      makeAsset({ id: 'a1', criticality: 'low', componentIds: ['c1'] }),
      makeAsset({ id: 'a2', criticality: 'high', componentIds: ['c1'] }),
    ];
    buildComponentDetail(target, components, assets, [], TODAY);
    expect(assets.map((asset) => asset.id)).toEqual(['a1', 'a2']);
  });

  it('lists only the candidates of this component, best compatibility and shortest lead time first', () => {
    const detail = buildComponentDetail(
      target,
      components,
      [],
      [
        {
          componentId: 'c1',
          candidateComponentId: 'c2',
          compatibility: 'review',
          leadTimeWeeks: 2,
        },
        { componentId: 'c1', candidateComponentId: 'c3', compatibility: 'high', leadTimeWeeks: 6 },
        { componentId: 'c2', candidateComponentId: 'c3', compatibility: 'high', leadTimeWeeks: 1 },
      ],
      TODAY,
    );
    expect(detail.candidates.map((row) => row.candidate.id)).toEqual(['c3', 'c2']);
    expect(detail.candidates[0]).toMatchObject({ compatibility: 'high', leadTimeWeeks: 6 });
  });

  it('breaks ties by lead time and then by name', () => {
    const detail = buildComponentDetail(
      target,
      components,
      [],
      [
        { componentId: 'c1', candidateComponentId: 'c2', compatibility: 'high', leadTimeWeeks: 3 },
        { componentId: 'c1', candidateComponentId: 'c3', compatibility: 'high', leadTimeWeeks: 3 },
      ],
      TODAY,
    );
    expect(detail.candidates.map((row) => row.candidate.name)).toEqual(['Alt A', 'Alt B']);
  });

  it('skips a candidate that is not in the catalogue instead of failing', () => {
    const detail = buildComponentDetail(
      target,
      components,
      [],
      [{ componentId: 'c1', candidateComponentId: 'gone', compatibility: 'low', leadTimeWeeks: 1 }],
      TODAY,
    );
    expect(detail.candidates).toEqual([]);
  });

  it('reports staleness, warning and source label', () => {
    const stale = makeComponent({
      id: 'c9',
      lifecycleStatus: 'nrnd',
      lastVerifiedAt: '2026-06-01',
      informationSource: 'manufacturer-notice',
    });
    const detail = buildComponentDetail(stale, [stale], [], [], TODAY);
    expect(detail.stale).toBe(true);
    expect(detail.warning).toContain('NRND');
    expect(detail.sourceLabel).toBe('Manufacturer notice');
    const fresh = buildComponentDetail(
      makeComponent({ lastVerifiedAt: '2026-12-01' }),
      [],
      [],
      [],
      TODAY,
    );
    expect(fresh.stale).toBe(false);
    expect(fresh.warning).toBeNull();
  });
});
