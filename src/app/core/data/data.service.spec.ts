import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { makeAsset, makeComponent } from '../domain/test-data';
import { ReplacementCandidate } from '../models/plantops.models';
import { DataService } from './data.service';

const URLS = {
  components: 'mock-api/components.json',
  assets: 'mock-api/assets.json',
  candidates: 'mock-api/replacement-candidates.json',
};

describe('DataService', () => {
  let service: DataService;
  let http: HttpTestingController;

  const candidate: ReplacementCandidate = {
    componentId: 'CMP-TEST',
    candidateComponentId: 'CMP-OTHER',
    compatibility: 'review',
    leadTimeWeeks: 8,
  };

  /** Answers all three pending requests successfully. */
  function flushAll(): void {
    http.expectOne(URLS.components).flush([makeComponent()]);
    http.expectOne(URLS.assets).flush([makeAsset()]);
    http.expectOne(URLS.candidates).flush([candidate]);
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DataService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('is idle and empty before load() is called, without sending requests', () => {
    expect(service.status()).toBe('idle');
    expect(service.components()).toEqual([]);
    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
    http.expectNone(() => true);
  });

  it('requests the three JSON files with relative URLs (so a sub-path base href works)', () => {
    service.load();
    const urls = ['components', 'assets', 'candidates'].map(
      (key) => http.expectOne(URLS[key as keyof typeof URLS]).request.urlWithParams,
    );
    expect(urls.every((url) => !url.startsWith('/') && !url.startsWith('http'))).toBe(true);
    http.match(() => true).forEach((request) => request.flush([]));
  });

  it('is loading while requests are running', () => {
    service.load();
    expect(service.status()).toBe('loading');
    expect(service.loading()).toBe(true);
    flushAll();
  });

  it('publishes the data and becomes loaded when all requests succeed', () => {
    service.load();
    flushAll();
    expect(service.status()).toBe('loaded');
    expect(service.loaded()).toBe(true);
    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
    expect(service.components()).toEqual([makeComponent()]);
    expect(service.assets()).toEqual([makeAsset()]);
    expect(service.replacementCandidates()).toEqual([candidate]);
  });

  it('does not request again once loaded or while loading', () => {
    service.load();
    service.load();
    flushAll();
    service.load();
    http.expectNone(() => true);
  });

  it('enters the error state when one request fails, and keeps the data empty', () => {
    service.load();
    http.expectOne(URLS.components).flush('Not found', { status: 404, statusText: 'Not Found' });
    // forkJoin cancels the remaining requests as soon as one fails.
    http.match(() => true);
    expect(service.status()).toBe('error');
    expect(service.error()).toMatch(/could not be loaded/i);
    expect(service.loading()).toBe(false);
    expect(service.components()).toEqual([]);
  });

  it('enters the error state on a network failure', () => {
    service.load();
    http.expectOne(URLS.components).error(new ProgressEvent('error'));
    http.match(() => true);
    expect(service.status()).toBe('error');
  });

  it('treats a response with an unexpected shape as an error', () => {
    service.load();
    http.expectOne(URLS.components).flush({ message: 'not a list' });
    http.expectOne(URLS.assets).flush([]);
    http.expectOne(URLS.candidates).flush([]);
    expect(service.status()).toBe('error');
    expect(service.components()).toEqual([]);
  });

  it('retry() leaves the error state, loads again and recovers', () => {
    service.load();
    http.expectOne(URLS.components).flush('boom', { status: 500, statusText: 'Server Error' });
    http.match(() => true);
    expect(service.status()).toBe('error');

    service.retry();
    expect(service.status()).toBe('loading');
    expect(service.error()).toBeNull();
    flushAll();
    expect(service.status()).toBe('loaded');
    expect(service.components()).toEqual([makeComponent()]);
  });

  it('load() also retries after an error', () => {
    service.load();
    http.expectOne(URLS.components).flush('boom', { status: 500, statusText: 'Server Error' });
    http.match(() => true);
    service.load();
    expect(service.status()).toBe('loading');
    flushAll();
    expect(service.status()).toBe('loaded');
  });

  it('retry() is ignored while a request is already running', () => {
    service.load();
    service.retry();
    flushAll();
    expect(service.status()).toBe('loaded');
  });
});
