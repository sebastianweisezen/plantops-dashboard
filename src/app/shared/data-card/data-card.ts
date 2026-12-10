import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextCardId = 0;

/** A titled card. Content is projected; an element with the attribute `card-action` is placed in the header (for example a link). */
@Component({
  selector: 'app-data-card',
  template: `
    <section class="card" [attr.aria-labelledby]="titleId">
      <header class="card__head">
        <div>
          <h2 class="card__title" [id]="titleId">{{ title() }}</h2>
          @if (subtitle()) {
            <p class="card__subtitle">{{ subtitle() }}</p>
          }
        </div>
        <div class="card__action"><ng-content select="[card-action]" /></div>
      </header>
      <ng-content />
    </section>
  `,
  styles: `
    .card {
      height: 100%;
      padding: 1.25rem;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-card);
    }
    .card__head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .card__title {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
    }
    .card__subtitle {
      margin: 0.125rem 0 0;
      font-size: 0.8125rem;
      color: var(--color-text-muted);
    }
    .card__action {
      font-size: 0.8125rem;
      font-weight: 600;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataCard {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  protected readonly titleId = `data-card-title-${nextCardId++}`;
}
