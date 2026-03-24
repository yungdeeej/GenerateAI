import React, { useState, useEffect } from 'react';

export default function InsightsBanner({ collegeId, program }) {
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    if (!collegeId || !program) { setInsights(null); return; }
    fetch(`/api/insights?collegeId=${collegeId}&program=${encodeURIComponent(program)}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then(setInsights)
      .catch(() => setInsights(null));
  }, [collegeId, program]);

  if (!insights) return null;

  return (
    <div className="bg-accent-glow border border-accent/30 rounded-lg p-4">
      <div className="text-xs uppercase tracking-wider text-accent font-semibold mb-2">What's Working</div>
      <div className="flex flex-wrap gap-4 text-sm">
        {insights.avg_ctr && (
          <span className="text-text-primary">
            Avg CTR: <span className="text-success font-semibold">{Number(insights.avg_ctr).toFixed(1)}%</span>
          </span>
        )}
        {insights.avg_cpl && (
          <span className="text-text-primary">
            Avg CPL: <span className="font-semibold">${Number(insights.avg_cpl).toFixed(0)}</span>
          </span>
        )}
        {insights.upload_count && (
          <span className="text-text-secondary">{insights.upload_count} ads analyzed</span>
        )}
      </div>
      {insights.top_hooks && insights.top_hooks.length > 0 && (
        <div className="mt-2 text-xs text-text-secondary">
          Top hooks: {insights.top_hooks.join(' | ')}
        </div>
      )}
    </div>
  );
}
