import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { DataCard } from './data-card/data-card';
import { EmptyState } from './empty-state/empty-state';
import { ErrorState } from './error-state/error-state';
import { KpiCard } from './kpi-card/kpi-card';
import { LoadingSkeleton } from './loading-skeleton/loading-skeleton';

@Component({
  selector: 'app-test-host',
  imports: [KpiCard, DataCard, ErrorState],
  template: `
    <app-kpi-card label="Alerts" [value]="7" icon="pi-flag" tone="danger">3 EOL</app-kpi-card>
    <app-data-card title="Card title" subtitle="Card subtitle">
      <a card-action href="#more">More</a>
      <p class="body">Body text</p>
    </app-data-card>
    <app-error-state message="Boom" (retry)="retries = retries + 1" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestHost {
  retries = 0;
}

describe('shared building blocks', () => {
  async function renderHost() {
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    return fixture;
  }

  it('KpiCard shows label, value and projected detail, with a decorative icon', async () => {
    const element = (await renderHost()).nativeElement as HTMLElement;
    const card = element.querySelector('app-kpi-card') as HTMLElement;
    expect(card.querySelector('.kpi__label')?.textContent).toBe('Alerts');
    expect(card.querySelector('.kpi__value')?.textContent).toBe('7');
    expect(card.querySelector('.kpi__detail')?.textContent?.trim()).toBe('3 EOL');
    expect(card.querySelector('.kpi__icon')?.getAttribute('aria-hidden')).toBe('true');
    expect(card.querySelector('.kpi')?.getAttribute('data-tone')).toBe('danger');
  });

  it('DataCard labels its section with the title and projects action and body', async () => {
    const element = (await renderHost()).nativeElement as HTMLElement;
    const section = element.querySelector('app-data-card section') as HTMLElement;
    const heading = section.querySelector('h2') as HTMLElement;
    expect(heading.textContent).toBe('Card title');
    expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(section.querySelector('.card__subtitle')?.textContent).toBe('Card subtitle');
    expect(section.querySelector('.card__action a')?.textContent).toBe('More');
    expect(section.querySelector('.body')?.textContent).toBe('Body text');
  });

  it('ErrorState announces the message and emits retry when the button is clicked', async () => {
    const fixture = await renderHost();
    const element = fixture.nativeElement as HTMLElement;
    const alert = element.querySelector('[role="alert"]') as HTMLElement;
    expect(alert.textContent).toContain('Something went wrong');
    expect(alert.textContent).toContain('Boom');
    (alert.querySelector('button') as HTMLButtonElement).click();
    expect(fixture.componentInstance.retries).toBe(1);
  });

  it('EmptyState shows title and optional message', async () => {
    const fixture = TestBed.createComponent(EmptyState);
    fixture.componentRef.setInput('title', 'Nothing here');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.state__title')?.textContent).toBe('Nothing here');
    expect(element.querySelector('.state__message')).toBeNull();
    fixture.componentRef.setInput('message', 'Try again later');
    await fixture.whenStable();
    expect(element.querySelector('.state__message')?.textContent).toBe('Try again later');
  });

  it('LoadingSkeleton exposes a status region with a readable label and hides the shapes', async () => {
    const fixture = TestBed.createComponent(LoadingSkeleton);
    fixture.componentRef.setInput('label', 'Loading things');
    await fixture.whenStable();
    const region = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="status"]',
    ) as HTMLElement;
    expect(region.querySelector('.visually-hidden')?.textContent).toBe('Loading things');
    expect(region.getAttribute('aria-busy')).toBe('true');
    expect(region.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0);
  });
});
