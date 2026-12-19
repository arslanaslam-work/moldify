import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Labelled text input.
 * icon     -> Lucide icon shown on the left
 * prefix   -> fixed text on the left (e.g. "moldify.app/store/")
 * suffix   -> any element on the right (e.g. a status icon)
 * hint     -> helper text under the field (hidden when there's an error)
 * optional -> shows "(optional)" after the label
 * Passwords get a show/hide toggle automatically.
 */
export default function Input({
  label,
  icon: Icon,
  prefix,
  suffix,
  error,
  hint,
  optional = false,
  type = 'text',
  className = '',
  style,
  ...props
}) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';

  const inputClasses = ['field__input', Icon && 'field__input--with-icon', error && 'field__input--error']
    .filter(Boolean)
    .join(' ');

  const prefixPad = prefix ? { paddingLeft: `calc(${prefix.length}ch + 1.3rem)` } : {};
  const suffixPad = suffix || isPassword ? { paddingRight: '2.6rem' } : {};

  return (
    <div className={`field ${className}`} style={style}>
      {label && (
        <label htmlFor={id} className="field__label">
          {label} {optional && <span className="field__optional">(optional)</span>}
        </label>
      )}
      <div className="field__control">
        {Icon && <Icon size={18} className="field__icon" aria-hidden="true" />}
        {prefix && <span className="field__prefix">{prefix}</span>}
        <input
          id={id}
          type={isPassword && showPassword ? 'text' : type}
          className={inputClasses}
          style={{ ...prefixPad, ...suffixPad }}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="field__toggle"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
        {suffix && !isPassword && <span className="field__toggle" style={{ pointerEvents: 'none' }}>{suffix}</span>}
      </div>
      {error ? (
        <span id={`${id}-msg`} className="field__error">{error}</span>
      ) : (
        hint && <span id={`${id}-msg`} className="field__hint">{hint}</span>
      )}
    </div>
  );
}
