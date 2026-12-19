import { useId } from 'react';

// Labelled textarea with an optional character counter (pass maxLength)
export default function Textarea({ label, error, hint, optional = false, maxLength, value = '', className = '', ...props }) {
  const id = useId();
  return (
    <div className={`field ${className}`}>
      {(label || maxLength) && (
        <div className="field__label-row">
          {label && (
            <label htmlFor={id} className="field__label">
              {label} {optional && <span className="field__optional">(optional)</span>}
            </label>
          )}
          {maxLength && (
            <span className="field__counter">
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}
      <textarea
        id={id}
        className={`field__input ${error ? 'field__input--error' : ''}`}
        maxLength={maxLength}
        value={value}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? <span className="field__error">{error}</span> : hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
