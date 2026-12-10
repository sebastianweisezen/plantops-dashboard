/** ISO calendar date, `YYYY-MM-DD`. Dates stay strings in the data and are parsed at the edge (see `core/domain/dates.ts`). */
export type IsoDate = string;

/** Stored per component (never derived from dates). Display: Active, NRND, End of Life, Discontinued. */
export type LifecycleStatus = 'active' | 'nrnd' | 'end-of-life' | 'discontinued';
/** Display: Operational, Needs attention, Critical. */
export type AssetStatus = 'operational' | 'needs-attention' | 'critical';
/** Asset criticality. */
export type Priority = 'low' | 'medium' | 'high';
/** A suggestion that always requires engineering review, never an automatic approval. */
export type Compatibility = 'high' | 'review' | 'low';
/** Label only, no URLs. */
export type InformationSource = 'manufacturer-notice' | 'distributor-bulletin' | 'internal-review';

/**
 * A tracked plant component (spare part). Named `Component` as in the product brief; in files that also import
 * Angular's `Component` decorator, import this one under an alias.
 */
export interface Component {
  id: string;
  name: string;
  description: string;
  manufacturer: string;
  partNumber: string;
  category: string;
  lifecycleStatus: LifecycleStatus;
  eolAnnouncedOn?: IsoDate;
  eolDate?: IsoDate;
  /** The only verification information; there is no verification history. */
  lastVerifiedAt: IsoDate;
  informationSource: InformationSource;
}

export interface Asset {
  id: string;
  name: string;
  facility: string;
  status: AssetStatus;
  criticality: Priority;
  /** Installed components. Affected assets are derived from this, never stored on the component. */
  componentIds: string[];
}

export interface ReplacementCandidate {
  componentId: string;
  candidateComponentId: string;
  compatibility: Compatibility;
  leadTimeWeeks: number;
}

/** Kept in memory only; lost on reload. */
export interface ComponentNote {
  id: string;
  componentId: string;
  author: string;
  text: string;
  createdOn: IsoDate;
}
