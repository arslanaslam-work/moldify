// The owner's products: add, edit, hide, feature, delete. Changes show on the
// public store straight away.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Star, ExternalLink, Package, Clock, EyeOff, Boxes, Tags } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Alert, Button, Spinner, Switch, Toast } from '../../components/ui';
import ProductEditor from '../../components/products/ProductEditor';
import StockDialog from '../../components/products/StockDialog';
import CategoryManager from '../../components/products/CategoryManager';
import useAuth from '../../hooks/useAuth';
import { productApi } from '../../api/product.api';
import { formatPrice } from '../../utils/design';
import { storePath } from '../../utils/constants';
import { getCategory } from '../../data/categories';
import { getMockContent } from '../../data/mockContent';

function StockBadge({ p, threshold }) {
  if (p.madeToOrder) {
    return (
      <span className="pl-badge pl-badge--made">
        <Clock size={12} /> Made to order
      </span>
    );
  }
  if (p.stock === 0) return <span className="pl-badge pl-badge--out">Sold out</span>;
  if (p.stock <= threshold) return <span className="pl-badge pl-badge--low">{p.stock} left</span>;
  return <span className="pl-badge">{p.stock} in stock</span>;
}

export default function Products() {
  const { store } = useAuth();
  const [state, setState] = useState({ loading: true, error: null, products: [], categories: [], threshold: 5 });
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(null);
  const [stockOf, setStockOf] = useState(null);
  const [managing, setManaging] = useState(false);
  const [params, setParams] = useSearchParams();
  const stockFilter = ['low', 'out'].includes(params.get('stock')) ? params.get('stock') : 'all';

  const load = useCallback(() => {
    return productApi
      .list()
      .then((r) => setState({ loading: false, error: null, products: r.products, categories: r.categories, threshold: r.lowStockThreshold }))
      .catch((error) => setState((s) => ({ ...s, loading: false, error })));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const isLow = (p) => !p.madeToOrder && p.stock <= (p.lowStockThreshold ?? state.threshold);
    return state.products.filter(
      (p) =>
        (cat === 'All' || p.category === cat) &&
        (!q || `${p.name} ${p.category}`.toLowerCase().includes(q)) &&
        (stockFilter === 'all' || (stockFilter === 'out' ? !p.madeToOrder && p.stock === 0 : isLow(p)))
    );
  }, [state.products, query, cat, stockFilter, state.threshold]);
  const lowCount = state.products.filter((p) => !p.madeToOrder && p.stock <= (p.lowStockThreshold ?? state.threshold)).length;
  const outCount = state.products.filter((p) => !p.madeToOrder && p.stock === 0).length;
  const setStockFilter = (v) => setParams(v === 'all' ? {} : { stock: v }, { replace: true });
  const replaceProduct = (product) => setState((s) => ({ ...s, products: s.products.map((x) => (x._id === product._id ? product : x)) }));

  const patch = async (p, changes, message) => {
    setBusy(p._id);
    try {
      const res = await productApi.update(p._id, changes);
      setState((s) => ({ ...s, products: s.products.map((x) => (x._id === p._id ? res.product : x)) }));
      if (message) setToast(message);
    } catch (err) {
      setState((s) => ({ ...s, error: err }));
    } finally {
      setBusy(null);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.name}”? It will disappear from your store. Past orders keep their details.`)) return;
    setBusy(p._id);
    try {
      await productApi.remove(p._id);
      setToast(`“${p.name}” deleted`);
      load();
    } catch (err) {
      setState((s) => ({ ...s, error: err }));
    } finally {
      setBusy(null);
    }
  };

  const onSaved = (product, isNew) => {
    setEditing(null);
    setToast(isNew ? `“${product.name}” added to your store` : 'Product saved');
    load();
  };
  const closeToast = useCallback(() => setToast(null), []);
  const examples = getMockContent(store.category).products.slice(0, 3).map((p) => p.name.toLowerCase());

  return (
    <div className="pl">
      <div className="page-header pl__header">
        <div>
          <span className="eyebrow">Products</span>
          <h1>Your products</h1>
          <p>Everything here appears on your store, with live stock and prices.</p>
        </div>
        <div className="pl__header-actions">
          <Button href={storePath(store.slug)} target="_blank" rel="noreferrer" variant="ghost" icon={ExternalLink}>
            View store
          </Button>
          <Button icon={Plus} onClick={() => setEditing('new')}>
            Add product
          </Button>
        </div>
      </div>

      {state.error && <Alert type="error">{state.error.message}</Alert>}

      {state.loading ? (
        <div className="pl__loading">
          <Spinner />
        </div>
      ) : !state.products.length ? (
        <div className="pl__empty">
          <Package size={36} strokeWidth={1.3} />
          <h2>Add your first product</h2>
          <p>
            For a {getCategory(store.category).short.toLowerCase()} business that could be {examples.join(', ')}. Add photos, a price, and
            choices like size or colour.
          </p>
          <Button icon={Plus} onClick={() => setEditing('new')}>
            Add product
          </Button>
        </div>
      ) : (
        <>
          <div className="pl__tools">
            <label className="pl__search">
              <Search size={16} />
              <input type="search" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products" />
            </label>
            <div className="chips" role="tablist" aria-label="Stock">
              {[
                ['all', 'All stock'],
                ['low', `Low stock${lowCount ? ` (${lowCount})` : ''}`],
                ['out', `Sold out${outCount ? ` (${outCount})` : ''}`],
              ].map(([k, label]) => (
                <button key={k} type="button" role="tab" aria-selected={stockFilter === k} className={`chip ${stockFilter === k ? 'chip--on' : ''} ${k !== 'all' && (k === 'low' ? lowCount : outCount) ? 'chip--warn' : ''}`} onClick={() => setStockFilter(k)}>
                  {label}
                </button>
              ))}
            </div>
            <Button size="sm" variant="ghost" icon={Tags} onClick={() => setManaging(true)}>
              Categories
            </Button>
          </div>
          <div className="pl__tools">
            {state.categories.length > 1 && (
              <div className="chips" role="tablist" aria-label="Category">
                {['All', ...state.categories].map((c) => (
                  <button key={c} type="button" role="tab" aria-selected={cat === c} className={`chip ${cat === c ? 'chip--on' : ''}`} onClick={() => setCat(c)}>
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          <ul className="pl__list">
            {shown.map((p) => (
              <li key={p._id} className={`pl__row ${p.isVisible ? '' : 'pl__row--hidden'}`}>
                <div className="pl__img">{p.images?.[0] ? <img src={p.images[0]} alt="" /> : <Package size={22} strokeWidth={1.4} />}</div>
                <div className="pl__main">
                  <strong>
                    {p.name} {!p.isVisible && <EyeOff size={13} aria-label="Hidden" />}
                  </strong>
                  <span>
                    {p.category}
                    {p.options?.length > 0 && ` · ${p.options.map((o) => `${o.values.length} ${o.name.toLowerCase()}s`).join(', ')}`}
                  </span>
                </div>
                <div className="pl__price">
                  {formatPrice(p.price)}
                  {p.compareAtPrice > p.price && <s>{formatPrice(p.compareAtPrice)}</s>}
                </div>
                <StockBadge p={p} threshold={state.threshold} />
                <div className="pl__actions">
                  <button
                    type="button"
                    className={`pl__icon ${p.featured ? 'on' : ''}`}
                    onClick={() => patch(p, { featured: !p.featured }, p.featured ? 'Removed from featured' : 'Featured on your store')}
                    aria-label={p.featured ? `Unfeature ${p.name}` : `Feature ${p.name}`}
                    aria-pressed={p.featured}
                    title="Featured"
                    disabled={busy === p._id}
                  >
                    <Star size={16} />
                  </button>
                  <Switch checked={p.isVisible} onChange={(on) => patch(p, { isVisible: on }, on ? 'Shown on your store' : 'Hidden from your store')} label={`Show ${p.name} on store`} disabled={busy === p._id} />
                  {!p.madeToOrder && (
                    <button type="button" className="pl__icon" onClick={() => setStockOf(p)} aria-label={`Stock and history for ${p.name}`} title="Stock">
                      <Boxes size={16} />
                    </button>
                  )}
                  <button type="button" className="pl__icon" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`} title="Edit">
                    <Pencil size={16} />
                  </button>
                  <button type="button" className="pl__icon pl__icon--danger" onClick={() => remove(p)} aria-label={`Delete ${p.name}`} title="Delete" disabled={busy === p._id}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
            {!shown.length && <li className="pl__none">{stockFilter !== 'all' ? 'Nothing here — your stock looks good.' : 'No products match your search.'}</li>}
          </ul>
        </>
      )}

      {editing && (
        <ProductEditor
          product={editing === 'new' ? null : editing}
          storeCategory={store.category}
          categories={state.categories}
          onClose={() => setEditing(null)}
          onSaved={onSaved}
        />
      )}
      {stockOf && (
        <StockDialog
          product={stockOf}
          onClose={() => setStockOf(null)}
          onSaved={(product) => {
            replaceProduct(product);
            setToast(`${product.name}: ${product.stock} in stock`);
          }}
        />
      )}
      {managing && (
        <CategoryManager
          products={state.products}
          onClose={() => setManaging(false)}
          onChanged={async () => {
            setCat('All');
            await load();
            setToast('Categories updated');
          }}
        />
      )}
      <Toast message={toast} onClose={closeToast} />
    </div>
  );
}
