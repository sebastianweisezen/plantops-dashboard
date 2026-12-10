import { countLabel } from './text';

describe('countLabel', () => {
  it('uses the singular only for exactly one', () => {
    expect(countLabel(1, 'asset')).toBe('1 asset');
    expect(countLabel(0, 'asset')).toBe('0 assets');
    expect(countLabel(2, 'asset')).toBe('2 assets');
  });

  it('supports irregular plurals', () => {
    expect(countLabel(1, 'facility', 'facilities')).toBe('1 facility');
    expect(countLabel(3, 'facility', 'facilities')).toBe('3 facilities');
  });
});
