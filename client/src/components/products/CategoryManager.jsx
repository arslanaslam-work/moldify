// Organise categories: rename, merge into another, or remove (products move to "General")
import { useEffect, useState } from 'react';
import { X, Pencil, Trash2, Check } from 'lucide-react';
import { Alert, Button } from '../ui';
import { productApi } from '../../api/product.api';

export default function CategoryManager({ products, onClose, onChanged }) {
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const counts = products.reduce((m, p) => m.set(p.category, (m.get(p.category) || 0) + 1), new Map());
  const list = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  const run = async (from, to) => {
    setBusy(from);
    setError(null);
    try {
      await productApi.renameCategory(from, to);
      setEditing(null);
      await onChanged();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  };

  const save = (from) => {
    const to = name.trim();
    if (!to || to === from) return setEditing(null);
    if (to.length > 40) return setError({ message: 'Category must be 40 characters or fewer' });
    const merging = counts.has(to);
    if (merging && !window.confirm(`“${to}” already exists. Move all ${counts.get(from)} products from “${from}” into it?`)) return undefined;
    return run(from, to);
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Manage categories" onClick={onClose}>
      <div className="modal__panel stk" onClick={(e) => e.stopPropagation()}>
        <header className="pe__head">
          <h2>Categories</h2>
          <Button variant="ghost" size="sm" icon={X} onClick={onClose} aria-label="Close" />
        </header>
        <div className="pe__body">
          <p className="pe__help" style={{ marginTop: 0 }}>
            Categories group and filter products on your store. Rename one to the name of another to merge them. New categories are created when you
            type one on a product.
          </p>
          {error && <Alert type="error">{error.message}</Alert>}
          <ul className="cat">
            {list.map(([c, n]) => (
              <li key={c}>
                {editing === c ? (
                  <form
                    className="cat__edit"
                    onSubmit={(e) => {
                      e.preventDefault();
                      save(c);
                    }}
                  >
                    <input className="field__input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoFocus list="cat-names" aria-label={`New name for ${c}`} />
                    <datalist id="cat-names">
                      {list.map(([x]) => x !== c && <option key={x} value={x} />)}
                    </datalist>
                    <Button type="submit" size="sm" icon={Check} loading={busy === c}>
                      Save
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                      Cancel
                    </Button>
                  </form>
                ) : (
                  <>
                    <span className="cat__name">
                      {c}
                      <small>
                        {n} product{n === 1 ? '' : 's'}
                      </small>
                    </span>
                    <button
                      type="button"
                      className="pl__icon"
                      onClick={() => {
                        setEditing(c);
                        setName(c);
                      }}
                      aria-label={`Rename ${c}`}
                    >
                      <Pencil size={15} />
                    </button>
                    {c !== 'General' && (
                      <button
                        type="button"
                        className="pl__icon pl__icon--danger"
                        disabled={busy === c}
                        onClick={() => window.confirm(`Remove “${c}”? Its ${n} product${n === 1 ? '' : 's'} move to “General”.`) && run(c, '')}
                        aria-label={`Remove ${c}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
