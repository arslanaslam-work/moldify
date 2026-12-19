// Small inline "add stock" control used in low-stock alerts and the product list
import { useState } from 'react';
import { PackagePlus } from 'lucide-react';
import { Button } from '../ui';
import { productApi } from '../../api/product.api';

export default function RestockButton({ product, onDone, onError }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('10');
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    const n = Number(amount);
    if (!Number.isInteger(n) || n <= 0) return;
    setSaving(true);
    try {
      const res = await productApi.adjustStock(product._id, 'add', n, 'Restock');
      setOpen(false);
      onDone(res.product);
    } catch (err) {
      onError?.(err);
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <Button size="sm" variant="secondary" icon={PackagePlus} onClick={() => setOpen(true)}>
        Restock
      </Button>
    );
  }
  return (
    <form className="restock" onSubmit={save}>
      <label>
        <span className="visually-hidden">Add how many to {product.name}</span>
        <span aria-hidden="true">+</span>
        <input type="number" min="1" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
      </label>
      <Button type="submit" size="sm" loading={saving}>
        Add
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setOpen(false)} disabled={saving}>
        Cancel
      </Button>
    </form>
  );
}
