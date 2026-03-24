import React, { useState } from 'react';
import { META_LIMITS } from '../config/brands.js';

export default function CopyField({ label, value, limitKey }) {
  const [copied, setCopied] = useState(false);
  const limit = limitKey ? META_LIMITS[limitKey] : null;
  const len = value?.length || 0;
  const overLimit = limit && len > limit;
  const nearLimit = limitKey === 'primaryText' && len > limit;

  const copy = () => {
    navigator.clipboard.writeText(value || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-text-secondary font-semibold">{label}</span>
        <div className="flex items-center gap-2">
          {limit && (
            <span className={`text-xs ${overLimit ? (limitKey === 'primaryText' ? 'text-warning' : 'text-error') : 'text-text-muted'}`}>
              {len}/{limit}
            </span>
          )}
          <button
            onClick={copy}
            className="text-xs text-text-muted hover:text-accent transition-colors"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
      <div className={`bg-surface-raised rounded-lg p-3 text-sm ${overLimit && limitKey !== 'primaryText' ? 'ring-1 ring-error' : ''} ${nearLimit ? 'ring-1 ring-warning' : ''}`}>
        {value || <span className="text-text-muted italic">Empty</span>}
      </div>
    </div>
  );
}
