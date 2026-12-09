import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Placeholder: the real detail page is built in Phase 4.
@Component({
  selector: 'app-component-detail-page',
  template: `
    <h1>Component detail</h1>
    <p>
      Placeholder page for component <strong>{{ id() }}</strong>. Details and notes follow in Phase
      4.
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentDetailPage {
  /** Route parameter `:id`, bound through withComponentInputBinding(). */
  readonly id = input.required<string>();
}
