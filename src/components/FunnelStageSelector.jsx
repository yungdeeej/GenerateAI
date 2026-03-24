import React from 'react';
import { FUNNEL_STAGES } from '../config/brands.js';

export default function FunnelStageSelector({ value, onChange }) {
  return (
    <div>
      <label className="label">Funnel Stage</label>
      <div className="grid grid-cols-2 gap-2">
        {FUNNEL_STAGES.map(stage => (
          <button
            key={stage.value}
            type="button"
            onClick={() => onChange(stage.value)}
            className={`p-3 rounded-lg border text-left transition-all ${
              value === stage.value
                ? 'border-accent bg-accent-glow shadow-[0_0_15px_rgba(99,102,241,0.15)]'
                : 'border-border bg-surface-raised hover:border-text-muted'
            }`}
          >
            <div className={`text-sm font-semibold font-display ${value === stage.value ? 'text-accent' : 'text-text-primary'}`}>
              {stage.label}
            </div>
            <div className="text-xs text-text-muted mt-1 leading-tight">{stage.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
