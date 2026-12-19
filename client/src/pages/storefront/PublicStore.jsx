// A business's public website: /store/:slug and its pages
// (product, cart, checkout, order, custom order). Anyone can open it — no
// account needed. The store is loaded once here; every page is drawn with the
// store's own saved design by the shared storefront renderer.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useParams, Link } from 'react-router-dom';
import { Eye, Check, X } from 'lucide-react';
import { useStorefrontStyle, storefrontClasses } from '../../components/storefront/Storefront';
import { buildStoreData } from '../../components/storefront/storeData';
import { SfContext, ContactList, PoweredBy } from '../../components/storefront/primitives';
import { Button, Spinner } from '../../components/ui';
import useMediaQuery from '../../hooks/useMediaQuery';
import useAuth from '../../hooks/useAuth';
import { publicApi } from '../../api/public.api';
import { storeApi } from '../../api/store.api';
import { CART_ADDED_EVENT } from '../../utils/cart';
import { StoreContext } from './storeContext';

function OwnerBar({ store, onPublish, publishing }) {
  return (
    <div className="owner-bar" role="status">
      <span className="owner-bar__text">
        <Eye size={15} />
        {store.isPublished
          ? 'You’re viewing your live store.'
          : 'Preview — only you can see this. Customers see a “coming soon” page until you publish.'}
      </span>
      <span className="owner-bar__actions">
        <Button to="/dashboard/products" size="sm" variant="outline-light">
          Products
        </Button>
        <Button to="/dashboard/design" size="sm" variant="outline-light">
          Edit design
        </Button>
        {!store.isPublished && (
          <Button size="sm" variant="light" onClick={onPublish} loading={publishing}>
            Publish store
          </Button>
        )}
      </span>
    </div>
  );
}

function ComingSoon({ store, data }) {
  const { d, vars } = useStorefrontStyle(store.design);
  return (
    <SfContext.Provider value={{ data, d, live: true, compact: false, onHome: true }}>
      <div className={storefrontClasses(d, false, 'sf--live sf-soon')} style={vars}>
        <div className="sf-soon__card">
          {store.logo ? <img className="sf-soon__logo" src={store.logo} alt={store.name} /> : <span className="sf-logo-text">{store.name}</span>}
          <span className="sf-eyebrow">Opening soon</span>
          <h1 className="sf-h1">{store.name}</h1>
          <p>{store.tagline || 'We’re putting the finishing touches on our online store. Check back soon!'}</p>
          <div className="sf-soon__contact">
            <ContactList />
          </div>
        </div>
        <PoweredBy />
      </div>
    </SfContext.Provider>
  );
}

// "Added to cart" confirmation that floats above any store page
function CartToast({ storeId, base, label }) {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    const onAdd = (e) => e.detail.storeId === storeId && setMsg(e.detail.name);
    window.addEventListener(CART_ADDED_EVENT, onAdd);
    return () => window.removeEventListener(CART_ADDED_EVENT, onAdd);
  }, [storeId]);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => setMsg(null), 3500);
    return () => clearTimeout(t);
  }, [msg]);
  if (!msg) return null;
  return (
    <div className="sf-toast" role="status">
      <Check size={16} /> <span>“{msg}” added</span>
      <Link to={`${base}/cart`} onClick={() => setMsg(null)}>
        View {label}
      </Link>
      <button type="button" onClick={() => setMsg(null)} aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}

export function StoreNotFound({ message }) {
  return (
    <div className="not-found container">
      <div className="not-found__inner">
        <span className="not-found__code">404</span>
        <h1 className="not-found__title">
          We couldn’t find <em>that store.</em>
        </h1>
        <p>{message || 'The link may be wrong, or the store has moved.'}</p>
        <Button to="/" arrow>
          Go to Moldify
        </Button>
      </div>
    </div>
  );
}

export default function PublicStore() {
  const { slug } = useParams();
  const { setStore: setOwnerStore } = useAuth();
  const compact = useMediaQuery('(max-width: 760px)');
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const [publishing, setPublishing] = useState(false);

  const load = useCallback(
    (quiet = false) => {
      if (!quiet) setState({ loading: true, error: null, data: null });
      return publicApi
        .getStore(slug)
        .then((data) => setState({ loading: false, error: null, data }))
        .catch((err) => !quiet && setState({ loading: false, error: err, data: null }));
    },
    [slug]
  );

  useEffect(() => {
    load();
  }, [load]);

  const store = state.data?.store;
  const products = state.data?.products;
  const data = useMemo(() => (store ? buildStoreData({ store, products: products || [], live: true }) : null), [store, products]);

  useEffect(() => {
    if (store) document.title = `${store.name}${store.tagline ? ` — ${store.tagline}` : ''}`;
    return () => {
      document.title = 'Moldify — Websites as unique as your business';
    };
  }, [store]);

  const publish = async () => {
    setPublishing(true);
    try {
      const res = await storeApi.setPublished(true);
      setOwnerStore(res.store);
      setState((s) => ({ ...s, data: { ...s.data, store: { ...s.data.store, isPublished: true } } }));
    } finally {
      setPublishing(false);
    }
  };

  const ctx = useMemo(
    () => (store ? { store, products, data, isOwner: state.data.isOwner, compact, reload: () => load(true) } : null),
    [store, products, data, state.data, compact, load]
  );

  if (state.loading) return <Spinner fullScreen />;
  if (state.error) return <StoreNotFound message={state.error.status === 404 ? null : state.error.message} />;
  if (state.data.comingSoon) return <ComingSoon store={store} data={data} />;

  return (
    <StoreContext.Provider value={ctx}>
      {state.data.isOwner && <OwnerBar store={store} onPublish={publish} publishing={publishing} />}
      <Outlet />
      <CartToast storeId={store._id} base={data.base} label={data.exp.cart.replace(/^Your /, '')} />
    </StoreContext.Provider>
  );
}
