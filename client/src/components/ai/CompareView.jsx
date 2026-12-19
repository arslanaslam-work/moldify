// All variations of one round side by side, full page, to compare.
import { useEffect, useState } from 'react';
import { X, Check, Monitor, Smartphone } from 'lucide-react';
import { Button } from '../ui';
import StorePreview from '../storefront/StorePreview';
import { Palette, DesignTags } from './DesignSpecs';

export default function CompareView({ themes, store, appliedId, applyingId, onApply, onClose }) {
  const [device, setDevice] = useState('desktop');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Compare designs" onClick={onClose}>
      <div className="modal__panel compare" onClick={(e) => e.stopPropagation()}>
        <header className="preview-modal__head">
          <div className="preview-modal__title">
            <h2>Compare designs</h2>
            <span className="text-muted">Scroll inside each preview to see the whole page</span>
          </div>
          <div className="segmented">
            <button type="button" className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')}>
              <Monitor size={15} /> Desktop
            </button>
            <button type="button" className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')}>
              <Smartphone size={15} /> Mobile
            </button>
          </div>
          <Button variant="ghost" size="sm" icon={X} onClick={onClose} aria-label="Close compare" />
        </header>
        <div className={`compare__grid compare__grid--${device}`} style={{ '--n': themes.length }}>
          {themes.map((t) => (
            <div key={t._id} className="compare__col">
              <div className="compare__info">
                <Palette colors={t.design.colors} size="sm" />
                <h3>{t.name}</h3>
                <DesignTags design={t.design} />
              </div>
              <StorePreview design={t.design} store={store} fullPage baseWidth={device === 'desktop' ? 1200 : 400} maxHeight={560} />
              {appliedId === t._id ? (
                <span className="var-card__applied">
                  <Check size={15} /> Applied
                </span>
              ) : (
                <Button fullWidth onClick={() => onApply(t)} loading={applyingId === t._id}>
                  Apply {t.name}
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
