import { TestBed } from '@angular/core/testing';

import { BadgeData } from './badge-presentation';
import { StatusBadge } from './status-badge';

async function render(badge: BadgeData) {
  const fixture = TestBed.createComponent(StatusBadge);
  fixture.componentRef.setInput('badge', badge);
  await fixture.whenStable();
  return fixture;
}

describe('StatusBadge', () => {
  it('shows the status as text, so it never depends on colour alone', async () => {
    const fixture = await render({ kind: 'lifecycle', value: 'end-of-life' });
    const badge = (fixture.nativeElement as HTMLElement).querySelector('.badge');
    expect(badge?.textContent?.trim()).toBe('End of Life');
    expect(badge?.getAttribute('data-tone')).toBe('danger');
  });

  it('hides the decorative dot from assistive technology', async () => {
    const fixture = await render({ kind: 'asset', value: 'needs-attention' });
    const dot = (fixture.nativeElement as HTMLElement).querySelector('.badge__dot');
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
  });

  it('updates when the input changes', async () => {
    const fixture = await render({ kind: 'priority', value: 'low' });
    fixture.componentRef.setInput('badge', { kind: 'compatibility', value: 'review' });
    await fixture.whenStable();
    const badge = (fixture.nativeElement as HTMLElement).querySelector('.badge');
    expect(badge?.textContent?.trim()).toBe('Review');
    expect(badge?.getAttribute('data-tone')).toBe('warning');
  });
});
