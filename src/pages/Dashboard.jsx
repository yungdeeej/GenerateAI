import React, { useState, useCallback } from 'react';
import GenerationForm from '../components/GenerationForm.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import AdPackageCard from '../components/AdPackageCard.jsx';

export default function Dashboard({ user }) {
  const [form, setForm] = useState({
    collegeId: '', program: '', funnelStage: '', adFormat: '',
    additionalContext: '', referenceAdIds: [],
  });
  const [generating, setGenerating] = useState(false);
  const [steps, setSteps] = useState([]);
  const [result, setResult] = useState(null);
  const [activeVariant, setActiveVariant] = useState(0);
  const [researchOpen, setResearchOpen] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    setSteps([]);
    setResult(null);
    setError('');
    setActiveVariant(0);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Generation failed');
      }

      const { generationId } = await res.json();

      // Connect to SSE stream
      const eventSource = new EventSource(`/api/generate/${generationId}/stream`);

      eventSource.onmessage = (e) => {
        const data = JSON.parse(e.data);
        setSteps(prev => {
          const existing = prev.findIndex(s => s.step === data.step && data.status !== 'progress');
          if (existing >= 0) {
            const updated = [...prev];
            updated[existing] = data;
            return updated;
          }
          return [...prev, data];
        });

        if (data.status === 'error') {
          setError(data.message);
          setGenerating(false);
          eventSource.close();
        }

        if (data.status === 'complete' && data.step === 5) {
          setResult(data.data);
          setGenerating(false);
          eventSource.close();
        }
      };

      eventSource.onerror = () => {
        if (generating) {
          setError('Connection lost. Check results in History.');
          setGenerating(false);
        }
        eventSource.close();
      };
    } catch (err) {
      setError(err.message);
      setGenerating(false);
    }
  }, [form]);

  const handleExport = () => {
    if (result?.generatedAdId) {
      window.open(`/api/export/${result.generatedAdId}`, '_blank');
    }
  };

  const handleVariantRegenerated = (index, newVariant) => {
    setResult(prev => {
      const updated = { ...prev };
      const variants = [...updated.variants];
      variants[index] = newVariant;
      updated.variants = variants;
      return updated;
    });
  };

  const variants = result?.variants || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Panel — Form */}
        <div className="lg:w-[420px] lg:flex-shrink-0">
          <div className="card p-6 sticky top-20">
            <h2 className="font-display font-bold text-lg mb-6">Generate Ad Package</h2>
            <GenerationForm
              form={form}
              setForm={setForm}
              onGenerate={handleGenerate}
              generating={generating}
            />
          </div>
        </div>

        {/* Right Panel — Results */}
        <div className="flex-1 min-w-0">
          {error && (
            <div className="bg-error/10 text-error rounded-lg p-4 mb-4">
              {error}
              <button onClick={() => setError('')} className="ml-3 underline text-sm">Dismiss</button>
            </div>
          )}

          {steps.length > 0 && generating && (
            <ProgressSteps steps={steps} />
          )}

          {!result && !generating && steps.length === 0 && (
            <div className="card p-12 text-center">
              <div className="text-text-muted text-6xl mb-4">&#9889;</div>
              <h3 className="font-display font-semibold text-lg text-text-secondary">Ready to Generate</h3>
              <p className="text-text-muted text-sm mt-2">Select a college and program, then generate your first ad package.</p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Research Summary */}
              {result.researchSummary && (
                <div className="card">
                  <button
                    onClick={() => setResearchOpen(!researchOpen)}
                    className="w-full flex items-center justify-between p-4 text-left"
                  >
                    <span className="font-display font-semibold text-sm">Market Research</span>
                    <span className="text-text-muted text-xs">{researchOpen ? 'Collapse' : 'Expand'}</span>
                  </button>
                  {researchOpen && (
                    <div className="px-4 pb-4 text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                      {result.researchSummary}
                    </div>
                  )}
                </div>
              )}

              {/* Variant Tabs */}
              {variants.length > 0 && (
                <div>
                  <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
                    {variants.map((v, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveVariant(i)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                          activeVariant === i
                            ? 'bg-accent text-white'
                            : 'bg-surface-raised text-text-secondary hover:text-text-primary border border-border'
                        }`}
                      >
                        V{i + 1}: {v.angle}
                      </button>
                    ))}
                  </div>

                  <div className="card p-6">
                    <AdPackageCard
                      variant={variants[activeVariant]}
                      index={activeVariant}
                      adFormat={result.adFormat || form.adFormat}
                      adId={result.generatedAdId || result.id}
                      onRegenerated={handleVariantRegenerated}
                    />
                  </div>
                </div>
              )}

              {/* Export */}
              <div className="sticky bottom-4">
                <button onClick={handleExport} className="btn-primary w-full">
                  Export Package (ZIP)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
