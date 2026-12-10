import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { BadgeData, badgePresentation } from './badge-presentation';

/** Status pill. The label is always text (never colour alone); the dot and colour only reinforce it. */
@Component({
  selector: 'app-status-badge',
  template: `<span class="badge" [attr.data-tone]="presentation().tone"
    ><span class="badge__dot" aria-hidden="true"></span>{{ presentation().label }}</span
  >`,
  styles: `
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.125rem 0.5rem;
      border-radius: 0.375rem;
      font-size: 0.75rem;
      font-weight: 600;
      line-height: 1.5;
      white-space: nowrap;
    }
    .badge__dot {
      width: 0.4375rem;
      height: 0.4375rem;
      border-radius: 50%;
      background: currentColor;
    }
    [data-tone='success'] {
      color: var(--color-success-text);
      background: var(--color-success-bg);
    }
    [data-tone='warning'] {
      color: var(--color-warning-text);
      background: var(--color-warning-bg);
    }
    [data-tone='danger'] {
      color: var(--color-danger-text);
      background: var(--color-danger-bg);
    }
    [data-tone='neutral'] {
      color: var(--color-neutral-text);
      background: var(--color-neutral-bg);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadge {
  readonly badge = input.required<BadgeData>();
  protected readonly presentation = computed(() => badgePresentation(this.badge()));
}
