import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { makeAsset, makeComponent } from '../../core/domain/test-data';
import { Asset, Component, ReplacementCandidate } from '../../core/models/plantops.models';
import { ComponentDetailPage } from './component-detail-page';

const URLS = [
  'mock-api/components.json',
  'mock-api/assets.json',
  'mock-api/replacement-candidates.json',
];

const components: Component[] = [
  makeComponent({
    id: 'CMP-1',
    name: 'Servo Drive',
    manufacturer: 'Norvik',
    partNumber: 'NV-1',
    lifecycleStatus: 'end-of-life',
    eolAnnouncedOn: '2026-06-14',
    eolDate: '2026-11-30',
    lastVerifiedAt: '2026-01-10',
    informationSource: 'manufacturer-notice',
  }),
  makeComponent({
    id: 'CMP-2',
    name: 'Servo Drive Next',
    manufacturer: 'Norvik',
    partNumber: 'NV-2',
  }),
  makeComponent({ id: 'CMP-3', name: 'Quiet Part', lifecycleStatus: 'active' }),
];
const assets: Asset[] = [
  makeAsset({
    id: 'AST-1',
    name: 'Line One',
    facility: 'North',
    criticality: 'low',
    componentIds: ['CMP-1'],
  }),
  makeAsset({
    id: 'AST-2',
    name: 'Line Two',
    facility: 'South',
    criticality: 'high',
    componentIds: ['CMP-1'],
  }),
  makeAsset({ id: 'AST-3', name: 'Line Three', componentIds: ['CMP-2'] }),
];
const candidates: ReplacementCandidate[] = [
  {
    componentId: 'CMP-1',
    candidateComponentId: 'CMP-2',
    compatibility: 'review',
    leadTimeWeeks: 3,
  },
];

