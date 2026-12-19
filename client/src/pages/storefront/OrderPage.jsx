// Order confirmation (right after checkout) and order status lookup.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, PackageCheck, Truck, XCircle, BadgeCheck, MessageCircle, Search } from 'lucide-react';
import StorePage from './StorePage';
import { useStore } from './storeContext';
import { formatPrice } from '../../utils/design';
import { publicApi } from '../../api/public.api';
import { LineOptions } from './CartPage';
import { whatsappLink } from '../../utils/contactLinks';

const STEPS = [
  { id: 'pending', label: 'Order received', icon: Clock },
  { id: 'confirmed', label: 'Confirmed', icon: BadgeCheck },
  { id: 'shipped', label: 'Shipped', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: PackageCheck },
];

function Timeline({ status }) {
  if (status === 'cancelled') {
    return (
      <p className="sfp-cancelled">
        <XCircle size={18} /> This order was cancelled. Contact the store if you have questions.
      </p>
    );
  }
  const at = STEPS.findIndex((s) => s.id === status);
  return (
    <ol className="sfp-steps">
      {STEPS.map(({ id, label, icon: Icon }, i) => (
        <li key={id} className={i <= at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}>
          <Icon size={18} /> <span>{label}</span>
        </li>
      ))}
    </ol>
  );
}

export default function OrderPage() {
  const { orderNumber } = useParams();
  const { store, data } = useStore();
  const [order, setOrder] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(`moldify_order_${orderNumber}`));
    } catch {
      return null;
    }
  });
  const fresh = Boolean(order);
  const [phone, setPhone] = useState(order?.phone || '');
  const [lookup, setLookup] = useState({ loading: false, error: null });

  const find = async (e) => {
    e?.preventDefault();
    setLookup({ loading: true, error: null });
    try {
      const res = await publicApi.trackOrder(store.slug, orderNumber, phone);
      setOrder({ ...res.order, phone });
      setLookup({ loading: false, error: null });
    } catch (err) {
      setLookup({ loading: false, error: err });
    }
  };

  // Refresh the status when the confirmation is opened again later
  useEffect(() => {
    if (fresh && phone) find();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!order) {
    return (
      <StorePage title="Your order" className="sfp-order">
        <form className="sfp-lookup sf-card" onSubmit={find}>
          <Search size={26} strokeWidth={1.4} />
          <h1 className="sf-h3">Check order {orderNumber}</h1>
          <p>Enter the phone number you used at checkout.</p>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="0300 1234567" aria-label="Phone number" />
          {lookup.error && <p className="sfp-error">{lookup.error.message}</p>}
          <button type="submit" className="sf-btn sf-btn--main" disabled={lookup.loading || phone.replace(/\D/g, '').length < 7}>
            {lookup.loading ? 'Checking…' : 'Show my order'}
          </button>
        </form>
      </StorePage>
    );
  }

  const chat = data.contact.whatsapp || data.contact.phone;
  return (
    <StorePage title={`Order ${order.orderNumber}`} className="sfp-order">
      <div className="sfp-confirm sf-card">
        <CheckCircle2 size={40} strokeWidth={1.5} className="sfp-confirm__icon" />
        <span className="sf-eyebrow">Order {order.orderNumber}</span>
        <h1 className="sf-h2">{order.status === 'pending' ? `Thank you, ${order.customer.name.split(' ')[0]}!` : 'Your order'}</h1>
        <p>
          {order.status === 'pending'
            ? `${data.name} has received your order and will contact you to confirm it. Pay ${formatPrice(order.total, data.currency)} in cash when it arrives.`
            : `Here’s the latest on your order from ${data.name}.`}
        </p>
        <Timeline status={order.status} />

        <ul className="sfp-mini">
          {order.items.map((i, n) => (
            <li key={n}>
              <span>
                {i.quantity} × {i.name}
                <LineOptions options={i.options} />
                {i.madeToOrder && <span className="sfp-line__opts">Made to order</span>}
              </span>
              <span>{formatPrice(i.price * i.quantity, data.currency)}</span>
            </li>
          ))}
          <li>
            <span>Delivery</span>
            <span>{order.deliveryFee ? formatPrice(order.deliveryFee, data.currency) : 'Free'}</span>
          </li>
          <li className="sfp-mini__total">
            <span>Total · cash on delivery</span>
            <span>{formatPrice(order.total, data.currency)}</span>
          </li>
        </ul>

        <p className="sfp-note">Save your order number <strong>{order.orderNumber}</strong> to check its status here later.</p>
        <div className="sfp-confirm__actions">
          {chat && (
            <a className="sf-btn sf-btn--ghost" href={whatsappLink(chat, `Hi ${data.name}! About my order ${order.orderNumber}.`)} target="_blank" rel="noreferrer">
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
