// The owner's Cash on Delivery orders and custom-order requests.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShoppingBag, Inbox, Phone, MessageCircle, MapPin, Mail, X, RefreshCw } from 'lucide-react';
import { Alert, Button, Spinner, Toast } from '../../components/ui';
import { orderApi } from '../../api/order.api';
import { formatPrice } from '../../utils/design';
import { telLink, whatsappLink, mailLink } from '../../utils/contactLinks';
import useAuth from '../../hooks/useAuth';

const STATUS = {
  pending: 'New',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
const ACTION = { confirmed: 'Confirm order', shipped: 'Mark shipped', delivered: 'Mark delivered', cancelled: 'Cancel order' };
const REQUEST_STATUS = { new: 'New', contacted: 'Contacted', accepted: 'Accepted', declined: 'Declined', done: 'Done' };

const when = (d) => new Date(d).toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const options = (o) => (o ? Object.entries(o).map(([k, v]) => `${k}: ${v}`).join(' · ') : '');

function OrderDetail({ order, next, storeName, onStatus, busy, onClose }) {
  const c = order.customer;
  return (
    <aside className="od" aria-label={`Order ${order.orderNumber}`}>
      <header className="od__head">
        <div>
          <span className="eyebrow">Order {order.orderNumber}</span>
          <h2>{c.name}</h2>
          <span className={`os os--${order.status}`}>{STATUS[order.status]}</span>
        </div>
        <Button variant="ghost" size="sm" icon={X} onClick={onClose} aria-label="Close order" />
      </header>

      <ul className="od__contact">
        <li>
          <Phone size={15} /> <a href={telLink(c.phone)}>{c.phone}</a>
          <a className="od__wa" href={whatsappLink(c.phone, `Hi ${c.name.split(' ')[0]}! This is ${storeName} about your order ${order.orderNumber}.`)} target="_blank" rel="noreferrer">
            <MessageCircle size={14} /> WhatsApp
          </a>
        </li>
        {c.email && (
          <li>
            <Mail size={15} /> <a href={mailLink(c.email)}>{c.email}</a>
          </li>
        )}
        <li>
          <MapPin size={15} /> {c.address}, {c.city}
        </li>
      </ul>
      {c.notes && <p className="od__notes">“{c.notes}”</p>}

      <ul className="od__items">
        {order.items.map((i, n) => (
          <li key={n}>
            {i.image ? <img src={i.image} alt="" /> : <span className="od__noimg" />}
            <span>
              <strong>
                {i.quantity} × {i.name}
              </strong>
              {(i.options || i.madeToOrder) && <small>{[options(i.options), i.madeToOrder && 'Made to order'].filter(Boolean).join(' · ')}</small>}
            </span>
            <span>{formatPrice(i.price * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="od__totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
        </div>
        <div>
          <dt>Delivery</dt>
          <dd>{order.deliveryFee ? formatPrice(order.deliveryFee) : 'Free'}</dd>
        </div>
        <div className="od__total">
          <dt>Collect in cash</dt>
          <dd>{formatPrice(order.total)}</dd>
        </div>
      </dl>

      {next[order.status]?.length > 0 && (
        <div className="od__actions">
          {next[order.status].map((s) => (
            <Button
              key={s}
              variant={s === 'cancelled' ? 'ghost' : 'primary'}
              size="sm"
              loading={busy === s}
              disabled={Boolean(busy)}
              onClick={() => {
                if (s === 'cancelled' && !window.confirm('Cancel this order? Its items go back into stock.')) return;
                onStatus(s);
              }}
            >
              {ACTION[s]}
            </Button>
          ))}
        </div>
      )}
      <ol className="od__history">
        {order.statusHistory.map((h, i) => (
          <li key={i}>
            {STATUS[h.status]} · {when(h.at)}
          </li>
        ))}
      </ol>
    </aside>
  );
}

function Requests({ onError }) {
  const [list, setList] = useState(null);
  useEffect(() => {
    orderApi
      .requests()
      .then((r) => setList(r.requests))
      .catch((e) => {
        onError(e);
        setList([]);
      });
  }, [onError]);
  const setStatus = async (r, status) => {
    try {
      const res = await orderApi.setRequestStatus(r._id, status);
      setList((l) => l.map((x) => (x._id === r._id ? res.request : x)));
    } catch (e) {
      onError(e);
    }
  };
  if (!list) return <Spinner />;
  if (!list.length) {
    return (
      <div className="pl__empty">
        <Inbox size={34} strokeWidth={1.3} />
        <h2>No custom requests yet</h2>
        <p>When customers send a custom order or quote request from your store, it appears here.</p>
      </div>
    );
  }
  return (
    <ul className="rq">
      {list.map((r) => (
        <li key={r._id} className="rq__item">
          <header>
            <div>
              <strong>{r.customer.name}</strong>
              <span>
                {r.reference} · {when(r.createdAt)}
              </span>
            </div>
            <select value={r.status} onChange={(e) => setStatus(r, e.target.value)} aria-label={`Status of request ${r.reference}`} className={`os os--req-${r.status}`}>
              {Object.entries(REQUEST_STATUS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </header>
          {r.productName && <p className="rq__product">Based on: {r.productName}</p>}
          <p className="rq__details">{r.details}</p>
          <div className="rq__meta">
            {r.budget && <span>Budget: {r.budget}</span>}
            {r.neededBy && <span>Needed by {new Date(r.neededBy).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
            {r.customer.city && <span>{r.customer.city}</span>}
          </div>
          <div className="rq__contact">
            <a href={telLink(r.customer.phone)}>
              <Phone size={14} /> {r.customer.phone}
            </a>
            <a href={whatsappLink(r.customer.phone, `Hi ${r.customer.name.split(' ')[0]}! About your request ${r.reference}.`)} target="_blank" rel="noreferrer">
              <MessageCircle size={14} /> WhatsApp
            </a>
            {r.customer.email && (
              <a href={mailLink(r.customer.email)}>
                <Mail size={14} /> {r.customer.email}
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Orders() {
  const { store } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'requests' ? 'requests' : 'orders';
  const [filter, setFilter] = useState('all');
  const [state, setState] = useState({ loading: true, orders: [], counts: {}, next: {}, newRequests: 0 });
  const [error, setError] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [busy, setBusy] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    orderApi
      .list()
      .then((r) => setState({ loading: false, orders: r.orders, counts: r.counts, next: r.next, newRequests: r.newRequests }))
      .catch((e) => {
        setError(e);
        setState((s) => ({ ...s, loading: false }));
      });
  }, []);
  useEffect(load, [load]);

  const shown = useMemo(() => (filter === 'all' ? state.orders : state.orders.filter((o) => o.status === filter)), [state.orders, filter]);
  const open = state.orders.find((o) => o._id === openId);

  const setStatus = async (status) => {
    setBusy(status);
    try {
      const res = await orderApi.setStatus(open._id, status);
      setState((s) => {
        const orders = s.orders.map((o) => (o._id === res.order._id ? res.order : o));
        const counts = Object.fromEntries(Object.keys(STATUS).map((k) => [k, orders.filter((o) => o.status === k).length]));
        return { ...s, orders, counts };
      });
      setToast(`Order ${res.order.orderNumber}: ${STATUS[status].toLowerCase()}`);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };
  const onError = useCallback((e) => setError(e), []);
  const closeToast = useCallback(() => setToast(null), []);

  return (
    <div className="orders">
      <div className="page-header pl__header">
        <div>
          <span className="eyebrow">Orders</span>
          <h1>Orders</h1>
          <p>Cash-on-delivery orders from your store. Confirm them, then mark them delivered when paid.</p>
        </div>
        <div className="pl__header-actions">
          <Button variant="ghost" icon={RefreshCw} onClick={load}>
            Refresh
          </Button>
        </div>
      </div>

      <div className="segmented orders__tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'orders'} className={tab === 'orders' ? 'on' : ''} onClick={() => setParams({}, { replace: true })}>
          <ShoppingBag size={15} /> Orders
        </button>
        <button type="button" role="tab" aria-selected={tab === 'requests'} className={tab === 'requests' ? 'on' : ''} onClick={() => setParams({ tab: 'requests' }, { replace: true })}>
          <Inbox size={15} /> Custom requests {state.newRequests > 0 && <span className="orders__dot">{state.newRequests}</span>}
        </button>
      </div>

      {error && <Alert type="error">{error.message}</Alert>}

      {tab === 'requests' ? (
        <Requests onError={onError} />
      ) : state.loading && !state.orders.length ? (
        <Spinner />
      ) : !state.orders.length ? (
        <div className="pl__empty">
          <ShoppingBag size={34} strokeWidth={1.3} />
          <h2>No orders yet</h2>
          <p>{store.isPublished ? 'Share your store link — new orders will appear here.' : 'Publish your store so customers can order.'}</p>
        </div>
      ) : (
        <div className={`orders__layout ${open ? 'orders__layout--open' : ''}`}>
          <div>
            <div className="chips orders__filters" role="tablist" aria-label="Filter orders">
              {['all', ...Object.keys(STATUS)].map((k) => (
                <button key={k} type="button" role="tab" aria-selected={filter === k} className={`chip ${filter === k ? 'chip--on' : ''}`} onClick={() => setFilter(k)}>
                  {k === 'all' ? 'All' : STATUS[k]} {k !== 'all' && state.counts[k] > 0 && <small>{state.counts[k]}</small>}
                </button>
              ))}
            </div>
            <ul className="ol">
              {shown.map((o) => (
                <li key={o._id}>
                  <button type="button" className={`ol__row ${openId === o._id ? 'on' : ''}`} onClick={() => setOpenId(o._id)}>
                    <span className="ol__who">
                      <strong>{o.customer.name}</strong>
                      <small>
                        {o.orderNumber} · {when(o.createdAt)}
                      </small>
                    </span>
                    <span className="ol__items">
                      {o.items.reduce((n, i) => n + i.quantity, 0)} item{o.items.reduce((n, i) => n + i.quantity, 0) === 1 ? '' : 's'} · {o.customer.city}
                    </span>
                    <strong className="ol__total">{formatPrice(o.total)}</strong>
                    <span className={`os os--${o.status}`}>{STATUS[o.status]}</span>
                  </button>
                </li>
              ))}
              {!shown.length && <li className="pl__none">No {STATUS[filter]?.toLowerCase()} orders.</li>}
            </ul>
          </div>
          {open && <OrderDetail order={open} next={state.next} storeName={store.name} onStatus={setStatus} busy={busy} onClose={() => setOpenId(null)} />}
        </div>
      )}
      <Toast message={toast} onClose={closeToast} />
    </div>
  );
}
