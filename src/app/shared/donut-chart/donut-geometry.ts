import { AssetStatus } from '../../core/models/plantops.models';

/** Centre and radius in the 120 x 120 viewBox of the chart. */
export const DONUT_CENTER = 60;
export const DONUT_RADIUS = 48;

export interface DonutSegment {
  status: AssetStatus;
  /** Share of the whole ring, 0 to 1. */
  fraction: number;
  /** Angle where the arc starts, in radians clockwise from 12 o'clock. */
  startAngle: number;
  /** Angle where the arc ends, in radians clockwise from 12 o'clock. */
  endAngle: number;
  /** SVG path data of the arc, to be drawn with a stroke and no fill. */
  path: string;
}

function pointAt(angle: number, center: number, radius: number): string {
  // 0 is 12 o'clock and angles grow clockwise; SVG's y axis points down.
  const x = center + radius * Math.sin(angle);
  const y = center - radius * Math.cos(angle);
  return `${round(x)} ${round(y)}`;
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function arcPath(startAngle: number, endAngle: number, center: number, radius: number): string {
  const start = pointAt(startAngle, center, radius);
  if (endAngle - startAngle >= 2 * Math.PI - 1e-9) {
    // A single arc cannot start and end on the same point, so a full ring is drawn as two half circles.
    const opposite = pointAt(startAngle + Math.PI, center, radius);
    return `M ${start} A ${radius} ${radius} 0 0 1 ${opposite} A ${radius} ${radius} 0 0 1 ${start}`;
  }
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${start} A ${radius} ${radius} 0 ${largeArc} 1 ${pointAt(endAngle, center, radius)}`;
}

/**
 * Turns counts into consecutive arcs of one ring, starting at 12 o'clock and running clockwise. Every arc is an explicit
 * SVG path (start point, circular arc, end point), so the drawing does not depend on how a browser handles dash patterns
 * on closed shapes. Entries without a count get no arc; with no counts at all there are no segments.
 */
export function donutSegments(
  entries: readonly { status: AssetStatus; count: number }[],
  center: number = DONUT_CENTER,
  radius: number = DONUT_RADIUS,
): DonutSegment[] {
  const total = entries.reduce((sum, entry) => sum + entry.count, 0);
  if (total === 0) {
    return [];
  }
  const segments: DonutSegment[] = [];
  let startAngle = 0;
  for (const entry of entries) {
    if (entry.count === 0) {
      continue;
    }
    const fraction = entry.count / total;
    const endAngle = startAngle + fraction * 2 * Math.PI;
    segments.push({
      status: entry.status,
      fraction,
      startAngle,
      endAngle,
      path: arcPath(startAngle, endAngle, center, radius),
    });
    startAngle = endAngle;
  }
  return segments;
}
