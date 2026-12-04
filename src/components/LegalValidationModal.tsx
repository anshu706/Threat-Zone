import React, { useEffect, useState } from 'react';
import { BookOpen, Scale, ShieldAlert, X } from 'lucide-react';

interface LegalValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'validation' | 'legal';
}

export const LegalValidationModal: React.FC<LegalValidationModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'validation',
}) => {
  const [tab, setTab] = useState<'validation' | 'legal'>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-validation-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <h2 id="legal-validation-title" className="text-sm font-semibold">
              Engineering Validation &amp; Legal Compliance
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close compliance dialog"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-slate-800 bg-slate-950/40 px-4 gap-4 text-xs">
          <button
            type="button"
            onClick={() => setTab('validation')}
            className={`inline-flex items-center gap-1.5 py-2.5 border-b-2 font-medium transition ${
              tab === 'validation'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Consequence Model Basis
          </button>
          <button
            type="button"
            onClick={() => setTab('legal')}
            className={`inline-flex items-center gap-1.5 py-2.5 border-b-2 font-medium transition ${
              tab === 'legal'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5" /> Disclaimer &amp; Zero-PII Privacy
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs text-slate-300 leading-relaxed max-h-[65vh] overflow-y-auto">
          {tab === 'validation' ? (
            <>
              <p>
                <strong>Reference Methodology:</strong> Threat Zone implements empirical process safety correlations from the{' '}
                <em>Center for Chemical Process Safety (CCPS)</em> guidelines, <em>Kinney &amp; Graham (1985)</em> side-on overpressure scaling, and <em>Buck (1981)</em> saturation vapor pressure equations for atmospheric humidity attenuation.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                <li>
                  <strong>VCE / Overpressure:</strong> TNT equivalent charge uses reference blast energy of <code>4.68 MJ/kg</code> and pneumatic gas expansion energy <code>P·V/(k-1)</code>.
                </li>
                <li>
                  <strong>BLEVE / Jet Fire / Pool Fire:</strong> Computes fireball/flame diameter, burn duration, surface emissive power (SEP), geometric view factor, and atmospheric transmissivity.
                </li>
                <li>
                  <strong>Wind Plume Envelope:</strong> Estimates downwind LFL dispersion reach and crosswind half-width from involved fuel mass, stoichiometric concentration, and wind velocity.
                </li>
                <li>
                  <strong>Automated Verification:</strong> Every build validates solver convergence, zone monotonicity, humidity attenuation, and boundary clamping via automated Vitest suites.
                </li>
              </ul>
            </>
          ) : (
            <>
              <p>
                <strong>Engineering Limitation of Liability:</strong> Threat Zone Enterprise is built for emergency pre-planning, consequence visualization, and safety training. It does <strong>not</strong> replace statutory site-specific Quantitative Risk Assessments (QRA), CFD modeling, HAZOP, or LOPA studies certified by licensed engineers under OISD, PESO, DISH, OSHA, or Seveso III frameworks.
              </p>
              <p>
                <strong>Zero-PII Architecture:</strong> All consequence calculations, URL hash sharing, GeoJSON/KML/CSV exports, and saved scenario libraries execute locally in your browser. No tracking cookies or user accounts are used.
              </p>
              <p>
                <strong>Network &amp; Air-Gapped Operation:</strong> Satellite and Tactical Dark basemaps request tiles over HTTPS from the configured Esri endpoint. Switching to <strong>Offline Grid</strong> mode operates with zero external network calls.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
