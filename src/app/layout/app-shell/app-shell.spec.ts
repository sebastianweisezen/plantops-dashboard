import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { routes } from '../../app.routes';
import { AppShell } from './app-shell';

/** jsdom has no matchMedia: provide a controllable stand-in for the "narrow viewport" query. */
function stubMatchMedia(): { setNarrow: (narrow: boolean) => void; restore: () => void } {
  let listener: ((event: MediaQueryListEvent) => void) | undefined;
  const original = window.matchMedia;
  window.matchMedia = (() => ({
    matches: true,
    addEventListener: (_type: string, callback: (event: MediaQueryListEvent) => void) => {
      listener = callback;
    },
    removeEventListener: () => {
      listener = undefined;
    },
  })) as unknown as typeof window.matchMedia;
  return {
    setNarrow: (narrow) => listener?.({ matches: narrow } as MediaQueryListEvent),
    restore: () => {
      window.matchMedia = original;
    },
  };
}

describe('AppShell', () => {
  let fixture: ComponentFixture<AppShell>;
  let root: HTMLElement;
  let media: ReturnType<typeof stubMatchMedia>;

  const query = <T extends HTMLElement>(selector: string): T => {
    const element = root.querySelector<T>(selector);
    if (!element) {
      throw new Error(`Element not found: ${selector}`);
    }
    return element;
  };

  beforeEach(async () => {
    media = stubMatchMedia();
    await TestBed.configureTestingModule({
      imports: [AppShell],
      providers: [provideRouter(routes)],
    }).compileComponents();
    fixture = TestBed.createComponent(AppShell);
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => media.restore());

  it('offers exactly the two navigation entries Dashboard and Components', () => {
    const labels = Array.from(root.querySelectorAll('nav a')).map((a) => a.textContent?.trim());
    expect(labels).toEqual(['Dashboard', 'Components']);
  });

  it('keeps the menu closed initially and exposes its state to assistive technology', () => {
    const button = query<HTMLButtonElement>('.menu-button');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe('sidebar');
    expect(root.querySelector('#sidebar')).not.toBeNull();
    expect(root.querySelector('.backdrop')).toBeNull();
    expect(query('main').hasAttribute('inert')).toBe(false);
  });

  it('opens the menu, moves focus into it and makes the page behind it inert', async () => {
    const button = query<HTMLButtonElement>('.menu-button');
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(query('.shell').classList).toContain('shell--menu-open');
    expect(query('main').hasAttribute('inert')).toBe(true);
    expect(document.activeElement).toBe(query('nav a'));
  });

  it('closes the menu with the backdrop and makes the page operable again', async () => {
    const button = query<HTMLButtonElement>('.menu-button');
    button.click();
    await fixture.whenStable();

    query<HTMLButtonElement>('.backdrop').click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.backdrop')).toBeNull();
    expect(query('main').hasAttribute('inert')).toBe(false);
  });

  it('closes the menu with Escape and returns focus to the menu button', async () => {
    const button = query<HTMLButtonElement>('.menu-button');
    button.click();
    await fixture.whenStable();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });

  it('ignores Escape while the menu is closed', async () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(query('.menu-button').getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the menu when the viewport becomes wide', async () => {
    query<HTMLButtonElement>('.menu-button').click();
    await fixture.whenStable();

    media.setNarrow(false);
    await fixture.whenStable();
    expect(query('.menu-button').getAttribute('aria-expanded')).toBe('false');
    expect(query('main').hasAttribute('inert')).toBe(false);
  });

  it('keeps the menu open when the viewport stays narrow', async () => {
    query<HTMLButtonElement>('.menu-button').click();
    await fixture.whenStable();

    media.setNarrow(true);
    await fixture.whenStable();
    expect(query('.menu-button').getAttribute('aria-expanded')).toBe('true');
  });

  it('closes the menu after a navigation link is used', async () => {
    const button = query<HTMLButtonElement>('.menu-button');
    button.click();
    await fixture.whenStable();

    query<HTMLAnchorElement>('nav a').click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('marks the active page with aria-current', async () => {
    query<HTMLAnchorElement>('nav a').click();
    await fixture.whenStable();
    const current = root.querySelector('nav a[aria-current="page"]');
    expect(current?.textContent?.trim()).toBe('Dashboard');
  });

  it('moves focus to the main content when the skip link is used', async () => {
    query<HTMLAnchorElement>('.skip-link').click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(query('main'));
  });
});
