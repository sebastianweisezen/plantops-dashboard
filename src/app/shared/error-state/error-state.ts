import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from 'primeng/button';

/** An error message with a retry button. The parent decides what "retry" does by handling the `retry` output. */
@Component({
  selector: 'app-error-state',
  imports: [Button],
  template: `
    <div class="state" role="alert">
      <p class="state__title">{{ title() }}</p>
      <p class="state__message">{{ message() }}</p>
      <p-button
        label="Try again"
        icon="pi pi-refresh"
        severity="secondary"
        (onClick)="retry.emit()"
      />
    </div>
  `,
  styles: `
    .state {
      padding: 1.5rem 1rem;
      text-align: center;
      background: var(--color-danger-bg);
      border: 1px solid var(--color-danger-text);
      border-radius: var(--radius-card);
      color: var(--color-danger-text);
    }
    .state__title {
      margin: 0;
      font-weight: 600;
    }
    .state__message {
      margin: 0.25rem 0 1rem;
      font-size: 0.875rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorState {
  readonly title = input('Something went wrong');
  readonly message = input.required<string>();
  readonly retry = output<void>();
}
