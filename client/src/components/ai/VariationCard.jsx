import { useState } from 'react';
import { Check, Eye, Sparkles, Library, ChevronDown } from 'lucide-react';
import { Button } from '../ui';
import ScaledFrame from '../storefront/ScaledFrame';
import StorefrontMockup from '../storefront/StorefrontMockup';
import { Palette, DesignTags } from './DesignSpecs';
import { DIRECTION_LABELS, LABELS } from '../../utils/design';

export function SourceBadge({ source }) {
  if (source === 'ai') {
    return (
      <span className="source-badge source-badge--ai">
        <Sparkles size={12} /> AI design
      </span>
    );
  }
  if (source === 'fallback') {
    return (
      <span className="source-badge">
        <Library size={12} /> Design library
      </span>
    );
  }
  return <span className="source-badge">{source === 'manual' ? 'Saved by you' : 'Starter theme'}</span>;
}

export default function VariationCard({ theme, store, applied, applying, onPreview, onApply }) {
  const [showWhy, setShowWhy] = useState(false);

  return (
    <article className={`var-card ${applied ? 'var-card--applied' : ''}`}>
      <button type="button" className="var-card__thumb" onClick={onPreview} aria-label={`Preview ${theme.name}`}>
        <ScaledFrame baseWidth={1200} fill className="var-card__frame">
          <StorefrontMockup design={theme.design} store={store} fullPage />
        </ScaledFrame>
        <span className="var-card__zoom">
          <Eye size={15} /> Preview
        </span>
      </button>

      <div className="var-card__body">
        <div className="var-card__top">
          <Palette colors={theme.design.colors} size="sm" />
          <SourceBadge source={theme.source} />
        </div>
        {(theme.direction || theme.design?.layout?.template) && (
          <p className="var-card__dir">
            {DIRECTION_LABELS[theme.direction] || 'Custom direction'} · {LABELS.template?.[theme.design?.layout?.template] || 'Classic'} layout
          </p>
        )}
        <h3 className="var-card__name">{theme.name}</h3>
        {theme.summary && <p className="var-card__summary">{theme.summary}</p>}
        <DesignTags design={theme.design} />

        {theme.changes?.length > 0 && (
          <ul className="var-card__changes" aria-label="What changes">
            {theme.changes.slice(0, 3).map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        )}

        {theme.rationale?.length > 0 && (
          <div className="var-card__why">
            <button type="button" onClick={() => setShowWhy((v) => !v)} aria-expanded={showWhy}>
              Why this design? <ChevronDown size={14} className={showWhy ? 'rot' : ''} />
            </button>
            {showWhy && (
              <ul>
                {theme.rationale.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="var-card__actions">
          <Button variant="secondary" size="sm" icon={Eye} onClick={onPreview} aria-label={`Preview ${theme.name}`} title="Preview" />
          {applied ? (
            <span className="var-card__applied">
              <Check size={15} /> Applied
            </span>
          ) : (
            <Button size="sm" onClick={onApply} loading={applying} disabled={applying}>
              Review & apply
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
