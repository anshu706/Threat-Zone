import React, { useState } from 'react';
import type { Hydrocarbon, IndianRegion, ScenarioPreset, SimulationResult, UnitSystem } from '../../types/physics';
import { INDIAN_REGIONS } from '../../constants/regions';
import { HYDROCARBONS, SCENARIOS } from '../../constants/data';
import { ModelToggle, type ExplosionModel } from './ModelToggle';
import { KpiBanner } from './KpiBanner';
import { normalizeCoordinates, parseBoundedNumber, SIMULATION_LIMITS } from '../../utils/security';
import { formatSpeed, formatTemp } from '../../utils/units';

interface ControlPanelProps {
  selectedRegion: IndianRegion;
  onRegionChange: (r: IndianRegion) => void;
  isCustomCoords?: boolean;
  onCustomCoordsChange?: (coords: { lat: number; lng: number } | null) => void;
  unitSystem?: UnitSystem;
  onUnitSystemChange?: (u: UnitSystem) => void;
  explosionModel: ExplosionModel;
  onModelChange: (m: ExplosionModel) => void;
  selectedScenario: ScenarioPreset;
  onScenarioChange: (s: ScenarioPreset) => void;
  selectedHydrocarbon: Hydrocarbon;
  onHydrocarbonChange: (h: Hydrocarbon) => void;
  volume: number;
  setVolume: (v: number) => void;
  fillPercent: number;
  setFillPercent: (v: number) => void;
  pressure: number;
  setPressure: (v: number) => void;
  temp: number;
  setTemp: (v: number) => void;
  ambientTemp: number;
  setAmbientTemp: (v: number) => void;
  humidity: number;
  setHumidity: (v: number) => void;
  windSpeed: number;
  setWindSpeed: (v: number) => void;
  windDirection: number;
  setWindDirection: (v: number) => void;
  result: SimulationResult;
  onReset: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  selectedRegion,
  onRegionChange,
  isCustomCoords = false,
  onCustomCoordsChange,
  unitSystem = 'metric',
  onUnitSystemChange,
  explosionModel,
  onModelChange,
  selectedScenario,
  onScenarioChange,
  selectedHydrocarbon,
  onHydrocarbonChange,
  volume,
  setVolume,
  fillPercent,
  setFillPercent,
  pressure,
  setPressure,
  temp,
  setTemp,
  ambientTemp,
  setAmbientTemp,
  humidity,
  setHumidity,
  windSpeed,
  setWindSpeed,
  windDirection,
  setWindDirection,
  result,
  onReset,
}) => {
  const [showCoordInputs, setShowCoordInputs] = useState(isCustomCoords);

  const filteredScenarios = SCENARIOS.filter((s) => {
    if (explosionModel === 'BLEVE') return s.type === 'BLEVE';
    if (explosionModel === 'JET_FIRE') return s.type === 'JET_FIRE';
    if (explosionModel === 'POOL_FIRE') return s.type === 'POOL_FIRE';
    return s.type === 'VCE' || s.type === 'OVERPRESSURE';
  });

  const handleModelChange = (model: ExplosionModel) => {
    onModelChange(model);
    const next = SCENARIOS.find((s) =>
      model === 'VCE' ? s.type === 'VCE' || s.type === 'OVERPRESSURE' : s.type === model
    );
    if (next) onScenarioChange(next);
  };

  const handleLatChange = (raw: string) => {
    const parsed = parseBoundedNumber(raw, SIMULATION_LIMITS.lat.min, SIMULATION_LIMITS.lat.max, selectedRegion.lat);
    const normalized = normalizeCoordinates(parsed, selectedRegion.lng);
    onCustomCoordsChange?.(normalized);
  };

  const handleLngChange = (raw: string) => {
    const parsed = parseBoundedNumber(raw, SIMULATION_LIMITS.lng.min, SIMULATION_LIMITS.lng.max, selectedRegion.lng);
    const normalized = normalizeCoordinates(selectedRegion.lat, parsed);
    onCustomCoordsChange?.(normalized);
  };

  return (
    <>
      <div className="ids-field">
        <div className="flex items-center justify-between">
          <label className="ids-label" htmlFor="site-select">Facility location</label>
          {onCustomCoordsChange && (
            <button
              type="button"
              onClick={() => {
                if (showCoordInputs && isCustomCoords) {
                  onCustomCoordsChange(null);
                }
                setShowCoordInputs((v) => !v);
              }}
              className="text-[10px] font-mono text-amber-400 hover:underline"
            >
              {showCoordInputs ? 'Use preset' : 'Custom lat/lng'}
            </button>
          )}
        </div>
        <select
          id="site-select"
          className="ids-select"
          value={selectedRegion.id}
          onChange={(e) => {
            const r = INDIAN_REGIONS.find((x) => x.id === e.target.value);
            if (r) {
              onCustomCoordsChange?.(null);
              setShowCoordInputs(false);
              onRegionChange(r);
            }
          }}
        >
          {INDIAN_REGIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} — {r.facility}
            </option>
          ))}
        </select>
        {(showCoordInputs || isCustomCoords) && onCustomCoordsChange && (
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div>
              <label htmlFor="custom-lat" className="block text-[10px] font-mono text-slate-400 mb-0.5">
                Latitude (°N/S)
              </label>
              <input
                id="custom-lat"
                type="number"
                step="0.001"
                min={SIMULATION_LIMITS.lat.min}
                max={SIMULATION_LIMITS.lat.max}
                value={selectedRegion.lat}
                onChange={(e) => handleLatChange(e.target.value)}
                className="ids-select font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="custom-lng" className="block text-[10px] font-mono text-slate-400 mb-0.5">
                Longitude (°E/W)
              </label>
              <input
                id="custom-lng"
                type="number"
                step="0.001"
                min={SIMULATION_LIMITS.lng.min}
                max={SIMULATION_LIMITS.lng.max}
                value={selectedRegion.lng}
                onChange={(e) => handleLngChange(e.target.value)}
                className="ids-select font-mono text-xs"
              />
            </div>
          </div>
        )}
      </div>

      {onUnitSystemChange && (
        <div className="ids-field">
          <span className="ids-label">Display units</span>
          <div className="ids-segment" role="group" aria-label="Display unit system">
            <button
              type="button"
              className={`ids-segment-btn ${unitSystem === 'metric' ? 'ids-segment-btn-active' : ''}`}
              onClick={() => onUnitSystemChange('metric')}
            >
              Metric (SI)
            </button>
            <button
              type="button"
              className={`ids-segment-btn ${unitSystem === 'imperial' ? 'ids-segment-btn-active' : ''}`}
              onClick={() => onUnitSystemChange('imperial')}
            >
              Imperial (US)
            </button>
          </div>
        </div>
      )}

      <div className="ids-field">
        <span className="ids-label">Consequence model</span>
        <ModelToggle value={explosionModel} onChange={handleModelChange} />
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="scenario-select">Scenario preset</label>
        <select
          id="scenario-select"
          className="ids-select"
          value={selectedScenario.id}
          onChange={(e) => {
            const s = SCENARIOS.find((x) => x.id === e.target.value);
            if (s) onScenarioChange(s);
          }}
        >
          {filteredScenarios.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="fuel-select">Fuel type</label>
        <select
          id="fuel-select"
          className="ids-select"
          value={selectedHydrocarbon.id}
          onChange={(e) => {
            const h = HYDROCARBONS.find((x) => x.id === e.target.value);
            if (h) onHydrocarbonChange(h);
          }}
        >
          {HYDROCARBONS.map((h) => (
            <option key={h.id} value={h.id}>{h.name} ({h.formula})</option>
          ))}
        </select>
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="pressure">
          Storage pressure <span className="ids-range-value">{pressure} bar</span>
        </label>
        <input id="pressure" type="range" className="ids-range" min={1} max={50} step={0.5} value={pressure} onChange={(e) => setPressure(parseBoundedNumber(e.target.value, SIMULATION_LIMITS.pressure.min, SIMULATION_LIMITS.pressure.max, pressure))} />
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="temp">
          Temperature <span className="ids-range-value">{formatTemp(temp, unitSystem)}</span>
        </label>
        <input id="temp" type="range" className="ids-range" min={-40} max={200} step={1} value={temp} onChange={(e) => setTemp(parseBoundedNumber(e.target.value, SIMULATION_LIMITS.temp.min, SIMULATION_LIMITS.temp.max, temp))} />
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="volume">
          Tank capacity <span className="ids-range-value">{volume} m³</span>
        </label>
        <input id="volume" type="range" className="ids-range" min={10} max={5000} step={10} value={volume} onChange={(e) => setVolume(parseBoundedNumber(e.target.value, SIMULATION_LIMITS.volume.min, SIMULATION_LIMITS.volume.max, volume))} />
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="fill">
          Tank fill <span className="ids-range-value">{fillPercent}%</span>
        </label>
        <input id="fill" type="range" className="ids-range" min={5} max={100} step={1} value={fillPercent} onChange={(e) => setFillPercent(parseBoundedNumber(e.target.value, SIMULATION_LIMITS.fillPercent.min, SIMULATION_LIMITS.fillPercent.max, fillPercent))} />
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="ambient">
          Ambient temp <span className="ids-range-value">{formatTemp(ambientTemp, unitSystem)}</span>
        </label>
        <input id="ambient" type="range" className="ids-range" min={0} max={50} step={1} value={ambientTemp} onChange={(e) => setAmbientTemp(parseBoundedNumber(e.target.value, SIMULATION_LIMITS.ambientTemp.min, SIMULATION_LIMITS.ambientTemp.max, ambientTemp))} />
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="humidity">
          Humidity <span className="ids-range-value">{humidity}%</span>
        </label>
        <input id="humidity" type="range" className="ids-range" min={10} max={95} step={1} value={humidity} onChange={(e) => setHumidity(parseBoundedNumber(e.target.value, SIMULATION_LIMITS.humidity.min, SIMULATION_LIMITS.humidity.max, humidity))} />
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="wind">
          Wind speed <span className="ids-range-value">{formatSpeed(windSpeed, unitSystem)}</span>
        </label>
        <input id="wind" type="range" className="ids-range" min={0} max={60} step={1} value={windSpeed} onChange={(e) => setWindSpeed(parseBoundedNumber(e.target.value, SIMULATION_LIMITS.windSpeed.min, SIMULATION_LIMITS.windSpeed.max, windSpeed))} />
      </div>

      <div className="ids-field">
        <label className="ids-label" htmlFor="wind-dir">
          Wind direction <span className="ids-range-value">{windDirection}°</span>
        </label>
        <input id="wind-dir" type="range" className="ids-range" min={0} max={359} step={1} value={windDirection} onChange={(e) => setWindDirection(parseBoundedNumber(e.target.value, SIMULATION_LIMITS.windDirection.min, SIMULATION_LIMITS.windDirection.max, windDirection))} />
      </div>

      <button type="button" className="ids-btn" onClick={onReset} style={{ width: '100%', marginTop: '0.5rem' }}>
        Reset defaults
      </button>

      <KpiBanner result={result} selectedScenario={selectedScenario} unitSystem={unitSystem} />
    </>
  );
};
