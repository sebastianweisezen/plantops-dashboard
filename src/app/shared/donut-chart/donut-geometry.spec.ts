import { donutSegments } from './donut-geometry';

describe('donutSegments', () => {
  it("splits the ring proportionally into consecutive arcs, starting at 12 o'clock", () => {
    const segments = donutSegments([
      { status: 'operational', count: 2 },
      { status: 'needs-attention', count: 1 },
      { status: 'critical', count: 1 },
    ]);
    expect(segments.map((segment) => segment.fraction)).toEqual([0.5, 0.25, 0.25]);
    expect(segments[0].startAngle).toBe(0);
    for (let i = 1; i < segments.length; i++) {
      expect(segments[i].startAngle).toBeCloseTo(segments[i - 1].endAngle, 12);
    }
    expect(segments[2].endAngle).toBeCloseTo(2 * Math.PI, 12);
  });

  it('draws explicit arc paths with exact start and end points', () => {
    const [half, quarter, last] = donutSegments(
      [
        { status: 'operational', count: 2 },
        { status: 'needs-attention', count: 1 },
        { status: 'critical', count: 1 },
      ],
      60,
      48,
    );
    // First arc: from 12 o'clock (60, 12) clockwise to 6 o'clock (60, 108); exactly half, so not a "large" arc.
    expect(half.path).toBe('M 60 12 A 48 48 0 0 1 60 108');
    // Second arc: 6 o'clock to 9 o'clock (12, 60).
    expect(quarter.path).toBe('M 60 108 A 48 48 0 0 1 12 60');
    // The last arc ends where the first one starts, so the ring closes without overlap.
    expect(last.path).toBe('M 12 60 A 48 48 0 0 1 60 12');
  });

  it('marks arcs longer than half a ring as large arcs', () => {
    const [big] = donutSegments([
      { status: 'operational', count: 3 },
      { status: 'critical', count: 1 },
    ]);
    expect(big.path).toMatch(/A 48 48 0 1 1 /);
  });

  it('draws a single status as a full ring made of two half circles', () => {
    const segments = donutSegments([
      { status: 'operational', count: 4 },
      { status: 'needs-attention', count: 0 },
      { status: 'critical', count: 0 },
    ]);
    expect(segments).toHaveLength(1);
    expect(segments[0].fraction).toBe(1);
    expect(segments[0].path).toBe('M 60 12 A 48 48 0 0 1 60 108 A 48 48 0 0 1 60 12');
  });

  it('skips statuses without assets', () => {
    const segments = donutSegments([
      { status: 'operational', count: 1 },
      { status: 'needs-attention', count: 0 },
      { status: 'critical', count: 1 },
    ]);
    expect(segments.map((segment) => segment.status)).toEqual(['operational', 'critical']);
  });

  it('returns no segments when there are no assets', () => {
    expect(donutSegments([{ status: 'operational', count: 0 }])).toEqual([]);
    expect(donutSegments([])).toEqual([]);
  });
});
