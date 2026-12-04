import React, { Suspense, lazy, useState } from 'react';
import { Sun, Moon, RotateCcw, ArrowLeft } from 'lucide-react';
import { ControlPanel } from './ControlPanel';
import { AnalyticsPanel } from './AnalyticsPanel';
import { ExportBar } from './ExportBar';
import { SystemHealthModal } from './SystemHealthModal';
import { ScenarioLibraryModal } from './ScenarioLibraryModal';
import { PrintableDossier } from './PrintableDossier';
import { ErrorBoundary } from '../ErrorBoundary';
import type { MapLayers } from '../RiskMap3D';
import { getAppConfig } from '../../config/env';
import type { ExplosionModel } from './ModelToggle';
import type { Hydrocarbon, IndianRegion, ScenarioPreset, SimulationResult, UnitSystem } from '../../types/physics';
import type { SavedScenarioRecord } from '../../utils/scenarioLibrary';

const RiskMap = lazy(() => import('../RiskMap3D'));

interface DashboardShellProps {
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  onRestartTour?: () => void;
  onBackToLanding?: () => void;
  selectedRegion: IndianRegion;
  onRegionChange: (r: IndianRegion) => void;
  isCustomCoords?: boolean;
  onCustomCoordsChange?: (coords: { lat: number; lng: number } | null) => void;
  unitSystem: UnitSystem;
  onUnitSystemChange: (u: UnitSystem) => void;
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
  yieldPercent: number;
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
  onLoadSavedScenario: (record: SavedScenarioRecord) => void;
  exportParams: Record<string, number | string>;
}

type MobilePanel = 'control' | 'map' | 'analytics';

