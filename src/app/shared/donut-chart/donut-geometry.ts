import { AssetStatus } from '../../core/models/plantops.models';

export const DONUT_RADIUS = 48;
export const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export interface DonutSegment {
  status: AssetStatus;
  /** Arc length along the circle. */
  length: number;
  /** Distance from the start of the circle to the start of this arc. */
  offset: number;
  /** SVG `stroke-dasharray`: draw `length`, then leave a gap for the rest of the circle. */
  dashArray: string;
  /** SVG `stroke-dashoffset`: negative to shift the arc forwards along the circle. */
  dashOffset: number;
}

/**
 * Turns counts into consecutive arcs of one circle (the usual SVG donut technique: one stroked circle per segment, each
 * with a dash pattern). Entries without a count get no arc; with no counts at all there are no segments.
 */
export function donutSegments(
  entries: readonly { status: AssetStatus; count: number }[],
  circumference: number = DONUT_CIRCUMFERENCE,
): DonutSegment[] {
  const total = entries.reduce((sum, entry) => sum + entry.count, 0);
  if (total === 0) {
    return [];
  }
  const segments: DonutSegment[] = [];
  let offset = 0;
  for (const entry of entries) {
    if (entry.count === 0) {
      continue;
    }
    const length = (entry.count / total) * circumference;
    segments.push({
      status: entry.status,
      length,
      offset,
      dashArray: `${length} ${circumference - length}`,
      dashOffset: -offset,
    });
    offset += length;
  }
  return segments;
}
