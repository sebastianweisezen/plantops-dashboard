import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule, TablePageEvent } from 'primeng/table';

import { APP_TODAY } from '../../core/app-today.token';
import { DataService } from '../../core/data/data.service';
import { componentsTracked } from '../../core/domain/asset-rules';
import {
  buildComponentRows,
  clampPage,
  ComponentListQuery,
  ComponentRow,
  facilityOptions,
  filterRows,
  hasActiveFilter,
  LIFECYCLE_STATUSES,
  manufacturerOptions,
  PAGE_SIZE,
  parseComponentQuery,
  toQueryParams,
} from '../../core/domain/component-list';
import { lifecycleAlerts, staleComponents } from '../../core/domain/lifecycle-rules';
import { countLabel } from '../../core/domain/text';
import { LifecycleStatus } from '../../core/models/plantops.models';
import { EmptyState } from '../../shared/empty-state/empty-state';
import { ErrorState } from '../../shared/error-state/error-state';
import { KpiCard } from '../../shared/kpi-card/kpi-card';
import { LoadingSkeleton } from '../../shared/loading-skeleton/loading-skeleton';
import { PageHeader } from '../../shared/page-header/page-header';
import { badgePresentation } from '../../shared/status-badge/badge-presentation';
import { StatusBadge } from '../../shared/status-badge/status-badge';

/**
 * Component list: search, filters, sortable columns and pagination. The filter state lives in the URL query parameters
 * (`q`, `status`, `manufacturer`, `facility`, `page`), which the router binds to the signal inputs below. The page never
 * keeps its own copy: changing a filter navigates, and the new URL flows back in through the inputs. That is why a
 * filtered link can be shared and survives a reload. Filtering itself is the pure function `filterRows`.
 */
@Component({
  selector: 'app-components-page',
  imports: [
    FormsModule,
    RouterLink,
    Button,
    InputText,
    Select,
    TableModule,
    EmptyState,
    ErrorState,
    KpiCard,
    LoadingSkeleton,
    PageHeader,
    StatusBadge,
  ],
  templateUrl: './components-page.html',
  styleUrl: './components-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentsPage {
  // Query parameters, bound by withComponentInputBinding(); `undefined` when the parameter is absent.
  readonly q = input<string>();
  readonly status = input<string>();
  readonly manufacturer = input<string>();
  readonly facility = input<string>();
  readonly page = input<string>();

  protected readonly data = inject(DataService);
  protected readonly pageSize = PAGE_SIZE;
  protected readonly countLabel = countLabel;
  private readonly today = inject(APP_TODAY);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly lifecycleOptions = LIFECYCLE_STATUSES.map((value) => ({
    value,
    label: badgePresentation({ kind: 'lifecycle', value }).label,
  }));
  protected readonly manufacturers = computed(() => manufacturerOptions(this.data.components()));
  protected readonly facilities = computed(() => facilityOptions(this.data.assets()));

  protected readonly allRows = computed(() =>
    buildComponentRows(this.data.components(), this.data.assets(), this.today),
  );
  protected readonly query = computed<ComponentListQuery>(() =>
    parseComponentQuery(
      {
        q: this.q(),
        status: this.status(),
        manufacturer: this.manufacturer(),
        facility: this.facility(),
        page: this.page(),
      },
      { manufacturers: this.manufacturers(), facilities: this.facilities() },
    ),
  );
  protected readonly rows = computed(() => filterRows(this.allRows(), this.query()));
  protected readonly filtersActive = computed(() => hasActiveFilter(this.query()));
  /** The requested page, kept inside the available pages (a stale link may point past the end). */
  protected readonly firstRow = computed(
    () => (clampPage(this.query().page, this.rows().length) - 1) * PAGE_SIZE,
  );
  protected readonly resultText = computed(
    () => `${countLabel(this.rows().length, 'component')} found`,
  );

  /** Header figures for the whole catalogue, independent of the filters. */
  protected readonly kpis = computed(() => ({
    total: componentsTracked(this.data.components()),
    alerts: lifecycleAlerts(this.data.components()).length,
    stale: staleComponents(this.data.components(), this.today).length,
  }));

  constructor() {
    this.data.load();
  }

  protected setSearch(search: string): void {
    // Typing replaces the history entry instead of adding one per keystroke.
    this.navigate({ ...this.query(), search, page: 1 }, true);
  }

  protected setLifecycle(lifecycle: LifecycleStatus | null): void {
    this.navigate({ ...this.query(), lifecycle: lifecycle ?? null, page: 1 });
  }

  protected setManufacturer(manufacturer: string | null): void {
    this.navigate({ ...this.query(), manufacturer: manufacturer ?? null, page: 1 });
  }

  protected setFacility(facility: string | null): void {
    this.navigate({ ...this.query(), facility: facility ?? null, page: 1 });
  }

  protected clearFilters(): void {
    this.navigate({ search: '', lifecycle: null, manufacturer: null, facility: null, page: 1 });
  }

  protected onPage(event: TablePageEvent): void {
    this.navigate({ ...this.query(), page: Math.floor(event.first / event.rows) + 1 });
  }

  /** A click on the row (outside the link) opens the detail page; the link in the first cell is the keyboard path. */
  protected openRow(row: ComponentRow, event: MouseEvent): void {
    if ((event.target as Element).closest('a, button')) {
      return;
    }
    void this.router.navigate(['/components', row.component.id]);
  }

  private navigate(query: ComponentListQuery, replaceUrl = false): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: toQueryParams(query),
      replaceUrl,
    });
  }
}
