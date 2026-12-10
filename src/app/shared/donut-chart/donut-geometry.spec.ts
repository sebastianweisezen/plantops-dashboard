import { DONUT_CIRCUMFERENCE, donutSegments } from './donut-geometry';

describe('donutSegments', () => {
  it('splits the circle proportionally into consecutive arcs', () => {
    const segments = donutSegments(
      [
        { status: 'operational', count: 2 },
        { status: 'needs-attention', count: 1 },
        { status: 'critical', count: 1 },
      ],
      100,
    );
    expect(segments.map((segment) => segment.length)).toEqual([50, 25, 25]);
    expect(segments.map((segment) => segment.offset)).toEqual([0, 50, 75]);
    expect(segments[1].dashArray).toBe('25 75');
    expect(segments[1].dashOffset).toBe(-50);
  });

  it('fills the whole circle with the arcs', () => {
    const segments = donutSegments([
      { status: 'operational', count: 5 },
      { status: 'needs-attention', count: 3 },
      { status: 'critical', count: 2 },
    ]);
    const total = segments.reduce((sum, segment) => sum + segment.length, 0);
    expect(total).toBeCloseTo(DONUT_CIRCUMFERENCE, 8);
  });

  it('skips statuses without assets', () => {
    const segments = donutSegments([
      { status: 'operational', count: 4 },
      { status: 'needs-attention', count: 0 },
      { status: 'critical', count: 0 },
    ]);
    expect(segments).toHaveLength(1);
    expect(segments[0].length).toBeCloseTo(DONUT_CIRCUMFERENCE, 8);
  });

  it('returns no segments when there are no assets', () => {
    expect(donutSegments([{ status: 'operational', count: 0 }])).toEqual([]);
    expect(donutSegments([])).toEqual([]);
  });
});
