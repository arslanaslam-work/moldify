// Custom order / quote request (custom cakes, crochet commissions, furniture
// sizes, services…). It goes to the owner's dashboard under Custom requests.
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Send, CheckCircle2, MessageCircle } from 'lucide-react';
import StorePage from './StorePage';
import { useStore } from './storeContext';
import { publicApi } from '../../api/public.api';
import { Art } from '../../components/storefront/primitives';
import { whatsappLink } from '../../utils/contactLinks';

const PLACEHOLDER = {
  bakery: 'e.g. A two-tier chocolate cake for 20 people, unicorn theme, “Happy 7th Birthday Zara”',
  crochet: 'e.g. A bunny plush like your pink one but in blue, about 30 cm tall',
  jewellery: 'e.g. A silver ring with my initials, size 7',
  home: 'e.g. A sheesham dining table for 6, 180 × 90 cm, walnut finish',
  services: 'e.g. What you need done, where, and when',
  restaurant: 'e.g. Catering for 50 guests on Saturday evening — BBQ and karahi',
  clothing: 'e.g. Custom-stitched kurta, my measurements, navy colour',
};

const today = () => new Date().toISOString().slice(0, 10);

export default function CustomOrderPage() {
  const { store, data } = useStore();
  const [params] = useSearchParams();
  const product = useMemo(() => data.products.find((p) => p.id === params.get('product')), [data.products, params]);
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: data.contact.city || '', details: '', budget: '', neededBy: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ sending: false, error: null, done: null });
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  if (!data.acceptCustom) {
    return (
      <StorePage title="Custom orders" className="sfp-custom-page">
        <div className="sfp-empty sf-card">
          <h1 className="sf-h3">{data.name} doesn’t take custom orders online</h1>
          <p>You can still contact the store directly.</p>
          <Link to={`${data.base}#contact`} className="sf-btn sf-btn--main">
            Contact details
          </Link>
        </div>
      </StorePage>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (form.name.trim().length < 2) x.name = 'Enter your name';
    if (!/^[+\d][\d\s-]{6,19}$/.test(form.phone.trim())) x.phone = 'Enter a phone number, e.g. 0300 1234567';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) x.email = 'Email address is not valid';
    if (form.details.trim().length < 10) x.details = 'Tell the store a little more (at least 10 characters)';
    setErrors(x);
    if (Object.keys(x).length) return;
    setState({ sending: true, error: null, done: null });
    try {
      const res = await publicApi.customRequest(store.slug, { ...form, product: product?.id || undefined, neededBy: form.neededBy || undefined });
      setState({ sending: false, error: null, done: res.request });
    } catch (err) {
      setState({ sending: false, error: err, done: null });
    }
  };

  if (state.done) {
    const chat = data.contact.whatsapp || data.contact.phone;
    return (
      <StorePage title="Request sent" className="sfp-custom-page">
        <div className="sfp-confirm sf-card">
          <CheckCircle2 size={40} strokeWidth={1.5} className="sfp-confirm__icon" />
          <span className="sf-eyebrow">Request {state.done.reference}</span>
          <h1 className="sf-h2">Request sent!</h1>
          <p>
            {data.name} will contact you on {form.phone} to talk through the details and price. Nothing is charged until you agree.
          </p>
          <div className="sfp-confirm__actions">
            {chat && (
              <a className="sf-btn sf-btn--ghost" href={whatsappLink(chat, `Hi ${data.name}! I sent custom request ${state.done.reference}.`)} target="_blank" rel="noreferrer">
                <MessageCircle size={16} /> Message the store
              </a>
            )}
            <Link to={data.base} className="sf-btn sf-btn--main">
              Back to {data.name}
            </Link>
          </div>
        </div>
      </StorePage>
    );
  }

  return (
    <StorePage title={data.exp.custom} className="sfp-custom-page">
      <div className="sfp-custom__head">
        <span className="sf-eyebrow">Made just for you</span>
        <h1 className="sf-h2">{data.exp.custom}</h1>
        <p>Describe what you’d like and {data.name} will get back to you with the details and a price.</p>
      </div>
      <form className="sfp-form sf-card" onSubmit={submit} noValidate>
        {product && (
          <div className="sfp-custom__product">
            <Art image={product.image} icon={product.icon} tone="surface" iconSize={26} alt="" />
            <span>
              Based on <strong>{product.name}</strong>
            </span>
          </div>
        )}
        <label className={`sfp-field ${errors.details ? 'sfp-field--error' : ''}`}>
          <span>What would you like?</span>
          <textarea rows={5} value={form.details} onChange={set('details')} maxLength={1500} placeholder={PLACEHOLDER[store.category] || 'Describe what you would like — size, colour, quantity, design…'} />
          {errors.details && <em className="sfp-error">{errors.details}</em>}
        </label>
        <div className="sfp-form__row">
          <label className="sfp-field">
            <span>
              Budget <small>(optional)</small>
            </span>
            <input value={form.budget} onChange={set('budget')} maxLength={40} placeholder="e.g. Rs 8,000" />
          </label>
          <label className="sfp-field">
            <span>
              Needed by <small>(optional)</small>
            </span>
            <input type="date" min={today()} value={form.neededBy} onChange={set('neededBy')} />
          </label>
        </div>
        <div className="sfp-form__row">
          <label className={`sfp-field ${errors.name ? 'sfp-field--error' : ''}`}>
            <span>Your name</span>
            <input value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} />
            {errors.name && <em className="sfp-error">{errors.name}</em>}
          </label>
          <label className={`sfp-field ${errors.phone ? 'sfp-field--error' : ''}`}>
            <span>Phone number</span>
            <input value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" maxLength={20} placeholder="0300 1234567" />
            {errors.phone && <em className="sfp-error">{errors.phone}</em>}
          </label>
        </div>
        <div className="sfp-form__row">
          <label className={`sfp-field ${errors.email ? 'sfp-field--error' : ''}`}>
            <span>
              Email <small>(optional)</small>
            </span>
            <input type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={120} />
            {errors.email && <em className="sfp-error">{errors.email}</em>}
          </label>
          <label className="sfp-field">
            <span>
              City <small>(optional)</small>
            </span>
            <input value={form.city} onChange={set('city')} maxLength={60} />
          </label>
        </div>
        {state.error && (
          <p className="sfp-error sfp-error--box" role="alert">
            {state.error.message}
          </p>
        )}
        <button type="submit" className="sf-btn sf-btn--main sfp-summary__go" disabled={state.sending}>
          <Send size={16} /> {state.sending ? 'Sending…' : 'Send request'}
        </button>
      </form>
    </StorePage>
  );
}
