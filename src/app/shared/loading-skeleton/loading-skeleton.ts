import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Skeleton } from 'primeng/skeleton';

/** Placeholder blocks shaped like the dashboard while data loads. Screen readers get the text label via a status region. */
@Component({
  selector: 'app-loading-skeleton',
  imports: [Skeleton],
  template: `
    <div role="status" aria-busy="true">
      <span class="visually-hidden">{{ label() }}</span>
      <div class="row" aria-hidden="true">
        @for (block of blocks; track block) {
          <p-skeleton width="100%" height="6.5rem" borderRadius="0.75rem" />
        }
      </div>
      <div class="row row--wide" aria-hidden="true">
        <p-skeleton width="100%" height="16rem" borderRadius="0.75rem" />
        <p-skeleton width="100%" height="16rem" borderRadius="0.75rem" />
      </div>
    </div>
  `,
  styles: `
    .row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .row--wide {
      grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingSkeleton {
  readonly label = input('Loading');
  protected readonly blocks = [1, 2, 3, 4];
}
