// Stock for one product: set the exact count, add/remove, and see every change
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Alert, Button, Spinner } from '../ui';
import { productApi } from '../../api/product.api';

const REASON = {
  initial: 'Starting stock',
  restock: 'Restocked',
  manual_adjustment: 'Corrected by you',
  order_placed: 'Order placed',
  order_cancelled: 'Order cancelled — returned',
};
const when = (d) => new Date(d).toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export default function StockDialog({ product, onClose, onSaved }) {
  const [data, setData] = useState(null);
  const [mode, setMode] = useState('add');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = () => productApi.history(product._id).then(setData).catch(setError);
  useEffect(() => {
    load();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (e) => {
    e.preventDefault();
    const n = Number(amount);
    if (amount === '' || !Number.isInteger(n) || (mode === 'set' && n < 0)) {
      setError({ message: mode === 'set' ? 'Enter the exact number you have (0 or more)' : 'Enter a whole number, e.g. 10 or -2' });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await productApi.adjustStock(product._id, mode, n, note);
      setAmount('');
      setNote('');
      onSaved(res.product);
      await load();
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const stock = data?.product.stock ?? product.stock;
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={`Stock for ${product.name}`} onClick={onClose}>
      <div className="modal__panel stk" onClick={(e) => e.stopPropagation()}>
        <header className="pe__head">
          <h2>Stock · {product.name}</h2>
          <Button variant="ghost" size="sm" icon={X} onClick={onClose} aria-label="Close" />
        </header>
        <div className="pe__body">
          <p className="stk__now">
            <strong>{stock}</strong> in stock
          </p>
          <form className="stk__form" onSubmit={save}>
            <div className="segmented" role="radiogroup" aria-label="Change type">
              <button type="button" role="radio" aria-checked={mode === 'add'} className={mode === 'add' ? 'on' : ''} onClick={() => setMode('add')}>
                Add / remove
              </button>
              <button type="button" role="radio" aria-checked={mode === 'set'} className={mode === 'set' ? 'on' : ''} onClick={() => setMode('set')}>
                Set exact count
              </button>
            </div>
            <div className="stk__row">
              <input
                className="field__input"
                type="number"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={mode === 'add' ? 'e.g. 10 (or -2)' : 'e.g. 25'}
                aria-label={mode === 'add' ? 'How many to add (negative to remove)' : 'Exact stock count'}
              />
              <input className="field__input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Note (optional), e.g. New batch" aria-label="Note" />
              <Button type="submit" loading={saving}>
                Save
              </Button>
            </div>
          </form>
          {error && <Alert type="error">{error.message}</Alert>}
          <h3 className="stk__h">History</h3>
          {!data ? (
            <Spinner />
          ) : !data.logs.length ? (
            <p className="dash__none">No stock changes yet.</p>
          ) : (
            <table className="stk__table">
              <thead>
                <tr>
                  <th scope="col">When</th>
                  <th scope="col">What happened</th>
                  <th scope="col">Change</th>
                  <th scope="col">Stock after</th>
                </tr>
              </thead>
              <tbody>
                {data.logs.map((l) => (
                  <tr key={l._id}>
                    <td>{when(l.createdAt)}</td>
                    <td>
                      {REASON[l.reason] || l.reason}
                      {l.note && <small> · {l.note}</small>}
                    </td>
                    <td className={l.change > 0 ? 'is-up' : 'is-down'}>{l.change > 0 ? `+${l.change}` : l.change}</td>
                    <td>{l.stockAfter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
