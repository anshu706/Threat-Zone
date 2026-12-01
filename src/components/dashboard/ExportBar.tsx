import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Copy, Download, FileSpreadsheet, Globe, Link2, Printer } from 'lucide-react';
import type { Hydrocarbon, IndianRegion, ScenarioPreset, SimulationResult } from '../../types/physics';
import { copyScenarioSummary, copyScenarioUrl } from '../../utils/exportScenario';
import { buildDecayCsv, buildHazardGeoJson, buildHazardKml, downloadTextFile } from '../../utils/gisExport';

interface ExportBarProps {
  result: SimulationResult;
  selectedScenario: ScenarioPreset;
  selectedRegion: IndianRegion;
  selectedHydrocarbon: Hydrocarbon;
  ambientTemp: number;
  humidity: number;
  params: Record<string, number | string>;
  onOpenLibrary?: () => void;
}

export const ExportBar: React.FC<ExportBarProps> = ({
  result,
  selectedScenario,
  selectedRegion,
  selectedHydrocarbon,
  ambientTemp,
  humidity,
  params,
  onOpenLibrary,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2200);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const slug = `${selectedRegion.id}-${selectedScenario.id}`.replace(/[^a-z0-9-_]/gi, '-').toLowerCase();

  const handleCopy = async () => {
    try {
      await copyScenarioSummary(result, selectedScenario, selectedRegion);
      notify('Summary copied');
    } catch {
      notify('Copy unavailable');
    }
  };

  const handleUrl = async () => {
    try {
      await copyScenarioUrl({ regionId: selectedRegion.id, scenarioId: selectedScenario.id, ...params });
      notify('Share URL copied');
    } catch {
      notify('Share URL failed');
    }
  };

  const handleGeoJson = () => {
    const geojson = buildHazardGeoJson(result, selectedScenario, selectedRegion, selectedHydrocarbon);
    downloadTextFile(JSON.stringify(geojson, null, 2), `${slug}.geojson`, 'application/geo+json');
    setMenuOpen(false);
    notify('GeoJSON exported');
  };

  const handleKml = () => {
    const kml = buildHazardKml(result, selectedScenario, selectedRegion);
    downloadTextFile(kml, `${slug}.kml`, 'application/vnd.google-earth.kml+xml');
    setMenuOpen(false);
    notify('KML exported');
  };

  const handleCsv = () => {
    const csv = buildDecayCsv(result, selectedScenario, selectedRegion, ambientTemp, humidity);
    downloadTextFile(csv, `${slug}-decay.csv`, 'text/csv;charset=utf-8');
    setMenuOpen(false);
    notify('CSV exported');
  };

  return (
    <div className="relative flex items-center gap-1.5" ref={menuRef}>
      {statusMessage && (
        <span
          role="status"
          aria-live="polite"
          className="hidden md:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
        >
          {statusMessage}
        </span>
      )}

      {onOpenLibrary && (
        <button
          type="button"
          className="ids-btn ids-btn-icon"
          onClick={onOpenLibrary}
          title="Saved scenarios library"
          aria-label="Open saved scenarios library"
        >
          <Bookmark className="w-3.5 h-3.5" />
        </button>
      )}

      <button
        type="button"
        className="ids-btn ids-btn-icon"
        onClick={handleCopy}
        title="Copy summary"
        aria-label="Copy scenario summary"
      >
        <Copy className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        className="ids-btn ids-btn-icon"
        onClick={handleUrl}
        title="Copy share link"
        aria-label="Copy shareable scenario link"
      >
        <Link2 className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        className="ids-btn ids-btn-icon"
        onClick={() => setMenuOpen((o) => !o)}
        title="Export GIS / CSV artifacts"
        aria-label="Export GIS and CSV files"
        aria-expanded={menuOpen}
        aria-haspopup="menu"
      >
        <Download className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        className="ids-btn ids-btn-icon"
        onClick={() => window.print()}
        title="Print / PDF Dossier"
        aria-label="Print or save PDF dossier"
      >
        <Printer className="w-3.5 h-3.5" />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1.5 w-48 rounded-lg border border-slate-700 bg-slate-900 shadow-xl py-1 z-40 text-xs"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleGeoJson}
            className="w-full flex items-center gap-2 px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>Export GeoJSON (.geojson)</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleKml}
            className="w-full flex items-center gap-2 px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
          >
            <Globe className="w-3.5 h-3.5 text-sky-400" />
            <span>Export Google Earth (.kml)</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleCsv}
            className="w-full flex items-center gap-2 px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export Decay Table (.csv)</span>
          </button>
        </div>
      )}
    </div>
  );
};
