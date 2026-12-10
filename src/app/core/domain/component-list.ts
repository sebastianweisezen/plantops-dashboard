import { Asset, Component, IsoDate, LifecycleStatus } from '../models/plantops.models';
import { affectedAssets } from './asset-rules';
import { ALERT_URGENCY_ORDER, isStale } from './lifecycle-rules';

export const PAGE_SIZE = 10;

export const LIFECYCLE_STATUSES: readonly LifecycleStatus[] = [
  'active',
  'nrnd',
  'end-of-life',
  'discontinued',
];

/** One table row: the component plus values derived from the assets and the date, so the table needs no logic. */
export interface ComponentRow {
  component: Component;
  /** Number of assets that have this component installed (derived, not stored). */
  assetCount: number;
  /** Distinct facilities of those assets, sorted. Components have no facility of their own. */
  facilities: readonly string[];
  stale: boolean;
  /** For sorting by urgency: End of Life 0, NRND 1, Discontinued 2, Active 3. */
  lifecycleRank: number;
}

export function buildComponentRows(
  components: readonly Component[],
  assets: readonly Asset[],
  today: IsoDate,
): ComponentRow[] {
  return components.map((component) => {
    const installedIn = affectedAssets(assets, component.id);
    const urgency = ALERT_URGENCY_ORDER.indexOf(
      component.lifecycleStatus as (typeof ALERT_URGENCY_ORDER)[number],
    );
    return {
      component,
      assetCount: installedIn.length,
      facilities: [...new Set(installedIn.map((asset) => asset.facility))].sort(),
      stale: isStale(component, today),
      lifecycleRank: urgency === -1 ? ALERT_URGENCY_ORDER.length : urgency,
    };
  });
}

/** The user's filter choices. `null` means "all". */
export interface ComponentFilter {
  search: string;
  lifecycle: LifecycleStatus | null;
  manufacturer: string | null;
  /** A component matches when at least one asset it is installed in belongs to this facility. */
  facility: string | null;
}

export const EMPTY_FILTER: ComponentFilter = {
  search: '',
  lifecycle: null,
  manufacturer: null,
  facility: null,
};

export function hasActiveFilter(filter: ComponentFilter): boolean {
  return (
    filter.search.trim() !== '' ||
    filter.lifecycle !== null ||
    filter.manufacturer !== null ||
    filter.facility !== null
  );
}

/** Search matches name, part number and manufacturer, ignoring case and surrounding spaces. All active filters must match. */
export function filterRows(rows: readonly ComponentRow[], filter: ComponentFilter): ComponentRow[] {
  const needle = filter.search.trim().toLowerCase();
  return rows.filter(({ component, facilities }) => {
    if (
      needle !== '' &&
      ![component.name, component.partNumber, component.manufacturer].some((text) =>
        text.toLowerCase().includes(needle),
      )
    ) {
      return false;
    }
    return (
      (filter.lifecycle === null || component.lifecycleStatus === filter.lifecycle) &&
      (filter.manufacturer === null || component.manufacturer === filter.manufacturer) &&
      (filter.facility === null || facilities.includes(filter.facility))
    );
  });
}

/** Distinct, sorted values for the filter drop-downs. */
export function manufacturerOptions(components: readonly Component[]): string[] {
  return [...new Set(components.map((component) => component.manufacturer))].sort();
}

export function facilityOptions(assets: readonly Asset[]): string[] {
  return [...new Set(assets.map((asset) => asset.facility))].sort();
}

// --- URL state -------------------------------------------------------------------------------------------------------

export interface ComponentListQuery extends ComponentFilter {
  /** 1-based page number. */
  page: number;
}

/** Query parameters as the router delivers them: strings, possibly missing. */
export interface RawListQuery {
  q?: string | null;
  status?: string | null;
  manufacturer?: string | null;
  facility?: string | null;
  page?: string | null;
}

/**
 * Reads the filter state from query parameters. Anything unusable (unknown status, a manufacturer or facility that does not
 * exist, a page that is not a positive whole number) falls back to the default instead of failing, because the URL can
 * be edited or outdated.
 */
export function parseComponentQuery(
  raw: RawListQuery,
  options: { manufacturers: readonly string[]; facilities: readonly string[] },
): ComponentListQuery {
  const status = (LIFECYCLE_STATUSES as readonly string[]).includes(raw.status ?? '')
    ? (raw.status as LifecycleStatus)
    : null;
  const page = /^[1-9]\d*$/.test(raw.page ?? '') ? Number(raw.page) : 1;
  return {
    search: raw.q ?? '',
    lifecycle: status,
    manufacturer:
      raw.manufacturer && options.manufacturers.includes(raw.manufacturer)
        ? raw.manufacturer
        : null,
    facility: raw.facility && options.facilities.includes(raw.facility) ? raw.facility : null,
    page,
  };
}

/**
 * The inverse of `parseComponentQuery`. Defaults are `null`, which the router uses to remove a parameter from the URL.
 */
export function toQueryParams(
  query: ComponentListQuery,
): Record<keyof RawListQuery, string | null> {
  return {
    // The text is kept as typed (a space inside "relay r" must survive while the user types); a blank search is dropped.
    q: query.search.trim() === '' ? null : query.search,
    status: query.lifecycle,
    manufacturer: query.manufacturer,
    facility: query.facility,
    page: query.page > 1 ? String(query.page) : null,
  };
}

/** Keeps a page number from a stale link inside the available pages. */
export function clampPage(page: number, itemCount: number, pageSize: number = PAGE_SIZE): number {
  const lastPage = Math.max(1, Math.ceil(itemCount / pageSize));
  return Math.min(Math.max(1, page), lastPage);
}
