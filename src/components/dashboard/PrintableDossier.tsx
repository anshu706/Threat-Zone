import React from 'react';
import type { Hydrocarbon, IndianRegion, ScenarioPreset, SimulationResult, UnitSystem } from '../../types/physics';
import { getAppConfig } from '../../config/env';
import { formatDistance, formatMass, formatPressure, formatSpeed, formatTemp, formatThermalFlux } from '../../utils/units';

interface PrintableDossierProps {
  region: IndianRegion;
  scenario: ScenarioPreset;
  hydrocarbon: Hydrocarbon;
  result: SimulationResult;
  volume: number;
  fillPercent: number;
  pressure: number;
  temp: number;
  ambientTemp: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  unitSystem: UnitSystem;
}

export const PrintableDossier: React.FC<PrintableDossierProps> = ({
  region,
  scenario,
  hydrocarbon,
  result,
  volume,
  fillPercent,
  pressure,
  temp,
  ambientTemp,
  humidity,
  windSpeed,
  windDirection,
  unitSystem,
}) => {
  const config = getAppConfig();
  const fuelMass = formatMass(result.fuelMassInvolved, unitSystem);
  const tntMass = formatMass(result.tntMass, unitSystem);

  return (
    <section className="tz-print-dossier" aria-hidden="true">
      <header className="tz-print-header">
        <div>
          <p className="tz-print-kicker">THREAT ZONE ENTERPRISE · CONSEQUENCE MODELING DOSSIER</p>
          <h1 className="tz-print-title">{region.facility}</h1>
          <p className="tz-print-subtitle">
            {region.name}, {region.state} · Coordinates: {region.lat.toFixed(4)}°, {region.lng.toFixed(4)}° · Model:{' '}
            {scenario.name} ({scenario.type})
          </p>
        </div>
        <div className="tz-print-meta">
          <div>Generated: {new Date().toISOString()}</div>
          <div>
            Build: v{config.version} ({config.buildSha})
          </div>
          <div>Units: {unitSystem === 'imperial' ? 'Imperial (US)' : 'Metric (SI)'}</div>
        </div>
      </header>

      <div className="tz-print-grid">
        <div className="tz-print-card">
          <h2>Scenario &amp; Operating Inputs</h2>
          <table className="tz-print-table">
            <tbody>
              <tr>
                <td>Hydrocarbon / Material</td>
                <td>
                  {hydrocarbon.name} ({hydrocarbon.formula})
                </td>
              </tr>
              <tr>
                <td>Vessel Capacity / Fill</td>
                <td>
                  {volume} m³ ({fillPercent}% liquid)
                </td>
              </tr>
              <tr>
                <td>Operating Pressure / Temp</td>
                <td>
                  {formatPressure(pressure, unitSystem).value} {formatPressure(pressure, unitSystem).label} /{' '}
                  {formatTemp(temp, unitSystem)}
                </td>
              </tr>
              <tr>
                <td>Ambient / Humidity</td>
                <td>
                  {formatTemp(ambientTemp, unitSystem)} / {humidity}% RH
                </td>
              </tr>
              <tr>
                <td>Wind Vector</td>
                <td>
                  {formatSpeed(windSpeed, unitSystem)} @ {windDirection}°
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="tz-print-card">
          <h2>Key Consequence Telemetry</h2>
          <table className="tz-print-table">
            <tbody>
              <tr>
                <td>Involved Fuel Mass</td>
                <td>
                  {fuelMass.value} {fuelMass.label}
                </td>
              </tr>
              <tr>
                <td>TNT Equivalence</td>
                <td>
                  {result.tntTons.toFixed(3)} tons ({tntMass.value} {tntMass.label})
                </td>
              </tr>
              <tr>
                <td>Total Release Energy</td>
                <td>{result.blastEnergy.toLocaleString()} MJ</td>
              </tr>
              {result.fireballDiameter > 0 && (
                <tr>
                  <td>Thermal Fireball / Flame</td>
                  <td>
                    {formatDistance(result.fireballDiameter, unitSystem)} · {result.fireballDuration} s ·{' '}
                    {formatThermalFlux(result.surfaceEmissivePower, unitSystem).value}{' '}
                    {formatThermalFlux(result.surfaceEmissivePower, unitSystem).label}
                  </td>
                </tr>
              )}
              {result.windPlume && (
                <tr>
                  <td>Downwind LFL Dispersion</td>
                  <td>
                    Reach {formatDistance(result.windPlume.downwindReachM, unitSystem)} · LFL{' '}
                    {formatDistance(result.windPlume.lflBoundaryM, unitSystem)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="tz-print-card">
        <h2>Blast Overpressure Hazard Zones (CCPS / Kinney-Graham)</h2>
        <table className="tz-print-table">
          <thead>
            <tr>
              <th>Zone</th>
              <th>Classification</th>
              <th>Threshold</th>
              <th>Radius</th>
              <th>Expected Impact</th>
            </tr>
          </thead>
          <tbody>
            {result.overpressureZones.map((z) => {
              const p = formatPressure(z.threshold, unitSystem);
              return (
                <tr key={z.zone}>
                  <td>Z{z.zone}</td>
                  <td>{z.label}</td>
                  <td>
                    ≥ {p.value} {p.label}
                  </td>
                  <td>{formatDistance(z.radius, unitSystem)}</td>
                  <td>{z.description}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {result.thermalZones.length > 0 && (
        <div className="tz-print-card">
          <h2>Thermal Radiation Hazard Zones ({scenario.type})</h2>
          <table className="tz-print-table">
            <thead>
              <tr>
                <th>Zone</th>
                <th>Classification</th>
                <th>Heat Flux Threshold</th>
                <th>Radius</th>
                <th>Expected Impact</th>
              </tr>
            </thead>
            <tbody>
              {result.thermalZones.map((z) => {
                const f = formatThermalFlux(z.threshold, unitSystem);
                return (
                  <tr key={z.zone}>
                    <td>Z{z.zone}</td>
                    <td>{z.label}</td>
                    <td>
                      ≥ {f.value} {f.label}
                    </td>
                    <td>{formatDistance(z.radius, unitSystem)}</td>
                    <td>{z.description}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <footer className="tz-print-footer">
        <strong>Engineering Disclaimer:</strong> Prepared for incident pre-planning, consequence visualization, and emergency training in alignment with OISD-116/117 &amp; CCPS guidance. Not a substitute for formal statutory QRA, PHA, or HAZOP studies.
      </footer>
    </section>
  );
};
