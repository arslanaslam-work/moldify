// Small floating confirmation message. Shows while `message` is set.
import { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export default function Toast({ message, children, onClose, duration = 6000 }) {
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [message, duration, onClose]);

  if (!message) return null;
  return (
    <div className="toast" role="status">
      <CheckCircle2 size={18} className="toast__icon" />
      <div className="toast__body">
        <strong>{message}</strong>
        {children && <div className="toast__actions">{children}</div>}
      </div>
      <button type="button" className="toast__close" onClick={onClose} aria-label="Dismiss">
        <X size={16} />
      </button>
    </div>
  );
}