export const DashboardShell: React.FC<DashboardShellProps> = (props) => {
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>('map');
  const [layers, setLayers] = useState<MapLayers>({ blast: true, thermal: true, fragment: false });
  const [healthOpen, setHealthOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const diagnosticsEnabled = getAppConfig().diagnosticsEnabled;

  const toggleLayer = (key: keyof MapLayers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="ids-app">
      <header className="ids-topbar">
        <div className="ids-topbar-brand">
          {props.onBackToLanding && (
            <button
              type="button"
              className="ids-btn ids-btn-icon"
              onClick={props.onBackToLanding}
              title="Back to landing page"
              aria-label="Back to landing page"
              style={{ marginRight: '0.25rem' }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}
          <div className="ids-topbar-logo">TZ</div>
          <div>
            <p className="ids-topbar-title">Threat Zone</p>
            <p className="ids-topbar-tagline">VCE · BLEVE · Jet & Pool Fire · India Industrial Safety</p>
          </div>
        </div>
        <button
          type="button"
          className="ids-live-badge"
          onClick={() => diagnosticsEnabled && setHealthOpen(true)}
          title={diagnosticsEnabled ? 'Open system health & ops diagnostics' : 'Physics engine live'}
          aria-label="System health and physics engine status"
          style={{ cursor: diagnosticsEnabled ? 'pointer' : 'default' }}
        >
          <span className="ids-live-dot" /> Physics engine live
        </button>
        <div className="ids-topbar-actions">
          <ExportBar
            result={props.result}
            selectedScenario={props.selectedScenario}
            selectedRegion={props.selectedRegion}
            selectedHydrocarbon={props.selectedHydrocarbon}
            ambientTemp={props.ambientTemp}
            humidity={props.humidity}
            params={props.exportParams}
            onOpenLibrary={() => setLibraryOpen(true)}
          />
          {props.onRestartTour && (
            <button
              type="button"
              className="ids-btn ids-btn-icon"
              onClick={props.onRestartTour}
              title="Restart tour"
              aria-label="Restart onboarding tour"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            className="ids-btn ids-btn-icon"
            onClick={() => props.setDarkMode(!props.darkMode)}
            title={props.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={props.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {props.darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      <div className="ids-mobile-tabs" role="tablist" aria-label="Dashboard panels">
        {(['control', 'map', 'analytics'] as const).map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={mobilePanel === p}
            className={`ids-tab ${mobilePanel === p ? 'ids-tab-active' : ''}`}
            onClick={() => setMobilePanel(p)}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="ids-dashboard">
        <aside className={`ids-panel ids-panel-left ${mobilePanel !== 'control' ? 'ids-panel-hidden-mobile' : ''}`}>
          <div className="ids-panel-header">
            <h2 className="ids-panel-title">Scenario & physics input</h2>
          </div>
          <div className="ids-panel-body">
            <ControlPanel
              selectedRegion={props.selectedRegion}
              onRegionChange={props.onRegionChange}
              isCustomCoords={props.isCustomCoords}
              onCustomCoordsChange={props.onCustomCoordsChange}
              unitSystem={props.unitSystem}
              onUnitSystemChange={props.onUnitSystemChange}
              explosionModel={props.explosionModel}
              onModelChange={props.onModelChange}
              selectedScenario={props.selectedScenario}
              onScenarioChange={props.onScenarioChange}
              selectedHydrocarbon={props.selectedHydrocarbon}
              onHydrocarbonChange={props.onHydrocarbonChange}
              volume={props.volume}
              setVolume={props.setVolume}
              fillPercent={props.fillPercent}
              setFillPercent={props.setFillPercent}
              pressure={props.pressure}
              setPressure={props.setPressure}
              temp={props.temp}
              setTemp={props.setTemp}
              ambientTemp={props.ambientTemp}
              setAmbientTemp={props.setAmbientTemp}
              humidity={props.humidity}
              setHumidity={props.setHumidity}
              windSpeed={props.windSpeed}
              setWindSpeed={props.setWindSpeed}
              windDirection={props.windDirection}
              setWindDirection={props.setWindDirection}
              result={props.result}
              onReset={props.onReset}
            />
          </div>
        </aside>

        <main className={`ids-panel ids-panel-center ${mobilePanel !== 'map' ? 'ids-panel-hidden-mobile' : ''}`}>
          <div className="ids-panel-body ids-panel-body-flush" style={{ position: 'relative', height: '100%' }}>
            <div className="ids-map-toolbar">
              <div className="ids-layer-chips">
                <button type="button" className={`ids-layer-chip ${layers.blast ? 'ids-layer-chip-active' : ''}`} onClick={() => toggleLayer('blast')}>
                  Blast & plume
                </button>
                <button type="button" className={`ids-layer-chip ${layers.thermal ? 'ids-layer-chip-active' : ''}`} onClick={() => toggleLayer('thermal')}>
                  Thermal contours
                </button>
                <button type="button" className={`ids-layer-chip ${layers.fragment ? 'ids-layer-chip-active' : ''}`} onClick={() => toggleLayer('fragment')}>
                  Fragment throw
                </button>
              </div>
              <div className="ids-wind-compass" title={`Wind ${props.windSpeed} km/h @ ${props.windDirection}° (Shift+Click map to relocate)`}>
                <div className="ids-wind-arrow" style={{ transform: `rotate(${props.windDirection}deg)` }} />
              </div>
            </div>
            <ErrorBoundary
              scope="dashboard-map"
              fallbackTitle="3D GIS Map could not initialize (WebGL unavailable)"
              compact
            >
              <Suspense
                fallback={
                  <div className="flex items-center justify-center h-full min-h-[320px] bg-slate-950 text-slate-400 text-xs font-mono">
                    Loading 3D GIS Consequence Canvas...
                  </div>
                }
              >
                <RiskMap
                  result={props.result}
                  selectedScenario={props.selectedScenario}
                  selectedRegion={props.selectedRegion}
                  darkMode={props.darkMode}
                  onSelectRegion={props.onRegionChange}
                  onCustomCoordsChange={props.onCustomCoordsChange}
                  layers={layers}
                  windDirection={props.windDirection}
                  windSpeedKph={props.windSpeed}
                  ambientTemp={props.ambientTemp}
                  humidity={props.humidity}
                  embedded
                />
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>

        <aside className={`ids-panel ids-panel-right ${mobilePanel !== 'analytics' ? 'ids-panel-hidden-mobile' : ''}`}>
          <div className="ids-panel-header">
            <h2 className="ids-panel-title">Analytics & guidance</h2>
          </div>
          <AnalyticsPanel
            result={props.result}
            selectedScenario={props.selectedScenario}
            selectedHydrocarbon={props.selectedHydrocarbon}
            selectedRegion={props.selectedRegion}
            volume={props.volume}
            fillPercent={props.fillPercent}
            pressure={props.pressure}
            temp={props.temp}
            yieldPercent={props.yieldPercent}
            ambientTemp={props.ambientTemp}
            humidity={props.humidity}
          />
        </aside>
      </div>
      <SystemHealthModal isOpen={healthOpen} onClose={() => setHealthOpen(false)} />
      <ScenarioLibraryModal
        isOpen={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        currentState={{
          region: props.selectedRegion,
          isCustomCoords: Boolean(props.isCustomCoords),
          scenario: props.selectedScenario,
          hydrocarbon: props.selectedHydrocarbon,
          volume: props.volume,
          fillPercent: props.fillPercent,
          pressure: props.pressure,
          temp: props.temp,
          yieldPercent: props.yieldPercent,
          ambientTemp: props.ambientTemp,
          humidity: props.humidity,
          windSpeed: props.windSpeed,
          windDirection: props.windDirection,
          unitSystem: props.unitSystem,
        }}
        onLoadScenario={props.onLoadSavedScenario}
      />
      <PrintableDossier
        region={props.selectedRegion}
        scenario={props.selectedScenario}
        hydrocarbon={props.selectedHydrocarbon}
        result={props.result}
        volume={props.volume}
        fillPercent={props.fillPercent}
        pressure={props.pressure}
        temp={props.temp}
        ambientTemp={props.ambientTemp}
        humidity={props.humidity}
        windSpeed={props.windSpeed}
        windDirection={props.windDirection}
        unitSystem={props.unitSystem}
      />
    </div>
  );
};

export default DashboardShell;
