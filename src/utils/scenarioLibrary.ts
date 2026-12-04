import type { UnitSystem } from '../types/physics';
import { HYDROCARBONS, SCENARIOS } from '../constants/data';
import { INDIAN_REGIONS } from '../constants/regions';
import { clampFiniteNumber, normalizeCoordinates, normalizeWindInputs, SIMULATION_LIMITS } from './security';

const STORAGE_KEY = 'threatzone_saved_scenarios_v1';
const MAX_SAVED_SCENARIOS = 25;

export interface SavedScenarioRecord {
  id: string;
  name: string;
  savedAt: string;
  regionId: string;
  customCoords?: { lat: number; lng: number } | null;
  scenarioId: string;
  materialId: string;
  volume: number;
  fillPercent: number;
  pressure: number;
  temp: number;
  yieldPercent: number;
  ambientTemp: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  unitSystem: UnitSystem;
}

function sanitizeRecord(raw: unknown): SavedScenarioRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  if (typeof rec.id !== 'string' || typeof rec.name !== 'string') return null;

  const regionId =
    typeof rec.regionId === 'string' && INDIAN_REGIONS.some((r) => r.id === rec.regionId)
      ? rec.regionId
      : INDIAN_REGIONS[0].id;
  const scenarioId =
    typeof rec.scenarioId === 'string' && SCENARIOS.some((s) => s.id === rec.scenarioId)
      ? rec.scenarioId
      : SCENARIOS[0].id;
  const materialId =
    typeof rec.materialId === 'string' && HYDROCARBONS.some((h) => h.id === rec.materialId)
      ? rec.materialId
      : HYDROCARBONS[1].id;

  const wind = normalizeWindInputs(
    typeof rec.windSpeed === 'number' ? rec.windSpeed : 15,
    typeof rec.windDirection === 'number' ? rec.windDirection : 240
  );

  let customCoords: { lat: number; lng: number } | null = null;
  if (rec.customCoords && typeof rec.customCoords === 'object') {
    const c = rec.customCoords as { lat?: unknown; lng?: unknown };
    if (typeof c.lat === 'number' && typeof c.lng === 'number') {
      customCoords = normalizeCoordinates(c.lat, c.lng);
    }
  }

  return {
    id: rec.id.slice(0, 64),
    name: rec.name.trim().slice(0, 80) || 'Untitled Study',
    savedAt: typeof rec.savedAt === 'string' ? rec.savedAt : new Date().toISOString(),
    regionId,
    customCoords,
    scenarioId,
    materialId,
    volume: clampFiniteNumber(Number(rec.volume), SIMULATION_LIMITS.volume.min, SIMULATION_LIMITS.volume.max, 100),
    fillPercent: clampFiniteNumber(Number(rec.fillPercent), SIMULATION_LIMITS.fillPercent.min, SIMULATION_LIMITS.fillPercent.max, 50),
    pressure: clampFiniteNumber(Number(rec.pressure), SIMULATION_LIMITS.pressure.min, SIMULATION_LIMITS.pressure.max, 10),
    temp: clampFiniteNumber(Number(rec.temp), SIMULATION_LIMITS.temp.min, SIMULATION_LIMITS.temp.max, 30),
    yieldPercent: clampFiniteNumber(Number(rec.yieldPercent), SIMULATION_LIMITS.yieldPercent.min, SIMULATION_LIMITS.yieldPercent.max, 5),
    ambientTemp: clampFiniteNumber(Number(rec.ambientTemp), SIMULATION_LIMITS.ambientTemp.min, SIMULATION_LIMITS.ambientTemp.max, 25),
    humidity: clampFiniteNumber(Number(rec.humidity), SIMULATION_LIMITS.humidity.min, SIMULATION_LIMITS.humidity.max, 50),
    windSpeed: wind.windSpeed,
    windDirection: wind.windDirection,
    unitSystem: rec.unitSystem === 'imperial' ? 'imperial' : 'metric',
  };
}

export function loadSavedScenarios(): SavedScenarioRecord[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitizeRecord).filter((item): item is SavedScenarioRecord => item !== null);
  } catch {
    return [];
  }
}

export function saveNamedScenario(
  input: Omit<SavedScenarioRecord, 'id' | 'savedAt'>
): SavedScenarioRecord[] {
  const existing = loadSavedScenarios();
  const nextRecord = sanitizeRecord({
    ...input,
    id: `tz-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    savedAt: new Date().toISOString(),
  });
  if (!nextRecord) return existing;

  const updated = [nextRecord, ...existing].slice(0, MAX_SAVED_SCENARIOS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    /* ignore storage quota failures */
  }
  return updated;
}

export function deleteSavedScenario(id: string): SavedScenarioRecord[] {
  const updated = loadSavedScenarios().filter((s) => s.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    /* ignore storage quota failures */
  }
  return updated;
}
