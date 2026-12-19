// Checkout settings customers see: delivery fee, free delivery and custom orders
import { useState } from 'react';
import { Input, Switch } from '../ui';
import SettingsCard, { useSave } from './SettingsCard';
import { storeApi } from '../../api/store.api';
import useAuth from '../../hooks/useAuth';
import { CUSTOM_ORDER_CATEGORIES, getCategory } from '../../data/categories';

const fromStore = (s) => ({
  deliveryFee: String(s.shop?.deliveryFee ?? 0),
  freeDeliveryOver: s.shop?.freeDeliveryOver ? String(s.shop.freeDeliveryOver) : '',
  deliveryNote: s.shop?.deliveryNote || '',
  // null = automatic (based on category)
  acceptCustomOrders: s.shop?.acceptCustomOrders ?? CUSTOM_ORDER_CATEGORIES.includes(s.category),
  lowStockThreshold: String(s.lowStockThreshold ?? 5),
});

export default function ShopSettings() {
  const { store, setStore } = useAuth();
  const [form, setForm] = useState(() => fromStore(store));
  const [errors, setErrors] = useState({});
  const [save, run] = useSave();
  const dirty = JSON.stringify(form) !== JSON.stringify(fromStore(store));
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors({});
  };

  const submit = () => {
    const e = {};
    const fee = Number(form.deliveryFee || 0);
    if (!Number.isFinite(fee) || fee < 0 || fee > 100000) e.deliveryFee = 'Enter an amount between 0 and 100,000';
    if (form.freeDeliveryOver && !(Number(form.freeDeliveryOver) > 0)) e.freeDeliveryOver = 'Enter an amount above 0, or leave empty';
    const low = Number(form.lowStockThreshold);
    if (!Number.isInteger(low) || low < 0 || low > 1000) e.lowStockThreshold = 'Enter a whole number from 0 to 1,000';
    setErrors(e);
    if (Object.keys(e).length) return;
    run(async () => {
      const res = await storeApi.update({
        shop: {
          deliveryFee: fee,
          freeDeliveryOver: form.freeDeliveryOver ? Number(form.freeDeliveryOver) : null,
          deliveryNote: form.deliveryNote.trim(),
          acceptCustomOrders: form.acceptCustomOrders,
        },
        lowStockThreshold: Number(form.lowStockThreshold),
      });
      setStore(res.store);
      setForm(fromStore(res.store));
    });
  };

  return (
    <SettingsCard
      title="Checkout, delivery & stock"
      description="Customers pay cash on delivery. Delivery details appear in the cart and at checkout."
      onSubmit={submit}
      save={save}
      dirty={dirty}
    >
      <div className="settings__row">
        <Input
          label="Delivery fee (Rs)"
          type="number"
          min="0"
          inputMode="numeric"
          value={form.deliveryFee}
          onChange={(e) => set('deliveryFee', e.target.value)}
          error={errors.deliveryFee}
          hint="0 = free delivery"
        />
        <Input
          label="Free delivery on orders over (Rs)"
          optional
          type="number"
          min="0"
          inputMode="numeric"
          value={form.freeDeliveryOver}
          onChange={(e) => set('freeDeliveryOver', e.target.value)}
          error={errors.freeDeliveryOver}
        />
      </div>
      <Input
        label="Delivery note"
        optional
        maxLength={160}
        placeholder="e.g. Delivery in Lahore within 2 days · other cities 3–5 days"
        value={form.deliveryNote}
        onChange={(e) => set('deliveryNote', e.target.value)}
      />
      <Input
        label="Low-stock alert"
        type="number"
        min="0"
        inputMode="numeric"
        value={form.lowStockThreshold}
        onChange={(e) => set('lowStockThreshold', e.target.value)}
        error={errors.lowStockThreshold}
        hint="Products with this many or fewer left are flagged on your dashboard."
      />
      <div className="cz-toggle settings__switch">
        <span>
          <strong>Take custom orders</strong>
          <small>
            Adds a “{getCategory(store.category).short === 'Bakery' ? 'custom cake' : 'custom order'}” request form to your store. Requests
            appear under Orders → Custom requests.
          </small>
        </span>
        <Switch checked={form.acceptCustomOrders} onChange={(on) => set('acceptCustomOrders', on)} label="Take custom orders" />
      </div>
    </SettingsCard>
  );
}
