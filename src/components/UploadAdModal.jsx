import React, { useState, useRef } from 'react';
import BrandSelector from './BrandSelector.jsx';
import ProgramSelector from './ProgramSelector.jsx';

export default function UploadAdModal({ open, onClose, onUploaded }) {
  const [form, setForm] = useState({
    collegeId: '', program: '', headline: '', primaryText: '', cta: '',
    ctr: '', cpl: '', performanceTag: 'medium', notes: '',
  });
  const [imageData, setImageData] = useState(null);
  const [imageMime, setImageMime] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  if (!open) return null;

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Only PNG, JPG, and WEBP files are accepted');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Max file size is 10MB');
      return;
    }

    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      setImageData(reader.result);
      setImageMime(file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const dt = new DataTransfer();
      dt.items.add(file);
      fileRef.current.files = dt.files;
      handleFile({ target: { files: [file] } });
    }
  };

  const handleSubmit = async () => {
    if (!form.collegeId || !form.program) {
      setError('College and program are required');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...form,
          imageData, imageMime,
          ctr: form.ctr ? parseFloat(form.ctr) : null,
          cpl: form.cpl ? parseFloat(form.cpl) : null,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Upload failed');
      onUploaded?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="card-raised w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg">Upload Reference Ad</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary text-xl">&times;</button>
        </div>

        {error && <div className="bg-error/10 text-error text-sm rounded-lg p-3">{error}</div>}

        <BrandSelector value={form.collegeId} onChange={v => { update('collegeId', v); update('program', ''); }} />
        <ProgramSelector collegeId={form.collegeId} value={form.program} onChange={v => update('program', v)} />

        <div
          className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-accent transition-colors"
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={() => fileRef.current?.click()}
        >
          {imageData ? (
            <img src={imageData} alt="Preview" className="max-h-32 mx-auto rounded" />
          ) : (
            <span className="text-text-muted text-sm">Drop image here or click to upload (PNG, JPG, WEBP — max 10MB)</span>
          )}
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} className="hidden" />
        </div>

        <input value={form.headline} onChange={e => update('headline', e.target.value)} placeholder="Headline" className="input-field" />
        <textarea value={form.primaryText} onChange={e => update('primaryText', e.target.value)} placeholder="Primary Text" className="input-field" rows={2} />
        <input value={form.cta} onChange={e => update('cta', e.target.value)} placeholder="CTA" className="input-field" />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">CTR (%)</label>
            <input type="number" step="0.1" value={form.ctr} onChange={e => update('ctr', e.target.value)} className="input-field" placeholder="e.g. 2.4" />
          </div>
          <div>
            <label className="label">CPL ($CAD)</label>
            <input type="number" step="0.01" value={form.cpl} onChange={e => update('cpl', e.target.value)} className="input-field" placeholder="e.g. 15.50" />
          </div>
        </div>

        <div>
          <label className="label">Performance</label>
          <div className="flex gap-3">
            {['high', 'medium', 'low'].map(tag => (
              <label key={tag} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio" name="perf" value={tag}
                  checked={form.performanceTag === tag}
                  onChange={() => update('performanceTag', tag)}
                  className="accent-accent"
                />
                <span className={`capitalize ${tag === 'high' ? 'text-success' : tag === 'low' ? 'text-error' : 'text-warning'}`}>{tag}</span>
              </label>
            ))}
          </div>
        </div>

        <textarea value={form.notes} onChange={e => update('notes', e.target.value)} placeholder="Notes (optional)" className="input-field" rows={2} />

        <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Uploading...' : 'Upload Ad'}
        </button>
      </div>
    </div>
  );
}
