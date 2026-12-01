import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { deleteSavedScenario, loadSavedScenarios, saveNamedScenario } from '../scenarioLibrary';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe('scenarioLibrary persistence & sanitization', () => {
  beforeEach(() => {
    (globalThis as { localStorage: ReturnType<typeof createMemoryStorage> }).localStorage =
      createMemoryStorage();
  });

  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('saves, loads, sanitizes, and deletes scenario records', () => {
    saveNamedScenario({
      name: '  Jamnagar BLEVE Drill  ',
      regionId: 'jamnagar',
      customCoords: { lat: 22.348, lng: 69.873 },
      scenarioId: 'pressurized_sphere_bleve',
      materialId: 'propane',
      volume: 1000,
      fillPercent: 70,
      pressure: 12,
      temp: 35,
      yieldPercent: 5,
      ambientTemp: 32,
      humidity: 60,
      windSpeed: 18,
      windDirection: 210,
      unitSystem: 'metric',
    });

    const loaded = loadSavedScenarios();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].name).toBe('Jamnagar BLEVE Drill');
    expect(loaded[0].customCoords).toEqual({ lat: 22.348, lng: 69.873 });

    const remaining = deleteSavedScenario(loaded[0].id);
    expect(remaining).toHaveLength(0);
  });

  it('caps stored scenarios at 25 and ignores malformed JSON in storage', () => {
    for (let i = 0; i < 30; i++) {
      saveNamedScenario({
        name: `Study ${i}`,
        regionId: 'mumbai',
        scenarioId: 'underfilled_tank',
        materialId: 'gasoline',
        volume: 500,
        fillPercent: 20,
        pressure: 1,
        temp: 30,
        yieldPercent: 5,
        ambientTemp: 25,
        humidity: 50,
        windSpeed: 10,
        windDirection: 90,
        unitSystem: 'imperial',
      });
    }
    expect(loadSavedScenarios()).toHaveLength(25);

    (globalThis as { localStorage: ReturnType<typeof createMemoryStorage> }).localStorage.setItem(
      'threatzone_saved_scenarios_v1',
      '{broken-json'
    );
    expect(loadSavedScenarios()).toEqual([]);
  });
});
