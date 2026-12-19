// Small building blocks for the design editor.
import { useId } from 'react';
import { ArrowUp, ArrowDown, X, Plus } from 'lucide-react';
import { LABELS, OPTIONS } from '../../utils/design';
import { FONT_OPTIONS, fontStack } from '../../utils/fonts';

export function Group({ title, children }) {
  return (
    <section className="cz-group">
      <h3 className="cz-group__title">{title}</h3>
      <div className="cz-group__body">{children}</div>
    </section>
  );
}

export function ColorField({ label, value, onChange }) {
  const id = useId();
  const onText = (v) => {
    const hex = v.startsWith('#') ? v : `#${v}`;
    if (/^#[0-9a-f]{6}$/i.test(hex)) onChange(hex.toLowerCase());
  };
  return (
    <label className="cz-color" htmlFor={id}>
      <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      <span className="cz-color__label">{label}</span>
      <input
        className="cz-color__hex"
        defaultValue={value}
        key={value}
        onBlur={(e) => onText(e.target.value.trim())}
        onKeyDown={(e) => e.key === 'Enter' && onText(e.currentTarget.value.trim())}
        aria-label={`${label} hex value`}
        maxLength={7}
        spellCheck={false}
      />
    </label>
  );
}

export function ChoiceRow({ label, group, value, onChange, options = OPTIONS[group] }) {
  return (
    <div className="cz-field">
      <span className="cz-field__label">{label}</span>
      <div className="custom__chips" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            className={`custom__chip ${value === o ? 'custom__chip--active' : ''}`}
            onClick={() => onChange(o)}
          >
            {LABELS[group]?.[o] ?? o}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FontSelect({ label, value, onChange }) {
  const id = useId();
  return (
    <div className="cz-field">
      <label className="cz-field__label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="field__input cz-select" value={value} onChange={(e) => onChange(e.target.value)} style={{ fontFamily: fontStack(value) }}>
        {FONT_OPTIONS.map((f) => (
          <option key={f} value={f} style={{ fontFamily: fontStack(f) }}>
            {f}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Slider({ label, value, min, max, onChange, unit = 'px' }) {
  const id = useId();
  return (
    <div className="cz-field">
      <label className="cz-field__label" htmlFor={id}>
        {label} <span>{value}{unit}</span>
      </label>
      <input id={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="cz-range" />
    </div>
  );
}

// Reorder / add / remove homepage sections (hero stays first, contact last)
export function SectionsEditor({ sections, onChange }) {
  const middle = sections.filter((s) => s !== 'hero' && s !== 'contact');
  const available = OPTIONS.sections.filter((s) => !['hero', 'contact'].includes(s) && !middle.includes(s));
  const commit = (list) => onChange(['hero', ...list, 'contact']);
  const move = (i, dir) => {
    const list = [...middle];
    [list[i], list[i + dir]] = [list[i + dir], list[i]];
    commit(list);
  };

  return (
    <div className="cz-sections">
      <div className="cz-section cz-section--fixed">{LABELS.sections.hero} <small>always first</small></div>
      {middle.map((s, i) => (
        <div key={s} className="cz-section">
          <span>{LABELS.sections[s]}</span>
          <div className="cz-section__actions">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${LABELS.sections[s]} up`}>
              <ArrowUp size={14} />
            </button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === middle.length - 1} aria-label={`Move ${LABELS.sections[s]} down`}>
              <ArrowDown size={14} />
            </button>
            <button
              type="button"
              onClick={() => commit(middle.filter((x) => x !== s))}
              disabled={s === 'products'}
              aria-label={`Remove ${LABELS.sections[s]}`}
              title={s === 'products' ? 'Your products always stay on the page' : undefined}
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ))}
      <div className="cz-section cz-section--fixed">{LABELS.sections.contact} <small>always last</small></div>
      {available.length > 0 && (
        <div className="cz-sections__add">
          {available.map((s) => (
            <button key={s} type="button" className="custom__chip" onClick={() => commit([...middle, s])}>
              <Plus size={12} /> {LABELS.sections[s]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
