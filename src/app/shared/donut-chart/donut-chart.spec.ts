import { TestBed } from '@angular/core/testing';

import { AssetHealthEntry } from '../../core/domain/asset-rules';
import { DonutChart } from './donut-chart';

async function render(entries: AssetHealthEntry[]) {
  const fixture = TestBed.createComponent(DonutChart);
  fixture.componentRef.setInput('entries', entries);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('DonutChart', () => {
  const entries: AssetHealthEntry[] = [
    { status: 'operational', count: 5, percent: 50 },
    { status: 'needs-attention', count: 3, percent: 30 },
    { status: 'critical', count: 2, percent: 20 },
  ];

  it('draws one arc per status that has assets', async () => {
    const element = await render(entries);
    expect(element.querySelectorAll('.donut__segment')).toHaveLength(3);
    const withoutCritical = await render([
      entries[0],
      entries[1],
      { status: 'critical', count: 0, percent: 0 },
    ]);
    expect(withoutCritical.querySelectorAll('.donut__segment')).toHaveLength(2);
  });

  it('shows the total in the middle and has a text alternative for the chart', async () => {
    const element = await render(entries);
    expect(element.querySelector('.donut__total')?.textContent).toBe('10');
    const svg = element.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toContain('10 assets');
  });

  it('lists every status with its label, count and share as text', async () => {
    const element = await render(entries);
    const rows = Array.from(element.querySelectorAll('.legend__row')).map((row) =>
      row.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(rows).toEqual([
      'Operational 5 (50.0%)',
      'Needs attention 3 (30.0%)',
      'Critical 2 (20.0%)',
    ]);
  });

  it('shows an empty ring and zero counts without assets', async () => {
    const element = await render([
      { status: 'operational', count: 0, percent: 0 },
      { status: 'needs-attention', count: 0, percent: 0 },
      { status: 'critical', count: 0, percent: 0 },
    ]);
    expect(element.querySelectorAll('.donut__segment')).toHaveLength(0);
    expect(element.querySelector('.donut__total')?.textContent).toBe('0');
    expect(element.querySelectorAll('.legend__row')).toHaveLength(3);
  });
});
