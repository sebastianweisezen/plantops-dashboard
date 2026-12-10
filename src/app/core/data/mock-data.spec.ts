import { readFileSync } from 'node:fs';

import { assetHealthBreakdown, affectedAssets, facilityCount } from '../domain/asset-rules';
import { daysBetween, parseIsoDate } from '../domain/dates';
import { lifecycleAlerts, lifecycleBreakdown, staleComponents } from '../domain/lifecycle-rules';
import { DEMO_TODAY } from '../app-today.token';
import { Asset, Component, ReplacementCandidate } from '../models/plantops.models';

// `ng test` runs from the project root. The files are read exactly as the browser would fetch them.
function readJson<T>(name: string): T {
  return JSON.parse(readFileSync(`public/mock-api/${name}.json`, 'utf8')) as T;
}

const components = readJson<Component[]>('components');
const assets = readJson<Asset[]>('assets');
const candidates = readJson<ReplacementCandidate[]>('replacement-candidates');
const componentIds = new Set(components.map((component) => component.id));

describe('demo data: consistency', () => {
  it('has unique ids and part numbers', () => {
    expect(componentIds.size).toBe(components.length);
    expect(new Set(assets.map((asset) => asset.id)).size).toBe(assets.length);
    expect(new Set(components.map((component) => component.partNumber)).size).toBe(
      components.length,
    );
  });

  it('only lets assets reference components that exist, without duplicates', () => {
    for (const asset of assets) {
      expect(new Set(asset.componentIds).size, `${asset.id} lists a component twice`).toBe(
        asset.componentIds.length,
      );
      for (const id of asset.componentIds) {
        expect(componentIds.has(id), `${asset.id} references unknown ${id}`).toBe(true);
      }
    }
  });

  it('only lets replacement candidates reference existing, different components', () => {
    for (const candidate of candidates) {
      expect(componentIds.has(candidate.componentId), `unknown ${candidate.componentId}`).toBe(
        true,
      );
      expect(
        componentIds.has(candidate.candidateComponentId),
        `unknown ${candidate.candidateComponentId}`,
      ).toBe(true);
      expect(candidate.candidateComponentId).not.toBe(candidate.componentId);
      expect(candidate.leadTimeWeeks).toBeGreaterThan(0);
    }
  });

  it('offers replacement candidates only for components with a lifecycle alert, and only active candidates', () => {
    const byId = new Map(components.map((component) => [component.id, component]));
    for (const candidate of candidates) {
      expect(byId.get(candidate.componentId)?.lifecycleStatus).not.toBe('active');
      expect(byId.get(candidate.candidateComponentId)?.lifecycleStatus).toBe('active');
    }
  });

  it('uses valid ISO dates, with the end-of-life date not before the announcement', () => {
    for (const component of components) {
      expect(() => parseIsoDate(component.lastVerifiedAt)).not.toThrow();
      if (component.eolAnnouncedOn && component.eolDate) {
        expect(daysBetween(component.eolAnnouncedOn, component.eolDate)).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('gives alert components their dates and active components none', () => {
    for (const component of components) {
      const hasDates = component.eolAnnouncedOn !== undefined && component.eolDate !== undefined;
      expect(hasDates, component.id).toBe(component.lifecycleStatus !== 'active');
    }
  });
});

describe('demo data: required cases from the product brief', () => {
  it('has roughly the specified size', () => {
    expect(components).toHaveLength(24);
    expect(assets).toHaveLength(10);
    expect(facilityCount(assets)).toBe(3);
    expect(candidates).toHaveLength(6);
  });

  it('mixes all four lifecycle statuses, with at least five non-active components', () => {
    expect(new Set(components.map((component) => component.lifecycleStatus))).toEqual(
      new Set(['active', 'nrnd', 'end-of-life', 'discontinued']),
    );
    expect(lifecycleAlerts(components).length).toBeGreaterThanOrEqual(5);
  });

  it('has at least three components not verified for more than 90 days, and one exactly at the 90-day boundary', () => {
    expect(staleComponents(components, DEMO_TODAY).length).toBeGreaterThanOrEqual(3);
    const atBoundary = components.filter(
      (component) => daysBetween(component.lastVerifiedAt, DEMO_TODAY) === 90,
    );
    expect(atBoundary).toHaveLength(1);
    expect(staleComponents(components, DEMO_TODAY)).not.toContain(atBoundary[0]);
  });

  it('contains an alert component that is installed in no asset (for the "Affects 0 assets" case)', () => {
    const uninstalledAlerts = lifecycleAlerts(components).filter(
      (component) => affectedAssets(assets, component.id).length === 0,
    );
    expect(uninstalledAlerts.length).toBeGreaterThanOrEqual(1);
  });

  it('covers every asset status and every compatibility level', () => {
    expect(assetHealthBreakdown(assets).every((entry) => entry.count > 0)).toBe(true);
    expect(new Set(candidates.map((candidate) => candidate.compatibility))).toEqual(
      new Set(['high', 'review', 'low']),
    );
  });

  it('derives the numbers shown later on the dashboard (documents the expected demo values)', () => {
    expect(lifecycleBreakdown(components)).toEqual({ 'end-of-life': 3, nrnd: 3, discontinued: 2 });
    expect(staleComponents(components, DEMO_TODAY).map((component) => component.id)).toEqual([
      'CMP-002',
      'CMP-004',
      'CMP-005',
      'CMP-012',
      'CMP-017',
    ]);
    expect(assetHealthBreakdown(assets).map((entry) => entry.count)).toEqual([5, 3, 2]);
  });
});
