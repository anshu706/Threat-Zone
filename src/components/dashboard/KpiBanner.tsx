import React from 'react';
import type { SimulationResult, ScenarioPreset, UnitSystem } from '../../types/physics';
import { getOverpressureAtDistance } from '../../utils/physics';
import { formatDistance, formatPressure } from '../../utils/units';

interface KpiBannerProps {
  result: SimulationResult;
  selectedScenario: ScenarioPreset;
  unitSystem?: UnitSystem;
}

export const KpiBanner: React.FC<KpiBannerProps> = ({
  result,
  selectedScenario,
  unitSystem = 'metric',
}) => {
  const isThermal =
    selectedScenario.type === 'BLEVE' ||
    selectedScenario.type === 'JET_FIRE' ||
    selectedScenario.type === 'POOL_FIRE';
  const maxRadius = isThermal && result.thermalZones.length > 0
    ? Math.max(...result.thermalZones.map((z) => z.radius), 0)
    : Math.max(...result.overpressureZones.map((z) => z.radius), 0);
  const peakPsO = getOverpressureAtDistance(1, result.tntMass);
  const formattedPressure = formatPressure(peakPsO, unitSystem === 'imperial' ? 'imperial' : 'imperial');

  return (
    <div className="ids-kpi-grid">
      <div className="ids-kpi">
        <span className="ids-kpi-label">TNT equivalent</span>
        <span className="ids-kpi-value ids-kpi-value-accent">
          {result.tntTons.toFixed(3)}
          <span className="ids-kpi-unit"> tons</span>
        </span>
      </div>
      <div className="ids-kpi">
        <span className="ids-kpi-label">Peak P<sub>so</sub></span>
        <span className="ids-kpi-value">
          {unitSystem === 'metric' ? peakPsO.toFixed(2) : formattedPressure.value}
          <span className="ids-kpi-unit"> {unitSystem === 'metric' ? 'bar' : 'psi'}</span>
        </span>
      </div>
      <div className="ids-kpi">
        <span className="ids-kpi-label">Safe distance</span>
        <span className="ids-kpi-value">{formatDistance(maxRadius, unitSystem)}</span>
      </div>
      <div className="ids-kpi">
        <span className="ids-kpi-label">
          {result.windPlume ? 'Downwind LFL' : 'Release energy'}
        </span>
        <span className="ids-kpi-value">
          {result.windPlume ? (
            formatDistance(result.windPlume.lflBoundaryM, unitSystem)
          ) : (
            <>
              {result.blastEnergy.toLocaleString()}
              <span className="ids-kpi-unit"> MJ</span>
            </>
          )}
        </span>
      </div>
    </div>
  );
};
