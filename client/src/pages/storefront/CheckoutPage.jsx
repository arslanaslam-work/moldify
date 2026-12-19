// Cash on Delivery checkout: the customer's details, then one tap to order.
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, Lock, AlertTriangle, ArrowLeft } from 'lucide-react';
import StorePage from './StorePage';
import { useStore } from './storeContext';
import { useCart } from '../../utils/cart';
import { formatPrice } from '../../utils/design';
import { publicApi } from '../../api/public.api';
import { reconcile } from './cartLines';
import { OrderSummary, LineOptions } from './CartPage';

const isPhone = (v) => /^[+\d][\d\s-]{6,19}$/.test(v.trim());

function Field({ label, error, optional, children }) {
  return (
    <label className={`sfp-field ${error ? 'sfp-field--error' : ''}`}>
      <span>
        {label} {optional && <small>(optional)</small>}
      </span>
      {children}
      {error && <em className="sfp-error">{error}</em>}
    </label>
  );
}

export default function CheckoutPage() {
  const { store, data, reload } = useStore();
  const cart = useCart(store._id);
  const navigate = useNavigate();
  const lines = useMemo(() => reconcile(cart.lines, data.products), [cart.lines, data.products]);
  const orderLines = lines.filter((l) => !l.unavailable);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', city: data.contact.city || '', notes: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ sending: false, error: null });
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your name';
    if (!isPhone(form.phone)) e.phone = 'Enter a phone number, e.g. 0300 1234567';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Email address is not valid';
    if (form.address.trim().length < 5) e.address = 'Enter your full delivery address';
    if (form.city.trim().length < 2) e.city = 'Enter your city';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate() || !orderLines.length) return;
    setState({ sending: true, error: null });
    try {
      const res = await publicApi.placeOrder(store.slug, {
        storeId: store._id,
        items: orderLines.map((l) => ({ product: l.productId, quantity: Math.min(l.quantity, l.max), options: l.options || {} })),
        customer: { ...form },
      });
      try {
        sessionStorage.setItem(`moldify_order_${res.order.orderNumber}`, JSON.stringify({ ...res.order, phone: form.phone }));
      } catch {
        /* the confirmation page can still look it up with the phone number */
      }
      cart.clear();
      reload(); // fresh stock for the next customer action
      navigate(`${data.base}/order/${res.order.orderNumber}`, { replace: true });
    } catch (err) {
      setState({ sending: false, error: err });
      if (err.status === 409) reload(); // stock or availability changed: refresh the cart checks
    }
  };

  if (!orderLines.length) {
    return (
      <StorePage title="Checkout" className="sfp-checkout">
        <div className="sfp-empty sf-card">
          <h1 className="sf-h3">Your {data.exp.cart.replace(/^Your /, '')} is empty</h1>
          <Link to={`${data.base}#products`} className="sf-btn sf-btn--main">
            Browse {data.exp.shop.toLowerCase()}
          </Link>
        </div>
      </StorePage>
    );
  }

  return (
    <StorePage title="Checkout" className="sfp-checkout">
      <Link to={`${data.base}/cart`} className="sfp-back">
        <ArrowLeft size={15} /> Back to {data.exp.cart.replace(/^Your /, '')}
      </Link>
      <h1 className="sf-h2 sfp-title">Checkout</h1>
      <form className="sfp-cart__grid" onSubmit={submit} noValidate>
        <div className="sfp-form sf-card">
          <h2 className="sf-h3">Delivery details</h2>
          <div className="sfp-form__row">
            <Field label="Full name" error={errors.name}>
              <input value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} />
            </Field>
            <Field label="Phone number" error={errors.phone}>
              <input value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="0300 1234567" maxLength={20} />
            </Field>
          </div>
          <Field label="Email" optional error={errors.email}>
            <input type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={120} />
          </Field>
          <Field label="Address" error={errors.address}>
            <textarea rows={2} value={form.address} onChange={set('address')} autoComplete="street-address" maxLength={200} placeholder="House, street, area" />
          </Field>
          <Field label="City" error={errors.city}>
            <input value={form.city} onChange={set('city')} autoComplete="address-level2" maxLength={60} />
          </Field>
          <Field label="Note for the store" optional>
            <textarea rows={2} value={form.notes} onChange={set('notes')} maxLength={300} placeholder="e.g. Please call before delivery" />
          </Field>

          <div className="sfp-pay">
            <Banknote size={20} />
            <span>
              <strong>Cash on delivery</strong>
              <small>Pay {data.name} in cash when your order arrives. No card needed.</small>
            </span>
          </div>
          {data.shop.deliveryNote && <p className="sfp-note">{data.shop.deliveryNote}</p>}
        </div>

        <OrderSummary lines={lines} data={data}>
          <ul className="sfp-mini">
            {orderLines.map((l) => (
              <li key={l.key}>
                <span>
                  {Math.min(l.quantity, l.max)} × {l.name}
                  <LineOptions options={l.options} />
                </span>
                <span>{formatPrice(l.price * Math.min(l.quantity, l.max), data.currency)}</span>
              </li>
            ))}
          </ul>
          {state.error && (
            <p className="sfp-error sfp-error--box" role="alert">
              <AlertTriangle size={15} /> {state.error.message}
              {state.error.status === 409 && (
                <>
                  {' '}
                  <Link to={`${data.base}/cart`}>Review your {data.exp.cart.replace(/^Your /, '')}</Link>
                </>
              )}
            </p>
          )}
          <button type="submit" className="sf-btn sf-btn--main sfp-summary__go" disabled={state.sending}>
            {state.sending ? 'Placing your order…' : 'Place order'}
          </button>
          <p className="sfp-secure">
            <Lock size={13} /> Your details go only to {data.name}.
          </p>
        </OrderSummary>
      </form>
    </StorePage>
  );
}
