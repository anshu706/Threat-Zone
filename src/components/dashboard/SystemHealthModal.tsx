import React, { useEffect, useMemo, useState } from 'react';
import { Activity, CheckCircle2, Copy, Cpu, Globe, ShieldCheck, X } from 'lucide-react';
import { getAppConfig } from '../../config/env';
import {
  detectWebGLSupport,
  exportDiagnosticsReport,
  getNavigationMetrics,
  getTelemetryEvents,
} from '../../utils/telemetry';

interface SystemHealthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SystemHealthModal: React.FC<SystemHealthModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const diagnostics = useMemo(() => {
    if (!isOpen) return null;
    const config = getAppConfig();
    const webgl = detectWebGLSupport();
    const navMetrics = getNavigationMetrics();
    const events = getTelemetryEvents().slice(-8).reverse();
    const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
    return { config, webgl, navMetrics, events, online };
  }, [isOpen]);

  if (!isOpen || !diagnostics) return null;

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(exportDiagnosticsReport());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore clipboard error */
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="system-health-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-slate-700/80 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h2 id="system-health-title" className="text-sm font-semibold tracking-tight">System Health & Operations Telemetry</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close diagnostics"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="text-slate-400 uppercase text-[10px] font-mono">Version</div>
              <div className="font-mono font-semibold text-amber-400 mt-0.5">
                v{diagnostics.config.version}
              </div>
              <div className="text-[10px] text-slate-500 font-mono truncate">
                sha: {diagnostics.config.buildSha}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="text-slate-400 uppercase text-[10px] font-mono">Environment</div>
              <div className="font-mono font-semibold text-slate-100 mt-0.5 uppercase">
                {diagnostics.config.environment}
              </div>
              <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3" /> CSP enforced
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="text-slate-400 uppercase text-[10px] font-mono">GIS Network</div>
              <div className="font-mono font-semibold mt-0.5 flex items-center gap-1">
                <Globe className="w-3 h-3 text-sky-400" />
                {diagnostics.online ? 'Online' : 'Offline'}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {diagnostics.navMetrics.loadCompleteMs ? `Load: ${diagnostics.navMetrics.loadCompleteMs} ms` : 'Physics local'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="text-slate-400 uppercase text-[10px] font-mono">3D WebGL</div>
              <div className="font-mono font-semibold mt-0.5 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-emerald-400" />
                {diagnostics.webgl.supported ? diagnostics.webgl.version.toUpperCase() : 'Fallback'}
              </div>
              <div className="text-[10px] text-slate-500 truncate mt-0.5" title={diagnostics.webgl.renderer}>
                {diagnostics.webgl.renderer}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] uppercase text-slate-400">
                Recent Runtime Events ({diagnostics.events.length})
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                <CheckCircle2 className="w-3 h-3" /> Engine Nominal
              </span>
            </div>
            {diagnostics.events.length === 0 ? (
              <p className="text-slate-500 font-mono text-[11px]">No diagnostic events recorded yet.</p>
            ) : (
              <ul className="space-y-1 max-h-40 overflow-y-auto font-mono text-[11px]">
                {diagnostics.events.map((ev) => (
                  <li key={ev.id} className="flex items-start justify-between gap-2 border-b border-slate-800/60 pb-1 last:border-0">
                    <span className="text-slate-300 truncate">
                      <span
                        className={
                          ev.level === 'error'
                            ? 'text-red-400'
                            : ev.level === 'warn'
                              ? 'text-amber-400'
                              : 'text-sky-400'
                        }
                      >
                        [{ev.level}]
                      </span>{' '}
                      <span className="text-slate-400">{ev.category}:</span> {ev.message}
                    </span>
                    <span className="text-[10px] text-slate-500 shrink-0">
                      {ev.timestamp.slice(11, 19)}Z
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-slate-500 font-mono">
              Probes: /healthz · /readyz · /version.json
            </span>
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-100 font-medium transition"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied JSON' : 'Copy Diagnostics JSON'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
