import type { SimulationResult } from '../types/physics';
import { getOverpressureAtDistance, getThermalFluxAtDistance } from './physics';

/** Map hover readout helper for HUD tooltip at cursor */
export function getMapHoverMetrics(
  distanceM: number,
  result: SimulationResult,
  isBleve: boolean,
  fireballDiameter: number,
  surfaceEmissivePower: number,
  ambientTemp: number,
  humidity: number
) {
  const bar = getOverpressureAtDistance(distanceM, result.tntMass);
  const psi = bar * 14.5038;
  const thermal =
    isBleve && fireballDiameter > 0
      ? getThermalFluxAtDistance(
          distanceM,
          fireballDiameter,
          surfaceEmissivePower,
          ambientTemp,
          humidity / 100
        )
      : 0;
  return { distanceM, bar, psi, thermal };
}
