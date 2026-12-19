// Review-before-apply: the owner sees their current website next to the new
// design, what will change, and approves it. Nothing changes until they click
// "Apply". Afterwards they can undo from the toast or Design history.
import { useEffect, useMemo, useState } from 'react';
import { X, Monitor, Smartphone, Globe, EyeOff, ArrowRight, Type } from 'lucide-react';
import { Button } from '../ui';
import StorePreview from '../storefront/StorePreview';
import { SourceBadge } from './VariationCard';
import { TEMPLATE_INFO, LABELS } from '../../utils/design';

export default function ReviewDialog({ theme, store, applying, onConfirm, onClose }) {
  const [device, setDevice] = useState('desktop');
  const content = theme.content || {};
  const hasCopy = Boolean(content.heroTitle || content.heroSubtitle);
  const [useCopy, setUseCopy] = useState(hasCopy);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !applying && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [applying, onClose]);

  // The "after" preview uses the suggested headline only when it is ticked
  const afterStore = useMemo(() => {
    if (!useCopy) return store;
    const merged = { ...(store.content || {}) };
    ['heroTitle', 'heroSubtitle', 'announcement'].forEach((k) => {
      if (content[k]) merged[k] = content[k];
    });
    return { ...store, content: merged };
  }, [store, content, useCopy]);

  const baseWidth = device === 'desktop' ? 1200 : 400;
  const height = device === 'desktop' ? 420 : 560;
  const template = theme.design?.layout?.template || 'classic';

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={`Review ${theme.name}`} onClick={() => !applying && onClose()}>
      <div className="modal__panel review" onClick={(e) => e.stopPropagation()}>
        <header className="preview-modal__head">
          <div className="preview-modal__title">
            <SourceBadge source={theme.source} />
            <h2>Review “{theme.name}”</h2>
          </div>
          <div className="segmented" aria-label="Device">
            <button type="button" className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')} aria-pressed={device === 'desktop'}>
              <Monitor size={15} /> Desktop
            </button>
            <button type="button" className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')} aria-pressed={device === 'mobile'}>
              <Smartphone size={15} /> Mobile
            </button>
          </div>
          <Button variant="ghost" size="sm" icon={X} onClick={onClose} disabled={applying} aria-label="Close review" />
        </header>

        <div className="review__body">
          <div className={`review__compare review__compare--${device}`}>
            <figure>
              <figcaption>Your website now</figcaption>
              <StorePreview key={`now-${device}`} design={store.design} store={store} fullPage baseWidth={baseWidth} maxHeight={height} />
            </figure>
            <ArrowRight className="review__arrow" size={22} aria-hidden="true" />
            <figure>
              <figcaption>After applying</figcaption>
              <StorePreview key={`after-${device}-${useCopy}`} design={theme.design} store={afterStore} fullPage baseWidth={baseWidth} maxHeight={height} />
            </figure>
          </div>

          <aside className="review__side">
            <div>
              <h3>What changes</h3>
              <p className="review__layout">
                {LABELS.template?.[template] || template} layout — {TEMPLATE_INFO[template]}
              </p>
              {theme.changes?.length > 0 ? (
                <ul className="review__changes">
                  {theme.changes.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              ) : (
                theme.summary && <p className="text-muted">{theme.summary}</p>
              )}
            </div>

            {hasCopy && (
              <label className="review__copy">
                <input type="checkbox" checked={useCopy} onChange={(e) => setUseCopy(e.target.checked)} />
                <span>
                  <strong>
                    <Type size={14} /> Use the suggested headline
                  </strong>
                  {content.heroTitle && <em>“{content.heroTitle}”</em>}
                  {content.heroSubtitle && <small>{content.heroSubtitle}</small>}
                  <small className="text-muted">Your products, prices, logo and contact details are never changed.</small>
                </span>
              </label>
            )}

            <p className={`review__status ${store.isPublished ? 'review__status--live' : ''}`}>
              {store.isPublished ? <Globe size={16} /> : <EyeOff size={16} />}
              {store.isPublished
                ? 'Your store is published — customers will see this design as soon as you apply it. You can undo it straight after.'
                : 'Your store isn’t published yet, so only you will see this change.'}
            </p>

            <div className="review__actions">
              <Button variant="secondary" onClick={onClose} disabled={applying}>
                Keep current design
              </Button>
              <Button onClick={() => onConfirm({ applyContent: hasCopy && useCopy })} loading={applying}>
                {store.isPublished ? 'Apply to my live store' : 'Apply design'}
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
