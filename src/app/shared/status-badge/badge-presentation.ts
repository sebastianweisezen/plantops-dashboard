import {
  AssetStatus,
  Compatibility,
  LifecycleStatus,
  Priority,
} from '../../core/models/plantops.models';

export type Tone = 'success' | 'warning' | 'danger' | 'neutral';

/**
 * A badge is described by what it shows (kind) and its value. The union keeps the pairs valid at compile time: an asset
 * status cannot be shown as a lifecycle badge. "high" means different things for priority and compatibility, hence `kind`.
 */
export type BadgeData =
  | { kind: 'lifecycle'; value: LifecycleStatus }
  | { kind: 'asset'; value: AssetStatus }
  | { kind: 'priority'; value: Priority }
  | { kind: 'compatibility'; value: Compatibility };

export interface BadgePresentation {
  /** Always shown as text, so status never depends on colour alone. */
  label: string;
  tone: Tone;
}

const LIFECYCLE: Record<LifecycleStatus, BadgePresentation> = {
  active: { label: 'Active', tone: 'success' },
  nrnd: { label: 'NRND', tone: 'warning' },
  'end-of-life': { label: 'End of Life', tone: 'danger' },
  discontinued: { label: 'Discontinued', tone: 'neutral' },
};

const ASSET: Record<AssetStatus, BadgePresentation> = {
  operational: { label: 'Operational', tone: 'success' },
  'needs-attention': { label: 'Needs attention', tone: 'warning' },
  critical: { label: 'Critical', tone: 'danger' },
};

const PRIORITY: Record<Priority, BadgePresentation> = {
  high: { label: 'High', tone: 'danger' },
  medium: { label: 'Medium', tone: 'warning' },
  low: { label: 'Low', tone: 'neutral' },
};

const COMPATIBILITY: Record<Compatibility, BadgePresentation> = {
  high: { label: 'High', tone: 'success' },
  review: { label: 'Review', tone: 'warning' },
  low: { label: 'Low', tone: 'neutral' },
};

export function badgePresentation(badge: BadgeData): BadgePresentation {
  switch (badge.kind) {
    case 'lifecycle':
      return LIFECYCLE[badge.value];
    case 'asset':
      return ASSET[badge.value];
    case 'priority':
      return PRIORITY[badge.value];
    case 'compatibility':
      return COMPATIBILITY[badge.value];
  }
}
