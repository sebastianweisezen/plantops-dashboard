import { HttpClient } from '@angular/common/http';
import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';

import { Asset, Component, ReplacementCandidate } from '../models/plantops.models';

export type LoadState = 'idle' | 'loading' | 'loaded' | 'error';

/**
 * Relative on purpose: the browser resolves it against `<base href>`, so the data also loads when the app is hosted under
 * a sub-path (GitHub Pages: /plantops-dashboard/). A leading slash would break that.
 */
const MOCK_API = 'mock-api';

const LOAD_ERROR_MESSAGE =
  'The demo data could not be loaded. Check your connection and try again.';

/**
 * Loads the fictional demo data over HTTP and exposes it as read-only signals. Swapping the static JSON for a real API
 * later only changes this class. Comparable to a repository/service in C# whose properties raise change notifications.
 */
@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  private readonly componentsSignal = signal<readonly Component[]>([]);
  private readonly assetsSignal = signal<readonly Asset[]>([]);
  private readonly candidatesSignal = signal<readonly ReplacementCandidate[]>([]);
  private readonly statusSignal = signal<LoadState>('idle');

  readonly components = this.componentsSignal.asReadonly();
  readonly assets = this.assetsSignal.asReadonly();
  readonly replacementCandidates = this.candidatesSignal.asReadonly();
  readonly status = this.statusSignal.asReadonly();

  readonly loading = computed(() => this.statusSignal() === 'loading');
  readonly loaded = computed(() => this.statusSignal() === 'loaded');
  /** A user-facing message while the status is `error`, otherwise `null`. */
  readonly error = computed(() => (this.statusSignal() === 'error' ? LOAD_ERROR_MESSAGE : null));

  /** Starts loading once. Does nothing while a request is running or after the data has been loaded. */
  load(): void {
    if (this.statusSignal() === 'idle' || this.statusSignal() === 'error') {
      this.fetchAll();
    }
  }

  /** Tries again after a failure. Ignored while a request is already running. */
  retry(): void {
    if (this.statusSignal() !== 'loading') {
      this.fetchAll();
    }
  }

  private fetchAll(): void {
    this.statusSignal.set('loading');
    forkJoin({
      components: this.http.get<Component[]>(`${MOCK_API}/components.json`),
      assets: this.http.get<Asset[]>(`${MOCK_API}/assets.json`),
      candidates: this.http.get<ReplacementCandidate[]>(`${MOCK_API}/replacement-candidates.json`),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ components, assets, candidates }) => {
          if (![components, assets, candidates].every(Array.isArray)) {
            // A server can answer 200 with a different JSON shape (for example an error page converted to JSON).
            this.statusSignal.set('error');
            return;
          }
          this.componentsSignal.set(components);
          this.assetsSignal.set(assets);
          this.candidatesSignal.set(candidates);
          this.statusSignal.set('loaded');
        },
        error: () => this.statusSignal.set('error'),
      });
  }
}
