import {
  buildComponentRows,
  clampPage,
  ComponentFilter,
  EMPTY_FILTER,
  facilityOptions,
  filterRows,
  hasActiveFilter,
  manufacturerOptions,
  PAGE_SIZE,
  parseComponentQuery,
  toQueryParams,
} from './component-list';
import { makeAsset, makeComponent } from './test-data';

const TODAY = '2026-12-08';

const components = [
  makeComponent({
    id: 'c1',
    name: 'Servo Drive SD-220',
    partNumber: 'NV-SD-220',
    manufacturer: 'Norvik Automation',
    lifecycleStatus: 'end-of-life',
    lastVerifiedAt: '2026-06-01',
  }),
  makeComponent({
    id: 'c2',
    name: 'Relay R-24',
    partNumber: 'KP-R-24',
    manufacturer: 'Kestrel Power',
    lifecycleStatus: 'nrnd',
  }),
  makeComponent({
    id: 'c3',
    name: 'Compact PLC CPU 500',
    partNumber: 'HC-CPU-500',
    manufacturer: 'Halvard Controls',
    lifecycleStatus: 'active',
  }),
  makeComponent({
    id: 'c4',
    name: 'Panel HMI 7 inch',
    partNumber: 'HC-HMI-7',
    manufacturer: 'Halvard Controls',
    lifecycleStatus: 'discontinued',
  }),
];
const assets = [
  makeAsset({ id: 'a1', facility: 'Riverside', componentIds: ['c1', 'c3'] }),
  makeAsset({ id: 'a2', facility: 'Northgate', componentIds: ['c1', 'c4'] }),
  makeAsset({ id: 'a3', facility: 'Northgate', componentIds: ['c1'] }),
];
const rows = buildComponentRows(components, assets, TODAY);
const ids = (result: typeof rows): string[] => result.map((row) => row.component.id);
const filter = (overrides: Partial<ComponentFilter>): ComponentFilter => ({
  ...EMPTY_FILTER,
  ...overrides,
});

describe('buildComponentRows', () => {
  it('derives asset count, facilities, staleness and urgency rank', () => {
    const [c1, c2, c3, c4] = rows;
    expect(c1.assetCount).toBe(3);
    expect(c1.facilities).toEqual(['Northgate', 'Riverside']);
    expect(c1.stale).toBe(true);
    expect(c2.assetCount).toBe(0);
    expect(c2.facilities).toEqual([]);
    expect(c3.stale).toBe(false);
    expect(rows.map((row) => row.lifecycleRank)).toEqual([0, 1, 3, 2]);
    expect(c4.facilities).toEqual(['Northgate']);
  });
});

describe('filterRows', () => {
  it('returns everything for an empty filter', () => {
    expect(ids(filterRows(rows, EMPTY_FILTER))).toEqual(['c1', 'c2', 'c3', 'c4']);
  });

  it.each([
    ['name', 'servo', ['c1']],
    ['part number', 'hc-', ['c3', 'c4']],
    ['manufacturer', 'kestrel', ['c2']],
    ['mixed case and surrounding spaces', '  PLC cpu ', ['c3']],
    ['no match', 'does not exist', []],
  ])('searches %s', (_label, search, expected) => {
    expect(ids(filterRows(rows, filter({ search })))).toEqual(expected);
  });

  it('does not search the description or the id', () => {
    expect(filterRows(rows, filter({ search: 'unit tests' }))).toEqual([]);
    expect(filterRows(rows, filter({ search: 'c1' }))).toEqual([]);
  });

  it('filters by lifecycle status', () => {
    expect(ids(filterRows(rows, filter({ lifecycle: 'nrnd' })))).toEqual(['c2']);
    expect(ids(filterRows(rows, filter({ lifecycle: 'active' })))).toEqual(['c3']);
  });

  it('filters by manufacturer', () => {
    expect(ids(filterRows(rows, filter({ manufacturer: 'Halvard Controls' })))).toEqual([
      'c3',
      'c4',
    ]);
  });

  it('filters by facility through the assets the component is installed in', () => {
    expect(ids(filterRows(rows, filter({ facility: 'Riverside' })))).toEqual(['c1', 'c3']);
    expect(ids(filterRows(rows, filter({ facility: 'Northgate' })))).toEqual(['c1', 'c4']);
  });

  it('excludes components that are installed nowhere when a facility is chosen', () => {
    expect(ids(filterRows(rows, filter({ facility: 'Riverside' })))).not.toContain('c2');
  });

  it('requires all active filters to match', () => {
    expect(
      ids(
        filterRows(rows, filter({ manufacturer: 'Halvard Controls', lifecycle: 'discontinued' })),
      ),
    ).toEqual(['c4']);
    expect(
      ids(filterRows(rows, filter({ search: 'servo', facility: 'Riverside', lifecycle: 'nrnd' }))),
    ).toEqual([]);
  });

  it('does not modify its input', () => {
    const before = ids(rows);
    filterRows(rows, filter({ search: 'servo' }));
    expect(ids(rows)).toEqual(before);
  });
});

