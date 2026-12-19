import { useState } from 'react';
import { Check } from 'lucide-react';
import { Alert, Button } from '../ui';

// Tracks one form's save request: [state, run(asyncFn)]
export function useSave() {
  const [state, setState] = useState({ saving: false, error: null, saved: false });
  const run = async (fn) => {
    setState({ saving: true, error: null, saved: false });
    try {
      await fn();
      setState({ saving: false, error: null, saved: true });
      setTimeout(() => setState((s) => ({ ...s, saved: false })), 2500);
      return true;
    } catch (error) {
      setState({ saving: false, error, saved: false });
      return false;
    }
  };
  return [state, run];
}

// A titled settings block. Pass onSubmit to make it a form with a Save button.
export default function SettingsCard({
  title, description, children, onSubmit, save, dirty = true, submitLabel = 'Save changes', danger = false,
}) {
  const Tag = onSubmit ? 'form' : 'section';
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <Tag className={`settings-card ${danger ? 'settings-card--danger' : ''}`} onSubmit={onSubmit ? handleSubmit : undefined} noValidate>
      <header className="settings-card__head">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </header>
      <div className="settings-card__body">
        {children}
        {save?.error && (
          <Alert type="error" details={save.error.details}>
            {save.error.message}
          </Alert>
        )}
      </div>
      {onSubmit && (
        <footer className="settings-card__foot">
          {save?.saved && (
            <span className="settings-card__saved" role="status">
              <Check size={15} /> Saved
            </span>
          )}
          <Button type="submit" loading={save?.saving} disabled={!dirty}>
            {submitLabel}
          </Button>
        </footer>
      )}
    </Tag>
  );
}
