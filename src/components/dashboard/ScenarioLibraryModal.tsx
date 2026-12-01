import React, { useEffect, useState } from 'react';
import { Bookmark, FolderOpen, Plus, Trash2, X } from 'lucide-react';
import type { IndianRegion, ScenarioPreset, Hydrocarbon, UnitSystem } from '../../types/physics';
import {
  deleteSavedScenario,
  loadSavedScenarios,
  saveNamedScenario,
  type SavedScenarioRecord,
} from '../../utils/scenarioLibrary';

interface ScenarioLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentState: {
    region: IndianRegion;
    isCustomCoords: boolean;
    scenario: ScenarioPreset;
    hydrocarbon: Hydrocarbon;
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
  };
  onLoadScenario: (record: SavedScenarioRecord) => void;
}

export const ScenarioLibraryModal: React.FC<ScenarioLibraryModalProps> = ({
  isOpen,
  onClose,
  currentState,
  onLoadScenario,
}) => {
  const [records, setRecords] = useState<SavedScenarioRecord[]>([]);
  const [studyName, setStudyName] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setRecords(loadSavedScenarios());
    setStudyName(`${currentState.region.name} — ${currentState.scenario.type}`);
  }, [isOpen, currentState.region.name, currentState.scenario.type]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = saveNamedScenario({
      name: studyName.trim() || `${currentState.region.name} Study`,
      regionId: currentState.region.id,
      customCoords: currentState.isCustomCoords
        ? { lat: currentState.region.lat, lng: currentState.region.lng }
        : null,
      scenarioId: currentState.scenario.id,
      materialId: currentState.hydrocarbon.id,
      volume: currentState.volume,
      fillPercent: currentState.fillPercent,
      pressure: currentState.pressure,
      temp: currentState.temp,
      yieldPercent: currentState.yieldPercent,
      ambientTemp: currentState.ambientTemp,
      humidity: currentState.humidity,
      windSpeed: currentState.windSpeed,
      windDirection: currentState.windDirection,
      unitSystem: currentState.unitSystem,
    });
    setRecords(updated);
  };

  const handleDelete = (id: string) => {
    setRecords(deleteSavedScenario(id));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scenario-library-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-700/80 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-amber-400" />
            <h2 id="scenario-library-title" className="text-sm font-semibold">
              Saved QRA Scenario Library
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close scenario library"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 text-xs">
          <form onSubmit={handleSave} className="flex gap-2">
            <label htmlFor="study-name-input" className="sr-only">
              Scenario study name
            </label>
            <input
              id="study-name-input"
              type="text"
              maxLength={80}
              value={studyName}
              onChange={(e) => setStudyName(e.target.value)}
              placeholder="Name this consequence study..."
              className="flex-1 rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-amber-400 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Save current
            </button>
          </form>

          <div className="max-h-72 overflow-y-auto space-y-2">
            {records.length === 0 ? (
              <p className="text-center text-slate-400 py-6 font-mono">
                No saved scenarios yet. Save the active simulation above for rapid emergency drills.
              </p>
            ) : (
              records.map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-100 truncate">{rec.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono truncate">
                      {rec.scenarioId} · {rec.materialId} · {rec.volume}m³ · {rec.pressure}bar ·{' '}
                      {new Date(rec.savedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadScenario(rec);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium hover:bg-slate-700"
                    >
                      <FolderOpen className="w-3 h-3 text-amber-400" /> Load
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(rec.id)}
                      aria-label={`Delete ${rec.name}`}
                      className="p-1.5 rounded border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
