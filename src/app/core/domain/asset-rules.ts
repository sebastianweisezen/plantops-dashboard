import { Asset, AssetStatus, Component } from '../models/plantops.models';

/** Display order of the asset health donut and legend. */
export const ASSET_STATUS_ORDER: readonly AssetStatus[] = [
  'operational',
  'needs-attention',
  'critical',
];

export interface AssetHealthEntry {
  status: AssetStatus;
  count: number;
  /** Exact share of all assets in percent (0 when there are no assets); rounding is a display concern. */
  percent: number;
}

/** Assets that have the component installed. Derived from `Asset.componentIds`, never stored on the component. */
export function affectedAssets(assets: readonly Asset[], componentId: string): Asset[] {
  return assets.filter((asset) => asset.componentIds.includes(componentId));
}

/** Count and percentage per asset status, always in `ASSET_STATUS_ORDER` and including statuses with a count of 0. */
export function assetHealthBreakdown(assets: readonly Asset[]): AssetHealthEntry[] {
  return ASSET_STATUS_ORDER.map((status) => {
    const count = assets.filter((asset) => asset.status === status).length;
    return { status, count, percent: assets.length === 0 ? 0 : (count / assets.length) * 100 };
  });
}

export function componentsTracked(components: readonly Component[]): number {
  return components.length;
}

export function assetsMonitored(assets: readonly Asset[]): number {
  return assets.length;
}

/** Number of distinct facilities across all assets. */
export function facilityCount(assets: readonly Asset[]): number {
  return new Set(assets.map((asset) => asset.facility)).size;
}
