// One product: photos, price, availability, variations, quantity and Add to cart
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Banknote, Truck, Clock, PencilRuler, MessageCircle } from 'lucide-react';
import StorePage, { Crumbs } from './StorePage';
import { useStore } from './storeContext';
import { Art, Price, ProductCard, isSoldOut } from '../../components/storefront/primitives';
import { Spinner } from '../../components/ui';
import { publicApi } from '../../api/public.api';
import { buildStoreData } from '../../components/storefront/storeData';
import { useCart } from '../../utils/cart';
import { formatPrice } from '../../utils/design';

export function Availability({ p }) {
  if (p.madeToOrder) {
    return (
      <span className="sfp-stock sfp-stock--made">
        <Clock size={15} /> Made to order{p.leadTime ? ` · ${p.leadTime}` : ''}
      </span>
    );
  }
  if (p.stock === 0) return <span className="sfp-stock sfp-stock--out">Sold out</span>;
  if (p.stock <= 5) return <span className="sfp-stock sfp-stock--low">Only {p.stock} left</span>;
  return <span className="sfp-stock sfp-stock--in">In stock</span>;
}

export function Qty({ value, onChange, max = 99, label }) {
  return (
    <div className="sfp-qty" role="group" aria-label={label || 'Quantity'}>
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="Fewer">
        <Minus size={15} />
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="More">
        <Plus size={15} />
      </button>
    </div>
  );
}

