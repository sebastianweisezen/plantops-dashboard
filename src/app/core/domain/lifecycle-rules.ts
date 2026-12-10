import { Component, IsoDate, LifecycleStatus } from '../models/plantops.models';
import { daysBetween } from './dates';

/** Lifecycle information older than this many days counts as stale. Exactly this many days is NOT stale. */
export const STALE_AFTER_DAYS = 90;

/** The statuses that raise a lifecycle alert (everything except `active`). */
export type AlertStatus = Exclude<LifecycleStatus, 'active'>;

/** Most urgent first, as required for the dashboard alert list. */
export const ALERT_URGENCY_ORDER: readonly AlertStatus[] = ['end-of-life', 'nrnd', 'discontinued'];

export type LifecycleBreakdown = Record<AlertStatus, number>;

/** A component raises an alert when its stored status is not `active`. The status is never inferred from dates. */
export function isLifecycleAlert(component: Component): boolean {
  return component.lifecycleStatus !== 'active';
}

/** Non-active components, most urgent first (End of Life, NRND, Discontinued); ties keep their input order. */
export function lifecycleAlerts(components: readonly Component[]): Component[] {
  const rank = (component: Component): number =>
    ALERT_URGENCY_ORDER.indexOf(component.lifecycleStatus as AlertStatus);
  return components
    .filter(isLifecycleAlert)
    .map((component, index) => ({ component, index }))
    .sort((a, b) => rank(a.component) - rank(b.component) || a.index - b.index)
    .map(({ component }) => component);
}

/** Number of alerts per non-active status (always contains all three keys). */
export function lifecycleBreakdown(components: readonly Component[]): LifecycleBreakdown {
  const breakdown: LifecycleBreakdown = { 'end-of-life': 0, nrnd: 0, discontinued: 0 };
  for (const component of components) {
    if (isLifecycleAlert(component)) {
      breakdown[component.lifecycleStatus as AlertStatus] += 1;
    }
  }
  return breakdown;
}

/** Days since the lifecycle information was last verified (negative if it lies in the future). */
export function daysSinceVerified(component: Component, today: IsoDate): number {
  return daysBetween(component.lastVerifiedAt, today);
}

/** More than 90 days since `lastVerifiedAt`. Exactly 90 days is not stale. */
export function isStale(component: Component, today: IsoDate): boolean {
  return daysSinceVerified(component, today) > STALE_AFTER_DAYS;
}

export function staleComponents(components: readonly Component[], today: IsoDate): Component[] {
  return components.filter((component) => isStale(component, today));
}
