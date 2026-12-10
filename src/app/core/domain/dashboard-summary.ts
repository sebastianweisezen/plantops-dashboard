import { Asset, Component, IsoDate } from '../models/plantops.models';
import {
  affectedAssets,
  AssetHealthEntry,
  assetHealthBreakdown,
  assetsMonitored,
  componentsTracked,
  facilityCount,
} from './asset-rules';
import {
  isStale,
  lifecycleAlerts,
  lifecycleBreakdown,
  LifecycleBreakdown,
  staleComponents,
} from './lifecycle-rules';

/** One row of the dashboard's lifecycle alert list. */
export interface AlertListItem {
  component: Component;
  affectedAssetCount: number;
  /** True when the lifecycle information was last verified more than 90 days before "today". */
  stale: boolean;
}

/** Every number shown on the dashboard, derived from the data; nothing here is hard-coded. */
export interface DashboardSummary {
  assetsMonitored: number;
  componentsTracked: number;
  facilityCount: number;
  alertCount: number;
  alertBreakdown: LifecycleBreakdown;
  staleCount: number;
  assetHealth: AssetHealthEntry[];
  /** Most urgent first (End of Life, NRND, Discontinued). */
  alerts: AlertListItem[];
}

export function summarizeDashboard(
  components: readonly Component[],
  assets: readonly Asset[],
  today: IsoDate,
): DashboardSummary {
  const alerts = lifecycleAlerts(components);
  return {
    assetsMonitored: assetsMonitored(assets),
    componentsTracked: componentsTracked(components),
    facilityCount: facilityCount(assets),
    alertCount: alerts.length,
    alertBreakdown: lifecycleBreakdown(components),
    staleCount: staleComponents(components, today).length,
    assetHealth: assetHealthBreakdown(assets),
    alerts: alerts.map((component) => ({
      component,
      affectedAssetCount: affectedAssets(assets, component.id).length,
      stale: isStale(component, today),
    })),
  };
}