export default function ProductPage() {
  const { productSlug } = useParams();
  const { store, data } = useStore();
  const navigate = useNavigate();
  const cart = useCart(store._id);

  // Products of this store are already loaded; fetch only if it isn't among them
  const local = useMemo(() => data.products.find((p) => p.slug === productSlug || p.id === productSlug), [data.products, productSlug]);
  const [remote, setRemote] = useState({ loading: !local, product: null, error: null });
  useEffect(() => {
    if (local) return;
    setRemote({ loading: true, product: null, error: null });
    publicApi
      .getProduct(store.slug, productSlug)
      .then((r) => setRemote({ loading: false, product: buildStoreData({ store, products: [r.product], live: true }).products[0], error: null }))
      .catch((error) => setRemote({ loading: false, product: null, error }));
  }, [local, store, productSlug]);
  const p = local || remote.product;

  const [choice, setChoice] = useState({});
  const [qty, setQty] = useState(1);
  const [image, setImage] = useState(0);
  const [missing, setMissing] = useState([]);
  useEffect(() => {
    setChoice({});
    setQty(1);
    setImage(0);
    setMissing([]);
  }, [productSlug]);

  if (!p && remote.loading) {
    return (
      <StorePage>
        <div className="sfp-loading">
          <Spinner />
        </div>
      </StorePage>
    );
  }
  if (!p) {
    return (
      <StorePage title="Not found">
        <div className="sfp-empty">
          <h1 className="sf-h2">This product isn’t available</h1>
          <p>It may have sold out or been removed.</p>
          <Link className="sf-btn sf-btn--main" to={`${data.base}#products`}>
            See all products
          </Link>
        </div>
      </StorePage>
    );
  }

  const soldOut = isSoldOut(p);
  const max = p.madeToOrder ? 20 : Math.max(1, Math.min(99, p.stock ?? 99));
  const inCart = cart.lines.filter((l) => l.productId === p.id).reduce((n, l) => n + l.quantity, 0);
  const photos = p.images.length ? p.images : [null];
  const related = data.products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4);
  const others = related.length ? related : data.products.filter((x) => x.id !== p.id).slice(0, 4);

  const add = (goToCart) => {
    const notChosen = p.options.filter((o) => !choice[o.name]).map((o) => o.name);
    setMissing(notChosen);
    if (notChosen.length) return;
    cart.add(p, qty, choice);
    if (goToCart) navigate(`${data.base}/checkout`);
  };

  return (
    <StorePage title={p.name} className="sfp-product">
      <Crumbs items={[{ label: data.name, to: data.base }, { label: data.exp.shop, to: '#products' }, { label: p.name }]} />
      <div className="sfp-product__grid">
        <div className="sfp-gallery">
          <div className="sfp-gallery__main sf-card">
            <Art image={photos[image]} icon={p.icon} tone="secondary" iconSize={140} alt={p.name} />
            {soldOut && <span className="sf-badge sf-badge--out">Sold out</span>}
          </div>
          {photos.length > 1 && (
            <div className="sfp-gallery__thumbs">
              {photos.map((src, i) => (
                <button key={src} type="button" className={i === image ? 'on' : ''} onClick={() => setImage(i)} aria-label={`Photo ${i + 1}`}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sfp-info">
          <span className="sf-eyebrow">{p.category}</span>
          <h1 className="sf-h2 sfp-info__name">{p.name}</h1>
          <div className="sfp-info__price">
            <Price p={p} />
            <Availability p={p} />
          </div>
          {p.desc && <p className="sfp-info__desc">{p.desc}</p>}

          {!soldOut && (
            <div className="sfp-buy">
              {p.options.map((o) => (
                <fieldset key={o.name} className={`sfp-option ${missing.includes(o.name) ? 'sfp-option--missing' : ''}`}>
                  <legend>
                    {o.name}
                    {choice[o.name] && <strong>: {choice[o.name]}</strong>}
                  </legend>
                  <div className="sfp-option__values">
                    {o.values.map((v) => (
                      <button
                        key={v}
                        type="button"
                        className={`sfp-chip ${choice[o.name] === v ? 'on' : ''}`}
                        aria-pressed={choice[o.name] === v}
                        onClick={() => {
                          setChoice((c) => ({ ...c, [o.name]: v }));
                          setMissing((m) => m.filter((x) => x !== o.name));
                        }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  {missing.includes(o.name) && <span className="sfp-error">Please choose a {o.name.toLowerCase()}</span>}
                </fieldset>
              ))}

              <div className="sfp-buy__row">
                <Qty value={qty} onChange={setQty} max={max} />
                <button type="button" className="sf-btn sf-btn--main sfp-buy__add" onClick={() => add(false)}>
                  <ShoppingBag size={17} /> {data.exp.add}
                </button>
              </div>
              <button type="button" className="sf-btn sf-btn--ghost sfp-buy__now" onClick={() => add(true)}>
                Buy now · {formatPrice(p.price * qty, data.currency)}
              </button>
              {inCart > 0 && (
                <p className="sfp-incart">
                  {inCart} in your {data.exp.cart.replace(/^Your /, '')} ·{' '}
                  <Link to={`${data.base}/cart`}>View {data.exp.cart.replace(/^Your /, '')}</Link>
                </p>
              )}
            </div>
          )}

          <ul className="sfp-perks">
            <li>
              <Banknote size={16} /> Cash on delivery — pay when it arrives
            </li>
            {(data.shop.deliveryNote || data.shop.deliveryFee > 0) && (
              <li>
                <Truck size={16} />
                {data.shop.deliveryNote ||
                  `Delivery ${formatPrice(data.shop.deliveryFee, data.currency)}${data.shop.freeDeliveryOver ? ` · free over ${formatPrice(data.shop.freeDeliveryOver, data.currency)}` : ''}`}
              </li>
            )}
            {data.chat && (
              <li>
                <MessageCircle size={16} />
                <a href={`${data.chat.split('?')[0]}?text=${encodeURIComponent(`Hi ${data.name}! I have a question about ${p.name}.`)}`} target="_blank" rel="noreferrer">
                  Ask about this on WhatsApp
                </a>
              </li>
            )}
          </ul>

          {data.acceptCustom && (
            <Link className="sfp-custom" to={`${data.base}/custom-order?product=${p.id}`}>
              <PencilRuler size={18} />
              <span>
                <strong>Want it your way?</strong>
                <small>Ask for a different size, colour or design.</small>
              </span>
            </Link>
          )}

          {p.specs.length > 0 && (
            <table className="sfp-specs">
              <caption>Details</caption>
              <tbody>
                {p.specs.map((s) => (
                  <tr key={s.label}>
                    <th scope="row">{s.label}</th>
                    <td>{s.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {others.length > 0 && (
        <section className="sfp-related">
          <h2 className="sf-h2">{related.length ? `More ${p.category.toLowerCase()}` : 'You may also like'}</h2>
          <div className="sf-grid sf-grid--live">
            {others.map((x, i) => (
              <ProductCard key={x.id} p={x} i={i} />
            ))}
          </div>
        </section>
      )}
    </StorePage>
  );
}

