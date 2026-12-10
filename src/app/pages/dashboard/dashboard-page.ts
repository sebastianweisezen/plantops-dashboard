import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { APP_TODAY } from '../../core/app-today.token';
import { DataService } from '../../core/data/data.service';
import { summarizeDashboard } from '../../core/domain/dashboard-summary';
import { ALERT_URGENCY_ORDER } from '../../core/domain/lifecycle-rules';
import { countLabel } from '../../core/domain/text';
import { DataCard } from '../../shared/data-card/data-card';
import { DonutChart } from '../../shared/donut-chart/donut-chart';
import { EmptyState } from '../../shared/empty-state/empty-state';
import { ErrorState } from '../../shared/error-state/error-state';
import { KpiCard } from '../../shared/kpi-card/kpi-card';
import { LoadingSkeleton } from '../../shared/loading-skeleton/loading-skeleton';
import { PageHeader } from '../../shared/page-header/page-header';
import { badgePresentation } from '../../shared/status-badge/badge-presentation';
import { StatusBadge } from '../../shared/status-badge/status-badge';

/**
 * Dashboard: KPI cards, asset-health donut and lifecycle alerts. Every figure comes from `DataService` through the pure
 * function `summarizeDashboard`; the template only displays values.
 */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    RouterLink,
    DataCard,
    DonutChart,
    EmptyState,
    ErrorState,
    KpiCard,
    LoadingSkeleton,
    PageHeader,
    StatusBadge,
  ],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  protected readonly data = inject(DataService);
  protected readonly today = inject(APP_TODAY);
  protected readonly countLabel = countLabel;

  protected readonly summary = computed(() =>
    summarizeDashboard(this.data.components(), this.data.assets(), this.today),
  );
  protected readonly isEmpty = computed(
    () => this.summary().assetsMonitored === 0 && this.summary().componentsTracked === 0,
  );
  /** For example "3 End of Life · 3 NRND · 2 Discontinued". */
  protected readonly alertBreakdownText = computed(() =>
    ALERT_URGENCY_ORDER.map(
      (status) =>
        `${this.summary().alertBreakdown[status]} ${badgePresentation({ kind: 'lifecycle', value: status }).label}`,
    ).join(' · '),
  );

  constructor() {
    this.data.load();
  }
}
