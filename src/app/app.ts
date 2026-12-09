import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';

interface SmokeTestRow {
  readonly name: string;
  readonly status: string;
}

// TEMPORARY (Phase 1a): PrimeNG smoke test. Replaced by the app shell in Phase 1b.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ButtonModule, TableModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  // p-table's [value] input is typed as a mutable array, so no `readonly` array here.
  protected readonly rows: SmokeTestRow[] = [
    { name: 'Demo component A', status: 'Active' },
    { name: 'Demo component B', status: 'NRND' },
  ];
}
