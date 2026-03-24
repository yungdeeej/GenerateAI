import React from 'react';
import BrandSelector from './BrandSelector.jsx';
import ProgramSelector from './ProgramSelector.jsx';
import FunnelStageSelector from './FunnelStageSelector.jsx';
import AdFormatSelector from './AdFormatSelector.jsx';
import ReferenceAdPicker from './ReferenceAdPicker.jsx';
import InsightsBanner from './InsightsBanner.jsx';

export default function GenerationForm({ form, setForm, onGenerate, generating }) {
  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <div className="space-y-6">
      <BrandSelector value={form.collegeId} onChange={v => { update('collegeId', v); update('program', ''); }} />
      <ProgramSelector collegeId={form.collegeId} value={form.program} onChange={v => update('program', v)} />

      <InsightsBanner collegeId={form.collegeId} program={form.program} />

      <FunnelStageSelector value={form.funnelStage} onChange={v => update('funnelStage', v)} />
      <AdFormatSelector value={form.adFormat} onChange={v => update('adFormat', v)} />

      <ReferenceAdPicker
        collegeId={form.collegeId}
        selected={form.referenceAdIds}
        onChange={v => update('referenceAdIds', v)}
      />

      <div>
        <label className="label">Additional Context</label>
        <textarea
          value={form.additionalContext}
          onChange={e => update('additionalContext', e.target.value)}
          placeholder="Optional: specific angles to try, things to avoid, seasonal context, etc."
          className="input-field min-h-[80px] resize-y"
          rows={3}
        />
      </div>

      <button
        onClick={onGenerate}
        disabled={generating || !form.collegeId || !form.program || !form.funnelStage || !form.adFormat}
        className="btn-primary w-full text-center flex items-center justify-center gap-2"
      >
        {generating ? (
          <>
            <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            Generating...
          </>
        ) : (
          'Generate Ad Package →'
        )}
      </button>
    </div>
  );
}
