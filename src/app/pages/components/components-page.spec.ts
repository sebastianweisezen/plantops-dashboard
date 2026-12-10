import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { makeAsset, makeComponent } from '../../core/domain/test-data';
import { Asset, Component, LifecycleStatus } from '../../core/models/plantops.models';
import { ComponentsPage } from './components-page';

const URLS = [
  'mock-api/components.json',
  'mock-api/assets.json',
  'mock-api/replacement-candidates.json',
];
const MANUFACTURERS = ['Alpha Works', 'Beta Drives', 'Gamma Parts'];

/** 25 components: CMP-01 end-of-life, CMP-02 and CMP-03 NRND, CMP-04 discontinued, the rest active. Verified dates grow with the number. */
const components: Component[] = Array.from({ length: 25 }, (_, index) => {
  const number = index + 1;
  const id = `CMP-${String(number).padStart(2, '0')}`;
  const status: LifecycleStatus =
    number === 1 ? 'end-of-life' : number <= 3 ? 'nrnd' : number === 4 ? 'discontinued' : 'active';
  return makeComponent({
    id,
    name: `Part ${String(number).padStart(2, '0')}`,
    description: `Description ${number}`,
    manufacturer: MANUFACTURERS[index % 3],
    partNumber: `PN-${String(26 - number).padStart(2, '0')}`,
    lifecycleStatus: status,
    // The latest verification belongs to CMP-25; only CMP-01 and CMP-04 are older than 90 days before 2026-12-08.
    lastVerifiedAt:
      number === 1 || number === 4 ? '2026-01-15' : `2026-11-${String(number).padStart(2, '0')}`,
  });
});
const assets: Asset[] = [
  makeAsset({
    id: 'a1',
    facility: 'North Plant',
    componentIds: ['CMP-01', 'CMP-02', 'CMP-03', 'CMP-05'],
  }),
  makeAsset({ id: 'a2', facility: 'South Plant', componentIds: ['CMP-05', 'CMP-06'] }),
];

