// Large preview of one design (desktop or phone) with its full spec,
// arrows to move between variations, and Apply.
import { useEffect, useState } from 'react';
import { X, Monitor, Smartphone, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Button } from '../ui';
import StorePreview from '../storefront/StorePreview';
import DesignSpecs from './DesignSpecs';
import { SourceBadge } from './VariationCard';

export default function PreviewModal({ themes, index, store, appliedId, applyingId, onApply, onClose, onNavigate }) {
  const [device, setDevice] = useState('desktop');
  const theme = themes[index];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && index < themes.length - 1) onNavigate(index + 1);
      if (e.key === 'ArrowLeft' && index > 0) onNavigate(index - 1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [index, themes.length, onClose, onNavigate]);

  if (!theme) return null;
  const applied = appliedId === theme._id;

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={`Preview of ${theme.name}`} onClick={onClose}>
      <div className="modal__panel preview-modal" onClick={(e) => e.stopPropagation()}>
        <header className="preview-modal__head">
          <div className="preview-modal__title">
            <SourceBadge source={theme.source} />
            <h2>{theme.name}</h2>
            <span className="text-muted">
              {index + 1} of {themes.length}
            </span>
          </div>
          <div className="segmented" role="tablist" aria-label="Device">
            <button type="button" className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')} aria-pressed={device === 'desktop'}>
              <Monitor size={15} /> Desktop
            </button>
            <button type="button" className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')} aria-pressed={device === 'mobile'}>
              <Smartphone size={15} /> Mobile
            </button>
          </div>
          <Button variant="ghost" size="sm" icon={X} onClick={onClose} aria-label="Close preview" />
        </header>

        <div className="preview-modal__body">
          <div className={`preview-modal__stage preview-modal__stage--${device}`}>
            <button type="button" className="preview-modal__nav" disabled={index === 0} onClick={() => onNavigate(index - 1)} aria-label="Previous design">
              <ChevronLeft size={20} />
            </button>
            <div className="preview-modal__frame" key={`${theme._id}-${device}`}>
              <StorePreview
                design={theme.design}
                store={store}
                fullPage
                baseWidth={device === 'desktop' ? 1200 : 400}
                maxHeight={device === 'desktop' ? 620 : 640}
              />
            </div>
            <button
              type="button"
              className="preview-modal__nav"
              disabled={index === themes.length - 1}
              onClick={() => onNavigate(index + 1)}
              aria-label="Next design"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <aside className="preview-modal__side">
            {theme.summary && <p className="preview-modal__summary">{theme.summary}</p>}
            {theme.changes?.length > 0 && (
              <div>
                <h4 className="preview-modal__h">What changes</h4>
                <ul className="preview-modal__why">
                  {theme.changes.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
            {theme.rationale?.length > 0 && (
              <ul className="preview-modal__why">
                {theme.rationale.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}
            <DesignSpecs design={theme.design} />
            <div className="preview-modal__apply">
              {applied ? (
                <span className="var-card__applied">
                  <Check size={16} /> This design is live on your website
                </span>
              ) : (
                <Button fullWidth size="lg" onClick={() => onApply(theme)} loading={applyingId === theme._id}>
                  Review & apply
                </Button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
