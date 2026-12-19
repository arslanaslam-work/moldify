// The customer's cart for this store
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, AlertTriangle } from 'lucide-react';
import StorePage from './StorePage';
import { useStore } from './storeContext';
import { Art } from '../../components/storefront/primitives';
import { useCart } from '../../utils/cart';
import { formatPrice } from '../../utils/design';
import { Qty } from './ProductPage';
import { reconcile, totals } from './cartLines';

export function OrderSummary({ lines, data, children }) {
  const t = totals(lines, data.shop);
  const money = (n) => formatPrice(n, data.currency);
  return (
    <aside className="sfp-summary sf-card">
      <h2 className="sf-h3">Order summary</h2>
      <dl>
        <div>
          <dt>Subtotal</dt>
          <dd>{money(t.subtotal)}</dd>
        </div>
        <div>
          <dt>Delivery</dt>
          <dd>{t.delivery ? money(t.delivery) : 'Free'}</dd>
        </div>
        {!t.free && data.shop.freeDeliveryOver > 0 && t.subtotal < data.shop.freeDeliveryOver && (
          <p className="sfp-summary__hint">Add {money(data.shop.freeDeliveryOver - t.subtotal)} more for free delivery</p>
        )}
        <div className="sfp-summary__total">
          <dt>Total</dt>
          <dd>{money(t.total)}</dd>
        </div>
      </dl>
      <p className="sfp-summary__cod">Pay in cash when your order arrives.</p>
      {children}
    </aside>
  );
}

export function LineOptions({ options }) {
  const entries = Object.entries(options || {});
  if (!entries.length) return null;
  return <span className="sfp-line__opts">{entries.map(([k, v]) => `${k}: ${v}`).join(' · ')}</span>;
}

export default function CartPage() {
  const { store, data } = useStore();
  const cart = useCart(store._id);
  const lines = useMemo(() => reconcile(cart.lines, data.products), [cart.lines, data.products]);
  const problems = lines.some((l) => l.problem);
  const ready = lines.some((l) => !l.unavailable);
  const title = data.exp.cart;

  return (
    <StorePage title={title} className="sfp-cart">
      <h1 className="sf-h2 sfp-title">{title}</h1>
      {!lines.length ? (
        <div className="sfp-empty sf-card">
          <ShoppingBag size={34} strokeWidth={1.3} />
          <h2 className="sf-h3">Nothing here yet</h2>
          <p>Browse {data.name} and add what you love.</p>
          <Link to={`${data.base}#products`} className="sf-btn sf-btn--main">
            Start shopping <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="sfp-cart__grid">
          <ul className="sfp-lines">
            {lines.map((l) => (
              <li key={l.key} className={`sfp-line sf-card ${l.unavailable ? 'sfp-line--off' : ''}`}>
                <Link to={`${data.base}/p/${l.slug || l.productId}`} className="sfp-line__img">
                  <Art image={l.image} icon={ShoppingBag} tone="surface" iconSize={28} alt="" />
                </Link>
                <div className="sfp-line__info">
                  <Link to={`${data.base}/p/${l.slug || l.productId}`} className="sfp-line__name">
                    {l.name}
                  </Link>
                  <LineOptions options={l.options} />
                  <span className="sfp-line__unit">{formatPrice(l.price, data.currency)} each</span>
                  {l.problem && (
                    <span className="sfp-error">
                      <AlertTriangle size={13} /> {l.problem}
                    </span>
                  )}
                </div>
                {!l.unavailable && (
                  <Qty value={Math.min(l.quantity, l.max)} max={l.max} onChange={(q) => cart.setQuantity(l.key, q)} label={`Quantity of ${l.name}`} />
                )}
                <strong className="sfp-line__total">{l.unavailable ? '—' : formatPrice(l.price * Math.min(l.quantity, l.max), data.currency)}</strong>
                <button type="button" className="sfp-line__remove" onClick={() => cart.remove(l.key)} aria-label={`Remove ${l.name}`}>
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
          <OrderSummary lines={lines} data={data}>
            {problems && <p className="sfp-error">Items marked above will be left out or adjusted.</p>}
            {ready ? (
              <Link to={`${data.base}/checkout`} className="sf-btn sf-btn--main sfp-summary__go">
                Checkout <ArrowRight size={16} />
              </Link>
            ) : (
              <span className="sf-btn sf-btn--main sfp-summary__go is-disabled" aria-disabled="true">
                Checkout
              </span>
            )}
            <Link to={`${data.base}#products`} className="sfp-summary__more">
              Continue shopping
            </Link>
          </OrderSummary>
        </div>
      )}
    </StorePage>
  );
}
