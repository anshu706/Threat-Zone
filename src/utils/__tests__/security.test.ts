import { describe, expect, it } from 'vitest';
import {
  SIMULATION_LIMITS,
  clampFiniteNumber,
  normalizeSimulationInputs,
  normalizeWindInputs,
  parseBoundedNumber,
} from '../security';

describe('security input sanitization', () => {
  it('clamps non-finite numbers to safe fallbacks and enforces bounds', () => {
    expect(clampFiniteNumber(Number.NaN, 1, 10, 5)).toBe(5);
    expect(clampFiniteNumber(Number.POSITIVE_INFINITY, 1, 10, 5)).toBe(5);
    expect(clampFiniteNumber(-100, 1, 10, 5)).toBe(1);
    expect(clampFiniteNumber(100, 1, 10, 5)).toBe(10);
    expect(clampFiniteNumber(7.5, 1, 10, 5)).toBe(7.5);
  });

  it('parses bounded numeric strings safely', () => {
    expect(parseBoundedNumber('42', 0, 100, 10)).toBe(42);
    expect(parseBoundedNumber('999', 0, 100, 10)).toBe(100);
    expect(parseBoundedNumber('not-a-number', 0, 100, 10)).toBe(10);
    expect(parseBoundedNumber('Infinity', 0, 100, 10)).toBe(10);
  });

  it('normalizes simulation and wind inputs within strict engineering limits', () => {
    const sim = normalizeSimulationInputs(-5, 150, 0, 999, 0, -99, 150);
    expect(sim.volume).toBe(SIMULATION_LIMITS.volume.min);
    expect(sim.fillPercent).toBe(SIMULATION_LIMITS.fillPercent.max);
    expect(sim.pressure).toBe(SIMULATION_LIMITS.pressure.min);
    expect(sim.temp).toBe(SIMULATION_LIMITS.temp.max);
    expect(sim.yieldPercent).toBe(SIMULATION_LIMITS.yieldPercent.min);
    expect(sim.ambientTemp).toBe(SIMULATION_LIMITS.ambientTemp.min);
    expect(sim.humidity).toBe(SIMULATION_LIMITS.humidity.max);

    const wind = normalizeWindInputs(999, -45);
    expect(wind.windSpeed).toBe(SIMULATION_LIMITS.windSpeed.max);
    expect(wind.windDirection).toBe(SIMULATION_LIMITS.windDirection.min);
  });
});
