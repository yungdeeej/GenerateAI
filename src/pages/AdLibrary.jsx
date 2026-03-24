import React, { useState, useEffect, useCallback } from 'react';
import { BRANDS } from '../config/brands.js';
import UploadAdModal from '../components/UploadAdModal.jsx';

export default function AdLibrary({ user }) {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [filters, setFilters] = useState({ collegeId: '', program: '', performanceTag: '', search: '' });

  const fetchAds = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.collegeId) params.set('collegeId', filters.collegeId);
      if (filters.program) params.set('program', filters.program);
      const res = await fetch(`/api/uploads?${params}`, { credentials: 'include' });
      if (res.ok) setAds(await res.json());
    } catch (err) {
      console.error('Fetch ads error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters.collegeId, filters.program]);

  useEffect(() => { fetchAds(); }, [fetchAds]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this ad?')) return;
    try {
      await fetch(`/api/uploads/${id}`, { method: 'DELETE', credentials: 'include' });
      setAds(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const ctrColor = (ctr) => {
    if (!ctr) return 'text-text-muted';
    if (ctr >= 2) return 'text-success';
    if (ctr >= 1) return 'text-warning';
    return 'text-error';
  };

  let filteredAds = ads;
  if (filters.performanceTag) {
    filteredAds = filteredAds.filter(a => a.performance_tag === filters.performanceTag);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    filteredAds = filteredAds.filter(a =>
      (a.headline || '').toLowerCase().includes(q) ||
      (a.primary_text || '').toLowerCase().includes(q) ||
      a.program.toLowerCase().includes(q)
    );
  }

  const programs = filters.collegeId ? (BRANDS[filters.collegeId]?.programs || []) : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-xl">Ad Library</h1>
        <button onClick={() => setModalOpen(true)} className="btn-primary">Upload Ad</button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={filters.collegeId}
          onChange={e => setFilters(prev => ({ ...prev, collegeId: e.target.value, program: '' }))}
          className="input-field w-auto"
        >
          <option value="">All Colleges</option>
          {Object.entries(BRANDS).map(([id, b]) => (
            <option key={id} value={id}>{b.label}</option>
          ))}
        </select>

        {programs.length > 0 && (
          <select
            value={filters.program}
            onChange={e => setFilters(prev => ({ ...prev, program: e.target.value }))}
            className="input-field w-auto"
          >
            <option value="">All Programs</option>
            {programs.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        )}

        <select
          value={filters.performanceTag}
          onChange={e => setFilters(prev => ({ ...prev, performanceTag: e.target.value }))}
          className="input-field w-auto"
        >
          <option value="">All Performance</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <input
          type="text"
          placeholder="Search..."
          value={filters.search}
          onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
          className="input-field w-auto flex-1 min-w-[200px]"
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-12 text-text-muted">Loading...</div>
      ) : filteredAds.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-text-muted text-4xl mb-3">&#128203;</div>
          <p className="text-text-secondary">No ads uploaded yet. Upload your first reference ad to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAds.map(ad => (
            <div
              key={ad.id}
              className="card p-4 cursor-pointer hover:border-text-muted transition-colors"
              onClick={() => setExpandedId(expandedId === ad.id ? null : ad.id)}
            >
              {ad.image_mime && (
                <div className="h-32 bg-surface-raised rounded-lg mb-3 overflow-hidden flex items-center justify-center text-text-muted text-xs">
                  Image uploaded
                </div>
              )}

              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs bg-surface-raised px-2 py-0.5 rounded text-text-secondary">
                  {BRANDS[ad.college_id]?.label || ad.college_id}
                </span>
                <span className="text-xs text-text-muted">{ad.program}</span>
              </div>

              <div className="flex items-center gap-3 mb-2">
                {ad.ctr != null && (
                  <span className={`text-xs font-semibold ${ctrColor(Number(ad.ctr))}`}>
                    CTR: {Number(ad.ctr).toFixed(1)}%
                  </span>
                )}
                {ad.cpl != null && (
                  <span className="text-xs text-text-secondary">CPL: ${Number(ad.cpl).toFixed(0)}</span>
                )}
                {ad.performance_tag && (
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                    ad.performance_tag === 'high' ? 'bg-success/20 text-success' :
                    ad.performance_tag === 'low' ? 'bg-error/20 text-error' :
                    'bg-warning/20 text-warning'
                  }`}>
                    {ad.performance_tag}
                  </span>
                )}
              </div>

              <div className="text-sm text-text-primary truncate">{ad.headline || 'No headline'}</div>

              {expandedId === ad.id && (
                <div className="mt-3 pt-3 border-t border-border space-y-2 text-sm">
                  {ad.primary_text && <p className="text-text-secondary">{ad.primary_text}</p>}
                  {ad.cta && <p className="text-text-muted">CTA: {ad.cta}</p>}
                  {ad.notes && <p className="text-text-muted italic">{ad.notes}</p>}
                  {(user.role === 'admin' || ad.user_id === user.id) && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(ad.id); }}
                      className="text-error text-xs hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <UploadAdModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onUploaded={fetchAds}
      />
    </div>
  );
}