describe('ComponentDetailPage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;
  let host: HTMLElement;

  async function open(url: string): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'components/:id', component: ComponentDetailPage }],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, ComponentDetailPage);
    host = harness.routeNativeElement as HTMLElement;
  }

  async function respond(c: Component[] = components): Promise<void> {
    http.expectOne(URLS[0]).flush(c);
    http.expectOne(URLS[1]).flush(assets);
    http.expectOne(URLS[2]).flush(candidates);
    await harness.fixture.whenStable();
  }

  const settle = (): Promise<void> => harness.fixture.whenStable();
  const byId = <T extends HTMLElement>(id: string): T => host.querySelector<T>(`#${id}`)!;
  const errorText = (id: string): string | undefined =>
    host.querySelector(`#${id}`)?.textContent?.trim();
  const type = async (id: string, value: string): Promise<void> => {
    const field = byId<HTMLInputElement | HTMLTextAreaElement>(id);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('blur'));
    await settle();
  };
  const submit = async (): Promise<void> => {
    host.querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle();
  };
  const noteItems = (): string[] =>
    Array.from(host.querySelectorAll('.note')).map((note) =>
      note.textContent!.replace(/\s+/g, ' ').trim(),
    );

  afterEach(() => http.verify());

  it('shows a loading status while the data is requested', async () => {
    await open('/components/CMP-1');
    expect(host.querySelector('[role="status"]')?.textContent).toContain('Loading component');
    await respond();
  });

  describe('known component', () => {
    beforeEach(async () => {
      await open('/components/CMP-1');
      await respond();
    });

    it('shows header, status as text and the key facts', () => {
      expect(host.querySelector('h1')?.textContent).toBe('Servo Drive');
      expect(host.querySelector('.head')?.textContent).toContain('End of Life');
      const facts = host.querySelector('.facts')!.textContent!;
      expect(facts).toContain('Norvik');
      expect(facts).toContain('NV-1');
      expect(facts).toContain('2026-01-10');
    });

    it('shows lifecycle details, the stale flag and the End of Life warning', () => {
      const text = host.textContent!;
      expect(text).toContain('2026-06-14');
      expect(text).toContain('2026-11-30');
      expect(text).toContain('Manufacturer notice');
      expect(text).toContain('Not verified in 90+ days');
      expect(host.querySelector('.warning')?.textContent).toContain('Action required');
    });

    it('derives the affected assets and shows the most critical first', () => {
      const facts = host.querySelector('.facts')!.textContent!.replace(/\s+/g, ' ');
      expect(facts).toContain('Affected assets 2');
      const table = host.querySelector('[aria-label="Affected assets table"] tbody')!;
      const rows = Array.from(table.querySelectorAll('tr')).map((row) => row.textContent!);
      expect(rows).toHaveLength(2);
      expect(rows[0]).toContain('Line Two');
      expect(rows[0]).toContain('High');
      expect(rows[1]).toContain('Line One');
      expect(host.textContent).toContain('2 assets currently use this component');
    });

    it('shows replacement candidates with compatibility, lead time and the engineering note', () => {
      const row = host.querySelector('[aria-label="Replacement candidates table"] tbody tr')!;
      expect(row.textContent).toContain('Servo Drive Next');
      expect(row.textContent).toContain('Review');
      expect(row.textContent).toContain('3 weeks');
      expect(row.querySelector('a')?.getAttribute('href')).toBe('/components/CMP-2');
      expect(host.textContent).toContain('Confirm electrical and mechanical compatibility');
    });

    it('labels the notes as in-memory only', () => {
      expect(host.textContent).toContain('notes are lost when you reload');
      expect(host.textContent).toContain('No notes yet');
    });
  });

  describe('component without warnings or relations', () => {
    it('shows no warning, no candidates and no affected assets', async () => {
      await open('/components/CMP-3');
      await respond();
      expect(host.querySelector('.warning')).toBeNull();
      expect(host.textContent).toContain('No replacement candidates');
      expect(host.textContent).toContain('Not installed in any asset');
      expect(host.textContent).toContain('0 assets currently use this component');
    });
  });

  describe('document title', () => {
    it('uses the component name once the data is loaded', async () => {
      await open('/components/CMP-1');
      await respond();
      expect(document.title).toBe('Servo Drive · PlantOps');
    });

    it('says "Component not found" for an unknown id', async () => {
      await open('/components/xyz');
      await respond();
      expect(document.title).toBe('Component not found · PlantOps');
    });

    it('follows a link to another component', async () => {
      await open('/components/CMP-1');
      await respond();
      await harness.navigateByUrl('/components/CMP-2', ComponentDetailPage);
      await settle();
      expect(document.title).toBe('Servo Drive Next · PlantOps');
    });
  });

  describe('unknown id', () => {
    it('shows a clear not-found state with a way back', async () => {
      await open('/components/xyz');
      await respond();
      expect(host.textContent).toContain('Component not found');
      expect(host.textContent).toContain('xyz');
      expect(host.querySelector('h1')?.textContent).toBe('Component not found');
      expect(host.querySelector('form')).toBeNull();
      expect(host.querySelector('a[href="/components"]')).not.toBeNull();
    });
  });

  describe('error state', () => {
    it('shows an error with retry and recovers', async () => {
      await open('/components/CMP-1');
      http.expectOne(URLS[0]).flush('boom', { status: 500, statusText: 'Server Error' });
      http.match(() => true);
      await settle();
      const alert = host.querySelector('[role="alert"]') as HTMLElement;
      expect(alert.textContent).toContain('could not be loaded');
      alert.querySelector('button')!.click();
      await settle();
      await respond();
      expect(host.querySelector('h1')?.textContent).toBe('Servo Drive');
    });
  });

  describe('notes form', () => {
    beforeEach(async () => {
      await open('/components/CMP-1');
      await respond();
    });

    it('shows no errors before the first interaction', () => {
      expect(host.querySelectorAll('.error')).toHaveLength(0);
      expect(byId('note-author').getAttribute('aria-invalid')).toBeNull();
    });

    it('shows both required messages on an empty submit and focuses the first invalid field', async () => {
      await submit();
      expect(errorText('note-author-error')).toBe('Author is required.');
      expect(errorText('note-text-error')).toBe('Note is required.');
      expect(document.activeElement).toBe(byId('note-author'));
      expect(noteItems()).toHaveLength(0);
    });

    it('links each message to its field and marks the field invalid', async () => {
      await submit();
      for (const [field, error] of [
        ['note-author', 'note-author-error'],
        ['note-text', 'note-text-error'],
      ]) {
        expect(byId(field).getAttribute('aria-invalid')).toBe('true');
        expect(byId(field).getAttribute('aria-describedby')).toContain(error);
        expect(byId(field).getAttribute('aria-describedby')).toContain(`${field}-hint`);
      }
    });

    it('focuses the note field when only the note is invalid', async () => {
      await type('note-author', 'Sam');
      await submit();
      expect(errorText('note-author-error')).toBeUndefined();
      expect(document.activeElement).toBe(byId('note-text'));
    });

    it.each([
      ['note-author', 'a', 'Author must be at least 2 characters.', 'note-author-error'],
      ['note-author', 'x'.repeat(41), 'Author must be at most 40 characters.', 'note-author-error'],
      ['note-text', 'ab', 'Note must be at least 3 characters.', 'note-text-error'],
      ['note-text', 'x'.repeat(301), 'Note must be at most 300 characters.', 'note-text-error'],
      ['note-author', '   ', 'Author is required.', 'note-author-error'],
      ['note-text', '    ', 'Note is required.', 'note-text-error'],
    ])('rejects %s with value of length %#', async (field, value, message, errorId) => {
      await type(field, value);
      expect(errorText(errorId)).toBe(message);
    });

    it('accepts values exactly on the limits', async () => {
      await type('note-author', 'ab');
      await type('note-text', 'x'.repeat(300));
      expect(host.querySelectorAll('.error')).toHaveLength(0);
      await type('note-author', 'x'.repeat(40));
      await type('note-text', 'abc');
      expect(host.querySelectorAll('.error')).toHaveLength(0);
    });

    it('adds a valid note: trimmed, newest first, form cleared, confirmation announced', async () => {
      await type('note-author', '  Sam  ');
      await type('note-text', '  Order spare stock.  ');
      await submit();
      expect(noteItems()).toEqual(['Sam · 2026-12-08 Order spare stock.']);
      expect(byId<HTMLInputElement>('note-author').value).toBe('');
      expect(byId<HTMLTextAreaElement>('note-text').value).toBe('');
      expect(host.querySelectorAll('.error')).toHaveLength(0);
      expect(host.querySelector('.confirmation')?.textContent).toBe('Note added.');
      expect(document.activeElement).toBe(byId('note-author'));

      await type('note-author', 'Kim');
      await type('note-text', 'Second note');
      await submit();
      expect(noteItems()).toEqual([
        'Kim · 2026-12-08 Second note',
        'Sam · 2026-12-08 Order spare stock.',
      ]);
      expect(host.textContent).not.toContain('No notes yet');
    });

    it('keeps notes per component', async () => {
      await type('note-author', 'Sam');
      await type('note-text', 'Only for CMP-1');
      await submit();
      await harness.navigateByUrl('/components/CMP-2', ComponentDetailPage);
      await settle();
      expect(noteItems()).toEqual([]);
      expect(host.textContent).toContain('No notes yet');
      await harness.navigateByUrl('/components/CMP-1', ComponentDetailPage);
      await settle();
      expect(noteItems()).toHaveLength(1);
    });
  });
});