describe('hasActiveFilter', () => {
  it('is false for the empty filter and for a blank search', () => {
    expect(hasActiveFilter(EMPTY_FILTER)).toBe(false);
    expect(hasActiveFilter(filter({ search: '   ' }))).toBe(false);
  });

  it('is true when any part is set', () => {
    expect(hasActiveFilter(filter({ search: 'x' }))).toBe(true);
    expect(hasActiveFilter(filter({ lifecycle: 'nrnd' }))).toBe(true);
    expect(hasActiveFilter(filter({ manufacturer: 'm' }))).toBe(true);
    expect(hasActiveFilter(filter({ facility: 'f' }))).toBe(true);
  });
});

describe('filter options', () => {
  it('lists distinct, sorted manufacturers and facilities', () => {
    expect(manufacturerOptions(components)).toEqual([
      'Halvard Controls',
      'Kestrel Power',
      'Norvik Automation',
    ]);
    expect(facilityOptions(assets)).toEqual(['Northgate', 'Riverside']);
    expect(facilityOptions([])).toEqual([]);
  });
});

describe('parseComponentQuery', () => {
  const options = { manufacturers: ['Halvard Controls'], facilities: ['Riverside'] };

  it('uses defaults for an empty query', () => {
    expect(parseComponentQuery({}, options)).toEqual({ ...EMPTY_FILTER, page: 1 });
  });

  it('reads every parameter', () => {
    expect(
      parseComponentQuery(
        {
          q: 'servo',
          status: 'end-of-life',
          manufacturer: 'Halvard Controls',
          facility: 'Riverside',
          page: '3',
        },
        options,
      ),
    ).toEqual({
      search: 'servo',
      lifecycle: 'end-of-life',
      manufacturer: 'Halvard Controls',
      facility: 'Riverside',
      page: 3,
    });
  });

  it('ignores unknown status, manufacturer and facility values', () => {
    const query = parseComponentQuery(
      { status: 'broken', manufacturer: 'Nobody Inc', facility: 'Atlantis' },
      options,
    );
    expect(query.lifecycle).toBeNull();
    expect(query.manufacturer).toBeNull();
    expect(query.facility).toBeNull();
  });

  it.each([['0'], ['-2'], ['abc'], ['1.5'], ['2x'], [''], [' 3']])(
    'falls back to page 1 for the invalid page "%s"',
    (page) => {
      expect(parseComponentQuery({ page }, options).page).toBe(1);
    },
  );

  it('accepts every lifecycle status', () => {
    for (const status of ['active', 'nrnd', 'end-of-life', 'discontinued']) {
      expect(parseComponentQuery({ status }, options).lifecycle).toBe(status);
    }
  });

  it('does not fail on null values', () => {
    expect(
      parseComponentQuery(
        { q: null, status: null, manufacturer: null, facility: null, page: null },
        options,
      ),
    ).toEqual({ ...EMPTY_FILTER, page: 1 });
  });
});

describe('toQueryParams', () => {
  it('maps defaults to null so the router removes the parameters', () => {
    expect(toQueryParams({ ...EMPTY_FILTER, page: 1 })).toEqual({
      q: null,
      status: null,
      manufacturer: null,
      facility: null,
      page: null,
    });
  });

  it('drops a blank search but keeps typed text as it is', () => {
    expect(toQueryParams({ ...EMPTY_FILTER, search: '   ', page: 1 }).q).toBeNull();
    expect(toQueryParams({ ...EMPTY_FILTER, search: 'relay r ', page: 1 }).q).toBe('relay r ');
  });

  it('writes set values and omits page 1', () => {
    expect(
      toQueryParams({
        search: 'relay',
        lifecycle: 'nrnd',
        manufacturer: 'Kestrel Power',
        facility: 'Riverside',
        page: 2,
      }),
    ).toEqual({
      q: 'relay',
      status: 'nrnd',
      manufacturer: 'Kestrel Power',
      facility: 'Riverside',
      page: '2',
    });
  });

  it('round-trips through parseComponentQuery', () => {
    const options = { manufacturers: ['Kestrel Power'], facilities: ['Riverside'] };
    const query = {
      search: 'relay',
      lifecycle: 'nrnd' as const,
      manufacturer: 'Kestrel Power',
      facility: 'Riverside',
      page: 4,
    };
    expect(parseComponentQuery(toQueryParams(query), options)).toEqual(query);
  });
});

describe('clampPage', () => {
  it('keeps valid pages', () => {
    expect(clampPage(1, 25)).toBe(1);
    expect(clampPage(3, 25)).toBe(3);
  });

  it('limits a too high page to the last page', () => {
    expect(PAGE_SIZE).toBe(10);
    expect(clampPage(99, 25)).toBe(3);
    expect(clampPage(2, 10)).toBe(1);
    expect(clampPage(2, 11)).toBe(2);
  });

  it('returns page 1 when there are no items or the page is too low', () => {
    expect(clampPage(5, 0)).toBe(1);
    expect(clampPage(0, 25)).toBe(1);
  });
});
