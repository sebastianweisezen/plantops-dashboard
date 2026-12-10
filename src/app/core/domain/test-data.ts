import { Asset, Component } from '../models/plantops.models';

/** Builders for unit tests: a valid object with every field filled in, so a test only states what matters to it. */
export function makeComponent(overrides: Partial<Component> = {}): Component {
  return {
    id: 'CMP-TEST',
    name: 'Test component',
    description: 'A component used in unit tests.',
    manufacturer: 'Test Manufacturer',
    partNumber: 'TM-1',
    category: 'Test',
    lifecycleStatus: 'active',
    lastVerifiedAt: '2026-12-01',
    informationSource: 'internal-review',
    ...overrides,
  };
}

export function makeAsset(overrides: Partial<Asset> = {}): Asset {
  return {
    id: 'AST-TEST',
    name: 'Test asset',
    facility: 'Test Plant',
    status: 'operational',
    criticality: 'medium',
    componentIds: [],
    ...overrides,
  };
}
