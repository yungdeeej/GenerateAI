import React, { useState, useMemo } from 'react';
import { BRANDS } from '../config/brands.js';

export default function ProgramSelector({ collegeId, value, onChange }) {
  const [search, setSearch] = useState('');
  const programs = collegeId ? (BRANDS[collegeId]?.programs || []) : [];

  const filtered = useMemo(() => {
    if (!search) return programs;
    return programs.filter(p => p.toLowerCase().includes(search.toLowerCase()));
  }, [programs, search]);

  return (
    <div>
      <label className="label">Program</label>
      {programs.length > 5 && (
        <input
          type="text"
          placeholder="Search programs..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field mb-2 text-sm"
        />
      )}
      <select
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        className="input-field"
        disabled={!collegeId}
      >
        <option value="">{collegeId ? 'Select a program...' : 'Select a college first'}</option>
        {filtered.map(p => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>
    </div>
  );
}
