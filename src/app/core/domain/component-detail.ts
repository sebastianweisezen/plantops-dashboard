import {
  Asset,
  Compatibility,
  Component,
  InformationSource,
  IsoDate,
  LifecycleStatus,
  Priority,
  ReplacementCandidate,
} from '../models/plantops.models';
import { affectedAssets } from './asset-rules';
import { isStale } from './lifecycle-rules';

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
const COMPATIBILITY_RANK: Record<Compatibility, number> = { high: 0, review: 1, low: 2 };

const SOURCE_LABELS: Record<InformationSource, string> = {
  'manufacturer-notice': 'Manufacturer notice',
  'distributor-bulletin': 'Distributor bulletin',
  'internal-review': 'Internal review',
};

/** Warning texts for the statuses that need action. Active and Discontinued have none (the status itself is stored, not derived). */
const WARNINGS: Partial<Record<LifecycleStatus, string>> = {
  'end-of-life':
    'This component is marked End of Life. Review the affected assets and assess a replacement before the next maintenance cycle.',
  nrnd: 'This component is not recommended for new designs (NRND). Check availability and plan a replacement for the affected assets.',
};

export interface CandidateRow {
  candidate: Component;
  compatibility: Compatibility;
  leadTimeWeeks: number;
}

export interface ComponentDetail {
  component: Component;
  /** Assets that have this component installed, most critical first (derived from the assets, never stored). */
  affectedAssets: Asset[];
  /** Replacement candidates that exist in the catalogue, best compatibility and shortest lead time first. */
  candidates: CandidateRow[];
  stale: boolean;
  warning: string | null;
  sourceLabel: string;
}

export function findComponent(components: readonly Component[], id: string): Component | undefined {
  return components.find((component) => component.id === id);
}

export function lifecycleWarning(status: LifecycleStatus): string | null {
  return WARNINGS[status] ?? null;
}

export function informationSourceLabel(source: InformationSource): string {
  return SOURCE_LABELS[source];
}

export function buildComponentDetail(
  component: Component,
  components: readonly Component[],
  assets: readonly Asset[],
  candidates: readonly ReplacementCandidate[],
  today: IsoDate,
): ComponentDetail {
  const candidateRows = candidates
    .filter((entry) => entry.componentId === component.id)
    .flatMap((entry) => {
      const candidate = findComponent(components, entry.candidateComponentId);
      // A link to a component that is not in the catalogue cannot be shown; skip it instead of failing.
      return candidate
        ? [{ candidate, compatibility: entry.compatibility, leadTimeWeeks: entry.leadTimeWeeks }]
        : [];
    })
    .sort(
      (a, b) =>
        COMPATIBILITY_RANK[a.compatibility] - COMPATIBILITY_RANK[b.compatibility] ||
        a.leadTimeWeeks - b.leadTimeWeeks ||
        a.candidate.name.localeCompare(b.candidate.name),
    );

  return {
    component,
    affectedAssets: affectedAssets(assets, component.id).sort(
      (a, b) =>
        PRIORITY_RANK[a.criticality] - PRIORITY_RANK[b.criticality] || a.name.localeCompare(b.name),
    ),
    candidates: candidateRows,
    stale: isStale(component, today),
    warning: lifecycleWarning(component.lifecycleStatus),
    sourceLabel: informationSourceLabel(component.informationSource),
  };
}
