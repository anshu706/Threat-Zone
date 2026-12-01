import { describe, expect, it } from 'vitest';
import { getImpactAtCursor, getRiskSummary } from '../plainLanguage';
import { getMapHoverMetrics } from '../mapMetrics';
import { HYDROCARBONS, SCENARIOS } from '../../constants/data';
import { runSimulation } from '../physics';

describe('plainLanguage and mapMetrics helpers', () => {
  it('returns escalating hazard descriptions for blast and BLEVE thermal thresholds', () => {
    expect(getImpactAtCursor(15, 0, false)).toContain('Severe blast');
    expect(getImpactAtCursor(0.5, 45, true)).toContain('Fatal thermal exposure');
    expect(getImpactAtCursor(0.1, 0.2, false)).toContain('Below major hazard thresholds');
  });

  it('summarizes overall scenario risk accurately', () => {
    expect(getRiskSummary(6000, 200)).toContain('Very high impact');
    expect(getRiskSummary(1200, 100)).toContain('High impact');
    expect(getRiskSummary(250, 20)).toContain('Moderate impact');
    expect(getRiskSummary(10, 15)).toContain('Lower impact');
  });

  it('computes cursor hover overpressure and thermal flux metrics', () => {
    const bleve = SCENARIOS.find((s) => s.type === 'BLEVE')!;
    const propane = HYDROCARBONS.find((h) => h.id === 'propane')!;
    const sim = runSimulation(bleve, propane, 1000, 70, 12, 35, 5, 30, 60);

    const metrics = getMapHoverMetrics(
      150,
      sim,
      true,
      sim.fireballDiameter,
      sim.surfaceEmissivePower,
      30,
      60
    );

    expect(metrics.distanceM).toBe(150);
    expect(metrics.bar).toBeGreaterThan(0);
    expect(metrics.psi).toBeCloseTo(metrics.bar * 14.5038, 4);
    expect(metrics.thermal).toBeGreaterThan(0);
  });
});
