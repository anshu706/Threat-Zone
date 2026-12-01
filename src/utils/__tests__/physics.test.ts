import { describe, expect, it } from 'vitest';
import {
  findRadiusForOverpressure,
  findRadiusForThermalFlux,
  getFlashFraction,
  getGasExpansionEnergy,
  getOverpressureAtDistance,
  getThermalFluxAtDistance,
  getWaterSaturationPressure,
  runSimulation,
} from '../physics';
import { HYDROCARBONS, SCENARIOS } from '../../constants/data';

describe('physics consequence modeling engine', () => {
  it('computes realistic water saturation pressure at standard ambient temperatures', () => {
    const p25 = getWaterSaturationPressure(25);
    const p100 = getWaterSaturationPressure(100);
    expect(p25).toBeGreaterThan(3100);
    expect(p25).toBeLessThan(3250);
    expect(p100).toBeGreaterThan(95000);
    expect(p100).toBeLessThan(105000);
  });

  it('clamps flash fraction cleanly between 0 and 1', () => {
    expect(getFlashFraction(-50, -42.1)).toBe(0);
    expect(getFlashFraction(-42.1, -42.1)).toBe(0);
    const partial = getFlashFraction(35, -42.1);
    expect(partial).toBeGreaterThan(0);
    expect(partial).toBeLessThan(1);
    expect(getFlashFraction(250, -161.5)).toBe(1);
  });

  it('computes positive pneumatic expansion energy only above ambient pressure and volume', () => {
    expect(getGasExpansionEnergy(1.0, 10)).toBe(0);
    expect(getGasExpansionEnergy(20, 0)).toBe(0);
    expect(getGasExpansionEnergy(20, 10)).toBeGreaterThan(0);
  });

  it('models monotonic overpressure distance decay and convergent binary search', () => {
    const near = getOverpressureAtDistance(50, 1000);
    const far = getOverpressureAtDistance(250, 1000);
    expect(near).toBeGreaterThan(far);
    expect(getOverpressureAtDistance(0, 1000)).toBe(0);
    expect(getOverpressureAtDistance(100, 0)).toBe(0);

    const targetBar = 0.3;
    const radius = findRadiusForOverpressure(targetBar, 1000);
    const actualBar = getOverpressureAtDistance(radius, 1000);
    expect(actualBar).toBeCloseTo(targetBar, 2);
  });

  it('models BLEVE thermal flux attenuation with distance and humidity', () => {
    const fluxDry = getThermalFluxAtDistance(200, 120, 250, 30, 0.2);
    const fluxHumid = getThermalFluxAtDistance(200, 120, 250, 30, 0.9);
    const fluxFar = getThermalFluxAtDistance(500, 120, 250, 30, 0.5);

    expect(fluxDry).toBeGreaterThan(fluxHumid);
    expect(fluxHumid).toBeGreaterThan(fluxFar);
    expect(getThermalFluxAtDistance(0, 120, 250, 30, 0.5)).toBe(0);

    const targetFlux = 12.5;
    const radius = findRadiusForThermalFlux(targetFlux, 120, 250, 30, 0.5);
    expect(radius).toBeGreaterThan(60);
    expect(getThermalFluxAtDistance(radius, 120, 250, 30, 0.5)).toBeCloseTo(targetFlux, 1);
  });

  it('runs all 5 preset scenarios with strictly increasing zone radii', () => {
    for (const scenario of SCENARIOS) {
      const fuel = HYDROCARBONS.find((h) => h.id === scenario.materialId) ?? HYDROCARBONS[0];
      const result = runSimulation(
        scenario,
        fuel,
        scenario.volumeDefault,
        scenario.fillPercentDefault,
        scenario.pressureDefault,
        scenario.tempDefault,
        scenario.yieldDefault,
        30,
        60
      );

      expect(result.tntMass).toBeGreaterThan(0);
      expect(result.blastEnergy).toBeGreaterThan(0);
      expect(result.overpressureZones).toHaveLength(4);

      for (let i = 1; i < result.overpressureZones.length; i++) {
        expect(result.overpressureZones[i].radius).toBeGreaterThanOrEqual(
          result.overpressureZones[i - 1].radius
        );
      }

      if (
        scenario.type === 'BLEVE' ||
        scenario.type === 'JET_FIRE' ||
        scenario.type === 'POOL_FIRE'
      ) {
        expect(result.fireballDiameter).toBeGreaterThan(0);
        expect(result.fireballDuration).toBeGreaterThan(0);
        expect(result.surfaceEmissivePower).toBeGreaterThan(0);
        expect(result.thermalZones).toHaveLength(4);
        for (let i = 1; i < result.thermalZones.length; i++) {
          expect(result.thermalZones[i].radius).toBeGreaterThanOrEqual(
            result.thermalZones[i - 1].radius
          );
        }
      } else {
        expect(result.thermalZones).toHaveLength(0);
      }
      expect(result.windPlume).toBeDefined();
      expect(result.windPlume!.downwindReachM).toBeGreaterThan(0);
    }
  });

  it('sanitizes NaN/negative/extreme inputs without producing NaN results', () => {
    const bleve = SCENARIOS.find((s) => s.type === 'BLEVE')!;
    const propane = HYDROCARBONS.find((h) => h.id === 'propane')!;
    const result = runSimulation(
      bleve,
      propane,
      Number.NaN,
      -20,
      Number.POSITIVE_INFINITY,
      -500,
      999,
      Number.NaN,
      200
    );

    expect(Number.isFinite(result.tntMass)).toBe(true);
    expect(Number.isFinite(result.blastEnergy)).toBe(true);
    expect(Number.isFinite(result.fireballDiameter)).toBe(true);
    expect(result.overpressureZones.every((z) => Number.isFinite(z.radius))).toBe(true);
  });
});
