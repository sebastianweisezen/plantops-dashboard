import { ChangeDetectionStrategy, Component } from '@angular/core';

// Placeholder: the real dashboard is built in Phase 2.
@Component({
  selector: 'app-dashboard-page',
  template: `
    <h1>Dashboard</h1>
    <p>Placeholder page. KPI cards, asset health and lifecycle alerts follow in Phase 2.</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {}
