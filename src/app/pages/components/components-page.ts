import { ChangeDetectionStrategy, Component } from '@angular/core';

// Placeholder: the real component list is built in Phase 3.
@Component({
  selector: 'app-components-page',
  template: `
    <h1>Components</h1>
    <p>Placeholder page. The searchable component table follows in Phase 3.</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentsPage {}
