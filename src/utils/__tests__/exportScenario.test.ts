import { afterEach, describe, expect, it } from 'vitest';
import { parseScenarioFromUrl } from '../exportScenario';

function encodeScenario(payload: unknown): string {
  return btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

describe('URL scenario serialization & validation', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('parses valid whitelisted scenario state and clamps out-of-range numbers', () => {
    const encoded = encodeScenario({
      view: 'dashboard',
      scenarioId: 'pressurized_sphere_bleve',
      regionId: 'jamnagar',
      materialId: 'propane',
      volume: 999999,
      windSpeed: 25,
      injectedEvilKey: '<script>alert(1)</script>',
    });

    (globalThis as { window: { location: { hash: string; search: string } } }).window = {
      location: { hash: `#scenario=${encoded}`, search: '' },
    };

    const parsed = parseScenarioFromUrl();
    expect(parsed).not.toBeNull();
    expect(parsed?.view).toBe('dashboard');
    expect(parsed?.scenarioId).toBe('pressurized_sphere_bleve');
    expect(parsed?.regionId).toBe('jamnagar');
    expect(parsed?.materialId).toBe('propane');
    expect(parsed?.volume).toBe(20000); // clamped to SIMULATION_LIMITS.volume.max
    expect(parsed?.windSpeed).toBe(25);
    expect(parsed?.injectedEvilKey).toBeUndefined();
  });

  it('rejects unknown IDs, oversized payloads, and malformed JSON', () => {
    const badIds = encodeScenario({
      scenarioId: 'nonexistent',
      regionId: 'mars',
      materialId: 'unobtanium',
      view: 'admin',
    });

    (globalThis as { window: { location: { hash: string; search: string } } }).window = {
      location: { hash: `#scenario=${badIds}`, search: '' },
    };
    expect(parseScenarioFromUrl()).toEqual({});

    (globalThis as { window: { location: { hash: string; search: string } } }).window = {
      location: { hash: `#scenario=${'A'.repeat(5000)}`, search: '' },
    };
    expect(parseScenarioFromUrl()).toBeNull();

    (globalThis as { window: { location: { hash: string; search: string } } }).window = {
      location: { hash: '#scenario=!!!not-base64!!!', search: '' },
    };
    expect(parseScenarioFromUrl()).toBeNull();
  });
});
