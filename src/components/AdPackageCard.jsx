import React, { useState } from 'react';
import CopyField from './CopyField.jsx';
import MetaComplianceChecker from './MetaComplianceChecker.jsx';

export default function AdPackageCard({ variant, index, adFormat, adId, onRegenerated }) {
  const [imageView, setImageView] = useState('square');
  const [regenOpen, setRegenOpen] = useState(false);
  const [regenDirection, setRegenDirection] = useState('');
  const [regenerating, setRegenerating] = useState(false);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await fetch(`/api/generate/${adId}/variant/${index}/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ direction: regenDirection }),
      });
      const data = await res.json();
      if (data.variant) {
        onRegenerated?.(index, data.variant);
        setRegenOpen(false);
        setRegenDirection('');
      }
    } catch (err) {
      console.error('Regeneration failed:', err);
    } finally {
      setRegenerating(false);
    }
  };

  const images = variant.images;
  const imageKeys = images ? Object.keys(images).filter(k => k !== 'error' && k !== 'cards' && images[k]) : [];

  return (
    <div className="space-y-4">
      {/* Angle badge */}
      <div className="flex items-center gap-2">
        <span className="bg-accent/20 text-accent text-xs font-semibold px-3 py-1 rounded-full">
          {variant.angle}
        </span>
      </div>

      {/* Images */}
      {images && imageKeys.length > 0 && (
        <div>
          {imageKeys.length > 1 && (
            <div className="flex gap-2 mb-2">
              {imageKeys.map(key => (
                <button
                  key={key}
                  onClick={() => setImageView(key)}
                  className={`text-xs px-3 py-1 rounded-lg transition-colors ${
                    imageView === key ? 'bg-accent text-white' : 'bg-surface-raised text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {key === 'square' ? 'Square (1:1)' : key === 'landscape' ? 'Landscape' : key === 'vertical' ? 'Vertical (9:16)' : key}
                </button>
              ))}
            </div>
          )}
          {images[imageView] && (
            <img
              src={images[imageView]}
              alt={`${variant.angle} - ${imageView}`}
              className="w-full rounded-lg border border-border"
            />
          )}
        </div>
      )}

      {/* Carousel cards */}
      {images?.cards && (
        <div className="grid grid-cols-3 gap-2">
          {images.cards.map((card, ci) => (
            <div key={ci}>
              {card.url ? (
                <img src={card.url} alt={`Card ${ci + 1}`} className="w-full rounded-lg border border-border" />
              ) : (
                <div className="w-full aspect-square bg-surface-raised rounded-lg border border-border flex items-center justify-center text-xs text-error">
                  Failed
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {images?.error && (
        <div className="text-xs text-error bg-error/10 rounded-lg p-3">
          Image generation failed: {images.error}
        </div>
      )}

      {/* Video script */}
      {variant.script && (
        <div className="bg-surface-raised rounded-lg p-4 text-sm whitespace-pre-wrap font-mono text-text-secondary">
          {variant.script}
        </div>
      )}

      {/* Copy Fields */}
      <CopyField label="Headline" value={variant.headline} limitKey="headline" />
      <CopyField label="Primary Text" value={variant.primaryText} limitKey="primaryText" />
      <CopyField label="Description" value={variant.description} limitKey="description" />

      <div className="flex items-center gap-2">
        <span className="text-xs text-text-secondary">CTA:</span>
        <span className="bg-surface-raised text-text-primary text-xs px-3 py-1 rounded-full border border-border">{variant.cta}</span>
      </div>

      {/* Carousel card copy */}
      {variant.cards && (
        <div className="space-y-3 mt-2">
          <span className="text-xs uppercase tracking-wider text-text-secondary font-semibold">Carousel Cards</span>
          {variant.cards.map((card, ci) => (
            <div key={ci} className="bg-surface-raised rounded-lg p-3 space-y-2">
              <div className="text-xs text-text-muted">Card {ci + 1}</div>
              <CopyField label="Headline" value={card.headline} limitKey="headline" />
              <CopyField label="Primary Text" value={card.primaryText} limitKey="primaryText" />
            </div>
          ))}
        </div>
      )}

      {/* Rationale */}
      {variant.rationale && (
        <p className="text-xs text-text-muted italic">{variant.rationale}</p>
      )}

      {/* Meta Compliance */}
      <MetaComplianceChecker variant={variant} />

      {/* Regenerate */}
      <div className="border-t border-border pt-3">
        {!regenOpen ? (
          <button
            onClick={() => setRegenOpen(true)}
            className="text-xs text-text-muted hover:text-accent transition-colors"
          >
            Regenerate This Variant
          </button>
        ) : (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Direction for regeneration (optional)"
              value={regenDirection}
              onChange={e => setRegenDirection(e.target.value)}
              className="input-field text-sm"
            />
            <div className="flex gap-2">
              <button onClick={handleRegenerate} disabled={regenerating} className="btn-primary text-xs py-2 px-4">
                {regenerating ? 'Regenerating...' : 'Regenerate'}
              </button>
              <button onClick={() => setRegenOpen(false)} className="btn-secondary text-xs py-2 px-4">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