describe('ComponentsPage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;
  let host: HTMLElement;

  async function open(url: string): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'components', component: ComponentsPage },
            { path: 'components/:id', component: ComponentsPage },
          ],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, ComponentsPage);
    host = harness.routeNativeElement as HTMLElement;
  }

  async function respond(c: Component[] = components, a: Asset[] = assets): Promise<void> {
    http.expectOne(URLS[0]).flush(c);
    http.expectOne(URLS[1]).flush(a);
    http.expectOne(URLS[2]).flush([]);
    await harness.fixture.whenStable();
  }

  const settle = (): Promise<void> => harness.fixture.whenStable();
  const rows = (): HTMLElement[] => Array.from(host.querySelectorAll<HTMLElement>('tbody tr.row'));
  const names = (): string[] =>
    rows().map((row) => row.querySelector('.row__name')?.textContent?.trim() ?? '');
  const router = (): Router => TestBed.inject(Router);
  const query = (): Record<string, string> => ({ ...router().parseUrl(router().url).queryParams });
  const selects = (): DebugElement[] => harness.fixture.debugElement.queryAll(By.css('p-select'));
  const kpi = (label: string): string => {
    const card = Array.from(host.querySelectorAll('app-kpi-card')).find((element) =>
      element.querySelector('.kpi__label')?.textContent?.includes(label),
    );
    return card?.querySelector('.kpi__value')?.textContent ?? 'missing';
  };
  const typeSearch = async (text: string): Promise<void> => {
    const input = host.querySelector<HTMLInputElement>('#component-search')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await settle();
  };

  afterEach(() => http.verify());

  it('requests the data and shows a loading status while waiting', async () => {
    await open('/components');
    await settle();
    expect(host.querySelector('[role="status"]')?.textContent).toContain('Loading components');
    expect(host.querySelector('table')).toBeNull();
    await respond();
  });

  describe('table', () => {
    beforeEach(async () => {
      await open('/components');
      await respond();
    });

    it('shows the first page of ten rows, newest verification first, with a "Showing x to y of n" report', () => {
      expect(rows()).toHaveLength(10);
      expect(names()[0]).toBe('Part 25');
      expect(host.textContent).toContain('Showing 1 to 10 of 25 components');
    });

    it('shows the header figures for the whole catalogue', () => {
      expect(kpi('Total components')).toBe('25');
      expect(kpi('Lifecycle alerts')).toBe('4');
      expect(kpi('Not verified in 90+ days')).toBe('2');
    });

    it('marks NRND and End of Life rows and also names the status as text', async () => {
      await router().navigateByUrl('/components?status=nrnd');
      await settle();
      expect(rows()).toHaveLength(2);
      for (const row of rows()) {
        expect(row.getAttribute('data-status')).toBe('nrnd');
        expect(row.textContent).toContain('NRND');
      }
      await router().navigateByUrl('/components?status=end-of-life');
      await settle();
      expect(rows()[0].getAttribute('data-status')).toBe('end-of-life');
      expect(rows()[0].textContent).toContain('End of Life');
    });

    it('shows the number of assets per component and flags stale verification in words', async () => {
      await router().navigateByUrl('/components?q=Part 01');
      await settle();
      expect(rows()[0].querySelector('.num')?.textContent?.trim()).toBe('1');
      expect(rows()[0].textContent).toContain('Not verified in 90+ days');
      await router().navigateByUrl('/components?q=Part 25');
      await settle();
      expect(rows()[0].querySelector('.num')?.textContent?.trim()).toBe('0');
      expect(rows()[0].textContent).not.toContain('Not verified');
    });

    it('sorts by a column when its header is clicked', async () => {
      const header = Array.from(host.querySelectorAll<HTMLElement>('th')).find((th) =>
        th.textContent?.includes('Part number'),
      )!;
      header.click();
      await settle();
      // Part numbers run backwards (PN-25 belongs to Part 01), so ascending starts with Part 25.
      expect(names()[0]).toBe('Part 25');
      header.click();
      await settle();
      expect(names()[0]).toBe('Part 01');
    });

    it('opens the detail page from the name link and from a click on the row', async () => {
      const link = rows()[0].querySelector<HTMLAnchorElement>('a.row__name')!;
      expect(link.getAttribute('href')).toBe('/components/CMP-25');
      rows()[1].querySelector<HTMLElement>('.row__description')!.click();
      await settle();
      expect(router().url).toBe('/components/CMP-24');
    });
  });

  describe('URL state', () => {
    it('applies search, filters and page from the URL, and shows them in the controls', async () => {
      await open(
        '/components?q=part&status=active&manufacturer=Beta%20Drives&facility=North%20Plant',
      );
      await respond();
      const expectedNames = components
        .filter(
          (c) =>
            c.lifecycleStatus === 'active' &&
            c.manufacturer === 'Beta Drives' &&
            ['CMP-01', 'CMP-02', 'CMP-03', 'CMP-05'].includes(c.id),
        )
        .map((c) => c.name);
      expect(names()).toEqual(expectedNames);
      expect(host.querySelector<HTMLInputElement>('#component-search')!.value).toBe('part');
      const selected = selects().map((s) => s.componentInstance.modelValue());
      expect(selected).toEqual(['active', 'Beta Drives', 'North Plant']);
    });

    it('shows the requested page and keeps a page beyond the end inside the data', async () => {
      await open('/components?page=2');
      await respond();
      expect(host.textContent).toContain('Showing 11 to 20 of 25 components');
      await router().navigateByUrl('/components?page=99');
      await settle();
      expect(host.textContent).toContain('Showing 21 to 25 of 25 components');
      expect(rows()).toHaveLength(5);
    });

    it('ignores invalid parameters instead of failing', async () => {
      await open('/components?status=bogus&page=abc&manufacturer=Nobody&facility=Atlantis');
      await respond();
      expect(rows()).toHaveLength(10);
      expect(host.textContent).toContain('Showing 1 to 10 of 25 components');
      expect(host.querySelector('[role="alert"]')).toBeNull();
    });

    it('writes typed search text to the URL and filters the table', async () => {
      await open('/components');
      await respond();
      await typeSearch('beta');
      expect(query()).toEqual({ q: 'beta' });
      expect(names().every((name) => name.startsWith('Part'))).toBe(true);
      expect(host.textContent).toContain('Showing 1 to 8 of 8 components');
      expect(host.querySelector('[role="status"]')?.textContent).toContain('8 components found');
    });

    it('writes a chosen filter to the URL and resets to page 1', async () => {
      await open('/components?page=3');
      await respond();
      selects()[0].triggerEventHandler('onChange', { value: 'nrnd' });
      await settle();
      expect(query()).toEqual({ status: 'nrnd' });
      expect(rows()).toHaveLength(2);
      selects()[1].triggerEventHandler('onChange', { value: 'Beta Drives' });
      await settle();
      expect(query()).toEqual({ status: 'nrnd', manufacturer: 'Beta Drives' });
      selects()[2].triggerEventHandler('onChange', { value: 'South Plant' });
      await settle();
      expect(query()).toEqual({
        status: 'nrnd',
        manufacturer: 'Beta Drives',
        facility: 'South Plant',
      });
    });

    it('moves to another page through the paginator and keeps the filters', async () => {
      await open('/components?manufacturer=Alpha%20Works');
      await respond();
      expect(rows()).toHaveLength(9);
      await router().navigateByUrl('/components');
      await settle();
      const next = Array.from(host.querySelectorAll<HTMLElement>('.p-paginator-page')).find(
        (button) => button.textContent?.trim() === '2',
      )!;
      next.click();
      await settle();
      expect(query()).toEqual({ page: '2' });
      expect(host.textContent).toContain('Showing 11 to 20 of 25 components');
    });

    it('removes a filter from the URL when it is cleared', async () => {
      await open('/components?status=nrnd&page=1');
      await respond();
      selects()[0].triggerEventHandler('onClear', {});
      await settle();
      expect(query()).toEqual({});
      expect(rows()).toHaveLength(10);
    });
  });

  describe('empty, clear and error states', () => {
    it('shows a friendly message and a way back when nothing matches', async () => {
      await open('/components?q=nothing-like-this');
      await respond();
      expect(rows()).toHaveLength(0);
      expect(host.textContent).toContain('No components match your filters');
      const clear = Array.from(host.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Clear filters'),
      )!;
      clear.click();
      await settle();
      expect(query()).toEqual({});
      expect(rows()).toHaveLength(10);
      expect(host.textContent).not.toContain('No components match');
    });

    it('offers "Clear filters" only while a filter is active', async () => {
      await open('/components');
      await respond();
      const hasClear = (): boolean =>
        Array.from(host.querySelectorAll('button')).some((b) =>
          b.textContent?.includes('Clear filters'),
        );
      expect(hasClear()).toBe(false);
      await router().navigateByUrl('/components?facility=North%20Plant');
      await settle();
      expect(hasClear()).toBe(true);
    });

    it('filters by facility through the assets of a component', async () => {
      await open('/components?facility=South%20Plant');
      await respond();
      expect(names().sort()).toEqual(['Part 05', 'Part 06']);
    });

    it('shows an empty state when there are no components at all', async () => {
      await open('/components');
      await respond([], []);
      expect(host.textContent).toContain('No components');
      expect(host.querySelector('table')).toBeNull();
    });

    it('shows an error with retry and recovers', async () => {
      await open('/components');
      http.expectOne(URLS[0]).flush('boom', { status: 500, statusText: 'Server Error' });
      http.match(() => true);
      await settle();
      const alert = host.querySelector('[role="alert"]') as HTMLElement;
      expect(alert.textContent).toContain('could not be loaded');
      alert.querySelector('button')!.click();
      await settle();
      await respond();
      expect(host.querySelector('[role="alert"]')).toBeNull();
      expect(rows()).toHaveLength(10);
    });
  });
});
