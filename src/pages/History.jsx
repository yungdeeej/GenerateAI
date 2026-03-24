import React, { useState, useEffect } from 'react';
import { BRANDS, FUNNEL_STAGES, AD_FORMATS } from '../config/brands.js';
import AdPackageCard from '../components/AdPackageCard.jsx';

export default function History({ user }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [activeVariant, setActiveVariant] = useState({});

  useEffect(() => {
    fetch('/api/history', { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(setHistory)
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-CA', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-text-muted">Loading...</div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <h1 className="font-display font-bold text-xl mb-6">Generation History</h1>

      {history.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-text-muted text-4xl mb-3">&#128337;</div>
          <p className="text-text-secondary">No generated ad packages yet. Head to the Dashboard to create your first one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map(ad => {
            const brand = BRANDS[ad.college_id];
            const funnel = FUNNEL_STAGES.find(f => f.value === ad.funnel_stage);
            const format = AD_FORMATS.find(f => f.value === ad.ad_format);
            const variants = ad.variants || [];
            const variantIdx = activeVariant[ad.id] || 0;
            const isExpanded = expandedId === ad.id;

            return (
              <div key={ad.id} className="card">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : ad.id)}
                  className="w-full p-4 flex flex-wrap items-center gap-3 text-left"
                >
                  <span className="text-xs text-text-muted">{formatDate(ad.created_at)}</span>
                  <span className="text-sm font-semibold text-text-primary">
                    {brand?.label || ad.college_id}
                  </span>
                  <span className="text-xs text-text-secondary">{ad.program}</span>
                  <span className="text-xs bg-surface-raised px-2 py-0.5 rounded text-text-muted">
                    {format?.label || ad.ad_format}
                  </span>
                  <span className="text-xs bg-surface-raised px-2 py-0.5 rounded text-text-muted">
                    {funnel?.label || ad.funnel_stage}
                  </span>
                  <span className="text-xs text-accent ml-auto">
                    {variants.length} variants
                  </span>
                  {ad.user_name && user.role === 'admin' && (
                    <span className="text-xs text-text-muted">by {ad.user_name}</span>
                  )}
                </button>

                {isExpanded && variants.length > 0 && (
                  <div className="px-4 pb-4">
                    <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
                      {variants.map((v, i) => (
                        <button
                          key={i}
                          onClick={() => setActiveVariant(prev => ({ ...prev, [ad.id]: i }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                            variantIdx === i
                              ? 'bg-accent text-white'
                              : 'bg-surface-raised text-text-secondary border border-border'
                          }`}
                        >
                          V{i + 1}: {v.angle}
                        </button>
                      ))}
                    </div>

                    <AdPackageCard
                      variant={variants[variantIdx]}
                      index={variantIdx}
                      adFormat={ad.ad_format}
                      adId={ad.id}
                    />

                    <div className="mt-4 flex gap-3">
                      <a
                        href={`/api/export/${ad.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary text-sm py-2"
                      >
                        Export ZIP
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
