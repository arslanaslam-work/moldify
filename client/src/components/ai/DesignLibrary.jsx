// Every design this store has generated or saved, to revisit and re-apply.
import { useState } from 'react';
import { ChevronDown, Eye, Trash2, Check } from 'lucide-react';
import { Button } from '../ui';
import { Palette } from './DesignSpecs';
import { SourceBadge } from './VariationCard';

export default function DesignLibrary({ themes, appliedId, applyingId, onPreview, onApply, onDelete }) {
  const [open, setOpen] = useState(false);
  if (!themes.length) return null;

  return (
    <section className="library">
      <button type="button" className="library__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>
          Your design library <small>({themes.length})</small>
        </span>
        <ChevronDown size={18} className={open ? 'rot' : ''} />
      </button>
      {open && (
        <ul className="library__list">
          {themes.map((t, i) => (
            <li key={t._id} className="library__item">
              <Palette colors={t.design.colors} size="sm" />
              <div className="library__name">
                <strong>{t.name}</strong>
                <span>
                  <SourceBadge source={t.source} /> {new Date(t.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="library__actions">
                <Button size="sm" variant="ghost" icon={Eye} onClick={() => onPreview(i)} aria-label={`Preview ${t.name}`} />
                {appliedId === t._id ? (
                  <span className="var-card__applied">
                    <Check size={14} /> Live
                  </span>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => onApply(t)} loading={applyingId === t._id}>
                    Apply
                  </Button>
                )}
                <Button size="sm" variant="ghost" icon={Trash2} onClick={() => onDelete(t)} aria-label={`Delete ${t.name}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
