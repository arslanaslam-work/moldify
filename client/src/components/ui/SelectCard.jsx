import { Check } from 'lucide-react';

// A selectable tile (used like a radio button)
export default function SelectCard({ icon: Icon, title, text, selected = false, onSelect, className = '' }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={`select-card ${selected ? 'select-card--selected' : ''} ${className}`}
      onClick={onSelect}
    >
      {Icon && (
        <span className="select-card__icon">
          <Icon size={19} />
        </span>
      )}
      <span className="select-card__title">{title}</span>
      {text && <span className="select-card__text">{text}</span>}
      {selected && (
        <span className="select-card__check">
          <Check size={12} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}
