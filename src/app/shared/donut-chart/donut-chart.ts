import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { AssetHealthEntry } from '../../core/domain/asset-rules';
import { badgePresentation } from '../status-badge/badge-presentation';
import { DONUT_RADIUS, donutSegments } from './donut-geometry';

/**
 * Asset-health donut drawn as plain SVG (no chart library). The legend next to it is the text alternative: every
 * status is named with its count and share, so the colours are never the only carrier of information.
 */
@Component({
  selector: 'app-donut-chart',
  templateUrl: './donut-chart.html',
  styleUrl: './donut-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DonutChart {
  readonly entries = input.required<readonly AssetHealthEntry[]>();

  protected readonly radius = DONUT_RADIUS;
  protected readonly total = computed(() =>
    this.entries().reduce((sum, entry) => sum + entry.count, 0),
  );
  protected readonly segments = computed(() => donutSegments(this.entries()));
  protected readonly rows = computed(() =>
    this.entries().map((entry) => ({
      status: entry.status,
      label: badgePresentation({ kind: 'asset', value: entry.status }).label,
      count: entry.count,
      percentText: `${entry.percent.toFixed(1)}%`,
    })),
  );
  protected readonly chartLabel = computed(
    () =>
      `Asset health chart, ${this.total()} assets in total. The values are listed next to the chart.`,
  );
}
