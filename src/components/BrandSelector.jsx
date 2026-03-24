import React from 'react';
import { BRANDS } from '../config/brands.js';

export default function BrandSelector({ value, onChange }) {
  const groups = {};
  Object.entries(BRANDS).forEach(([id, brand]) => {
    if (!groups[brand.group]) groups[brand.group] = [];
    groups[brand.group].push({ id, ...brand });
  });

  return (
    <div>
      <label className="label">College</label>
      <select
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        className="input-field"
      >
        <option value="">Select a college...</option>
        {Object.entries(groups).map(([group, brands]) => (
          <optgroup key={group} label={group}>
            {brands.map(b => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
