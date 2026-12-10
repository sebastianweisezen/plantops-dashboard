import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One headline figure. Extra detail (for example a breakdown) is projected as content. */
@Component({
  selector: 'app-kpi-card',
  template: `
    <article class="kpi" [attr.data-tone]="tone()">
      <div class="kpi__head">
        <p class="kpi__label">{{ label() }}</p>
        <span class="kpi__icon" aria-hidden="true"><i [class]="'pi ' + icon()"></i></span>
      </div>
      <p class="kpi__value">{{ value() }}</p>
      <div class="kpi__detail"><ng-content /></div>
    </article>
  `,
  styles: `
    .kpi {
      height: 100%;
      padding: 1rem 1.25rem;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-card);
    }
    .kpi__head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .kpi__label {
      margin: 0;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--color-text-muted);
    }
    .kpi__icon {
      display: grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      border-radius: 0.5rem;
      background: var(--color-bg);
      color: var(--color-text-muted);
    }
    .kpi__value {
      margin: 0.25rem 0 0.125rem;
      font-size: 2rem;
      font-weight: 700;
      line-height: 1.2;
    }
    [data-tone='danger'] .kpi__value {
      color: var(--color-danger-text);
    }
    .kpi__detail {
      font-size: 0.8125rem;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KpiCard {
  readonly label = input.required<string>();
  readonly value = input.required<number | string>();
  /** A PrimeIcons class such as `pi-box`. Decorative. */
  readonly icon = input.required<string>();
  readonly tone = input<'default' | 'danger'>('default');
}
