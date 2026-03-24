import React from 'react';
import { AD_FORMATS } from '../config/brands.js';

export default function AdFormatSelector({ value, onChange }) {
  return (
    <div>
      <label className="label">Ad Format</label>
      <div className="grid grid-cols-2 gap-2">
        {AD_FORMATS.map(format => (
          <button
            key={format.value}
            type="button"
            onClick={() => onChange(format.value)}
            className={`p-3 rounded-lg border text-left transition-all ${
              value === format.value
                ? 'border-accent bg-accent-glow shadow-[0_0_15px_rgba(99,102,241,0.15)]'
                : 'border-border bg-surface-raised hover:border-text-muted'
            }`}
          >
            <div className={`text-sm font-semibold font-display ${value === format.value ? 'text-accent' : 'text-text-primary'}`}>
              {format.label}
            </div>
            <div className="text-xs text-text-muted mt-1 leading-tight">{format.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
