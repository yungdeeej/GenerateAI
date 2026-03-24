import React, { useState, useEffect } from 'react';

export default function ReferenceAdPicker({ collegeId, selected, onChange }) {
  const [ads, setAds] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!collegeId) { setAds([]); return; }
    fetch(`/api/uploads?collegeId=${collegeId}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(setAds)
      .catch(() => setAds([]));
  }, [collegeId]);

  if (ads.length === 0) return null;

  const toggle = (id) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id));
    } else if (selected.length < 5) {
      onChange([...selected, id]);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-left"
      >
        <span className="label mb-0">Reference Ads ({selected.length}/5)</span>
        <span className="text-text-muted text-xs">{open ? 'Collapse' : 'Expand'}</span>
      </button>
      {open && (
        <div className="grid grid-cols-2 gap-2 mt-3 max-h-60 overflow-y-auto pr-1">
          {ads.map(ad => (
            <button
              key={ad.id}
              type="button"
              onClick={() => toggle(ad.id)}
              className={`p-2 rounded-lg border text-left text-xs transition-all ${
                selected.includes(ad.id)
                  ? 'border-accent bg-accent-glow'
                  : 'border-border bg-surface-raised opacity-60 hover:opacity-100'
              }`}
            >
              <div className="font-semibold text-text-primary truncate">{ad.headline || 'No headline'}</div>
              <div className="text-text-muted mt-1">
                {ad.ctr && <span className="text-success">CTR: {ad.ctr}%</span>}
                {ad.cpl && <span className="ml-2">CPL: ${ad.cpl}</span>}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
