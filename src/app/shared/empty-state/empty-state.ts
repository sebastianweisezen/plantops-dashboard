import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Shown instead of a list or table when there is nothing to display. */
@Component({
  selector: 'app-empty-state',
  template: `
    <div class="state">
      <p class="state__title">{{ title() }}</p>
      @if (message()) {
        <p class="state__message">{{ message() }}</p>
      }
    </div>
  `,
  styles: `
    .state {
      padding: 1.5rem 1rem;
      text-align: center;
      border: 1px dashed var(--color-border);
      border-radius: var(--radius-card);
    }
    .state__title {
      margin: 0;
      font-weight: 600;
    }
    .state__message {
      margin: 0.25rem 0 0;
      font-size: 0.875rem;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly message = input<string>();
}
