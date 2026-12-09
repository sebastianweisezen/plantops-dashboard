import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { routes } from '../../app.routes';
import { AppShell } from './app-shell';

describe('AppShell', () => {
  let fixture: ComponentFixture<AppShell>;
  let root: HTMLElement;

  const query = <T extends HTMLElement>(selector: string): T => {
    const element = root.querySelector<T>(selector);
    if (!element) {
      throw new Error(`Element not found: ${selector}`);
    }
    return element;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppShell],
      providers: [provideRouter(routes)],
    }).compileComponents();
    fixture = TestBed.createComponent(AppShell);
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('offers exactly the two navigation entries Dashboard and Components', () => {
    const labels = Array.from(root.querySelectorAll('nav a')).map((a) => a.textContent?.trim());
    expect(labels).toEqual(['Dashboard', 'Components']);
  });

  it('keeps the menu closed initially and exposes its state to assistive technology', () => {
    const button = query<HTMLButtonElement>('.menu-button');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe('sidebar');
    expect(root.querySelector('.backdrop')).toBeNull();
  });

  it('opens the menu with the button and closes it with the backdrop', async () => {
    const button = query<HTMLButtonElement>('.menu-button');
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(query('.shell').classList).toContain('shell--menu-open');

    query<HTMLButtonElement>('.backdrop').click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.backdrop')).toBeNull();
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
