import React from 'react';

export type ExplosionModel = 'VCE' | 'BLEVE' | 'JET_FIRE' | 'POOL_FIRE';

interface ModelToggleProps {
  value: ExplosionModel;
  onChange: (model: ExplosionModel) => void;
}

const MODELS: Array<{ id: ExplosionModel; label: string }> = [
  { id: 'VCE', label: 'VCE' },
  { id: 'BLEVE', label: 'BLEVE' },
  { id: 'JET_FIRE', label: 'Jet' },
  { id: 'POOL_FIRE', label: 'Pool' },
];

export const ModelToggle: React.FC<ModelToggleProps> = ({ value, onChange }) => (
  <div className="ids-segment" role="group" aria-label="Hazard consequence model">
    {MODELS.map((m) => (
      <button
        key={m.id}
        type="button"
        className={`ids-segment-btn ${value === m.id ? 'ids-segment-btn-active' : ''}`}
        onClick={() => onChange(m.id)}
      >
        {m.label}
      </button>
    ))}
  </div>
);
