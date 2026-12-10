import { badgePresentation } from './badge-presentation';

describe('badgePresentation', () => {
  it.each([
    [{ kind: 'lifecycle', value: 'active' }, 'Active', 'success'],
    [{ kind: 'lifecycle', value: 'nrnd' }, 'NRND', 'warning'],
    [{ kind: 'lifecycle', value: 'end-of-life' }, 'End of Life', 'danger'],
    [{ kind: 'lifecycle', value: 'discontinued' }, 'Discontinued', 'neutral'],
    [{ kind: 'asset', value: 'operational' }, 'Operational', 'success'],
    [{ kind: 'asset', value: 'needs-attention' }, 'Needs attention', 'warning'],
    [{ kind: 'asset', value: 'critical' }, 'Critical', 'danger'],
    [{ kind: 'priority', value: 'high' }, 'High', 'danger'],
    [{ kind: 'priority', value: 'medium' }, 'Medium', 'warning'],
    [{ kind: 'priority', value: 'low' }, 'Low', 'neutral'],
    [{ kind: 'compatibility', value: 'high' }, 'High', 'success'],
    [{ kind: 'compatibility', value: 'review' }, 'Review', 'warning'],
    [{ kind: 'compatibility', value: 'low' }, 'Low', 'neutral'],
  ] as const)('maps %j to "%s" (%s)', (badge, label, tone) => {
    expect(badgePresentation(badge)).toEqual({ label, tone });
  });

  it('colours "high" differently for priority (bad) and compatibility (good)', () => {
    expect(badgePresentation({ kind: 'priority', value: 'high' }).tone).toBe('danger');
    expect(badgePresentation({ kind: 'compatibility', value: 'high' }).tone).toBe('success');
  });
});
