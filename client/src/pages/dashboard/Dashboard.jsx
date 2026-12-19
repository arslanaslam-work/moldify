import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Palette, Package, ShoppingBag, Server, ExternalLink, ArrowRight, Settings as SettingsIcon, TriangleAlert, Trophy, Receipt } from 'lucide-react';
import { Alert, Badge, Button, Card, Switch } from '../../components/ui';
import StorePreview from '../../components/storefront/StorePreview';
import useAuth from '../../hooks/useAuth';
import { healthApi } from '../../api/auth.api';
import { storeApi } from '../../api/store.api';
import { dashboardApi } from '../../api/dashboard.api';
import { formatPrice } from '../../utils/design';
import SalesChart from '../../components/dashboard/SalesChart';
import RestockButton from '../../components/dashboard/RestockButton';

const STATUS = { pending: 'New', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
const when = (d) => new Date(d).toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

function Stat({ label, value, sub, to, warn }) {
  const inner = (
    <>
      <span className="dash__stat-label">{label}</span>
      <strong>{value}</strong>
      {sub && <span className={`dash__stat-sub ${warn ? 'dash__stat-sub--warn' : ''}`}>{sub}</span>}
    </>
  );
  return to ? (
    <Link to={to} className={`dash__stat ${warn ? 'dash__stat--warn' : ''}`}>
      {inner}
    </Link>
  ) : (
    <div className="dash__stat">{inner}</div>
  );
}
import { getCategory } from '../../data/categories';
import { storePath, storeUrl } from '../../utils/constants';

const NEXT_STEPS = [
  { icon: Package, title: 'Add your products', text: 'Photos, prices, variations and stock.', to: '/dashboard/products' },
  { icon: Sparkles, title: 'Design your look with AI', text: 'Get three personalised website designs.', to: '/dashboard/ai' },
  { icon: Palette, title: 'Customise your website', text: 'Fine-tune layout, colours, fonts and photos.', to: '/dashboard/design' },
  { icon: ShoppingBag, title: 'Manage orders', text: 'Cash-on-delivery orders and custom requests.', to: '/dashboard/orders' },
];

export default function Dashboard() {
  const { user, store, setStore } = useAuth();
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [health, setHealth] = useState(null);
  // Set by onboarding right after the store is created (shown once)
  const [welcome] = useState(() => {
    try {
      return sessionStorage.getItem('moldify_welcome') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      sessionStorage.removeItem('moldify_welcome');
    } catch {
      /* ignore */
    }
  }, []);

  const togglePublish = async (value) => {
    setPublishing(true);
    setPublishError('');
    try {
      const res = await storeApi.setPublished(value);
      setStore(res.store);
    } catch (err) {
      setPublishError(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState(null);
  const loadSummary = () =>
    dashboardApi
      .summary()
      .then((r) => {
        setSummary(r);
        setSummaryError(null);
      })
      .catch(setSummaryError);
  useEffect(() => {
    healthApi.check().then(setHealth).catch(() => setHealth({ success: false }));
    loadSummary();
  }, []);

  return (
    <div className="dash">
      <div className="page-header">
        <span className="eyebrow">{getCategory(store.category).label}</span>
        <h1>
          {welcome ? 'Your store is ready' : 'Welcome back'}, {user?.name?.split(' ')[0]}
        </h1>
        <p>
          {welcome
            ? `${store.name} has been created with a starting design. Here’s what comes next.`
            : `Here’s an overview of ${store.name}.`}
        </p>
      </div>

      {summaryError && <Alert type="error">Couldn’t load your numbers: {summaryError.message}</Alert>}
      {summary && <BusinessSummary summary={summary} onRestocked={loadSummary} onError={setSummaryError} />}

      <div className="dash__grid">
        <Card className="dash__store">
          <div className="dash__store-head">
            <div>
              <h2 className="dash__store-name">{store.name}</h2>
              <a className="dash__store-url" href={storePath(store.slug)} target="_blank" rel="noreferrer">
                <ExternalLink size={13} /> {storeUrl(store.slug)}
              </a>
            </div>
            <Badge variant={store.isPublished ? 'accent' : 'default'} dot={store.isPublished}>
              {store.isPublished ? 'Published' : 'Draft'}
            </Badge>
          </div>
          <div className="dash__publish">
            <div>
              <strong>{store.isPublished ? 'Your store is live' : 'Ready to go live?'}</strong>
              <span>
                {store.isPublished
                  ? 'Customers can visit your store without an account.'
                  : 'Until you publish, visitors see a “coming soon” page.'}
              </span>
            </div>
            <Switch checked={store.isPublished} onChange={togglePublish} disabled={publishing} label="Publish store" />
          </div>
          {publishError && <Alert type="error">{publishError}</Alert>}
          <StorePreview design={store.design} store={store} />
          <div className="dash__store-actions">
            <Button href={storePath(store.slug)} target="_blank" rel="noreferrer" icon={ExternalLink}>
              {store.isPublished ? 'View your store' : 'Preview your store'}
            </Button>
            <Button to="/dashboard/settings" variant="secondary" icon={SettingsIcon}>
              Edit business details
            </Button>
          </div>
        </Card>

        <div className="dash__side">
          <h3 className="dash__side-title">Next steps</h3>
          {NEXT_STEPS.map(({ icon: Icon, title, text, stage, to }) => {
            const inner = (
              <>
                <span className="dash__step-icon">
                  <Icon size={18} />
                </span>
                <div>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </div>
                <span className="dash__step-stage">{to ? <ArrowRight size={16} /> : stage}</span>
              </>
            );
            return to ? (
              <Link key={title} to={to} className="dash__step dash__step--link">
                {inner}
              </Link>
            ) : (
              <div key={title} className="dash__step">
                {inner}
              </div>
            );
          })}

          {health && (
            <Alert type={health.success ? 'success' : 'error'}>
              <span className="row" style={{ gap: 'var(--space-2)' }}>
                <Server size={14} /> API {health.success ? 'online' : 'offline'}
                {health.database && ` · Database ${health.database}`}
              </span>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}

function BusinessSummary({ summary, onRestocked, onError }) {
  const t = summary.totals;
  const alerts = t.lowStock + t.outOfStock;
  return (
    <section className="dash__biz" aria-label="Business summary">
      <div className="dash__stats">
        <Stat
          label="Total orders"
          value={t.orders}
          sub={`${summary.byStatus.pending.count} new · ${summary.byStatus.cancelled.count} cancelled`}
          to="/dashboard/orders"
        />
        <Stat label="Total sales" value={formatPrice(t.sales)} sub={t.openValue ? `+ ${formatPrice(t.openValue)} still to collect` : 'From delivered orders'} />
        <Stat label="Products" value={t.products} sub={`${t.visibleProducts} shown on your store`} to="/dashboard/products" />
        <Stat
          label="Low stock"
          value={alerts}
          sub={alerts ? `${t.outOfStock} sold out · ${t.lowStock} running low` : 'All stocked up'}
          to="/dashboard/products?stock=low"
          warn={alerts > 0}
        />
      </div>

      <div className="dash__panels">
        <div className="dash__panel dash__panel--chart">
          <SalesChart days={summary.salesByDay} />
        </div>

        <div className="dash__panel">
          <h2 className="dash__panel-title">
            <Trophy size={16} /> Bestselling products
          </h2>
          {summary.bestsellers.length ? (
            <ol className="dash__best">
              {summary.bestsellers.map((b, i) => (
                <li key={b.product}>
                  <span className="dash__rank">{i + 1}</span>
                  {b.image ? <img src={b.image} alt="" /> : <span className="dash__noimg" />}
                  <span className="dash__best-name">
                    {b.name}
                    {b.deleted && <small> (deleted)</small>}
                  </span>
                  <span className="dash__best-num">
                    {b.quantity} sold
                    <small>{formatPrice(b.revenue)}</small>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="dash__none">Your bestsellers appear here after your first orders.</p>
          )}
        </div>

        <div className="dash__panel">
          <h2 className="dash__panel-title">
            <Receipt size={16} /> Recent orders
            <Link to="/dashboard/orders" className="dash__more">
              All orders <ArrowRight size={14} />
            </Link>
          </h2>
          {summary.recentOrders.length ? (
            <ul className="dash__recent">
              {summary.recentOrders.map((o) => (
                <li key={o._id}>
                  <span>
                    <strong>{o.customer.name}</strong>
                    <small>
                      {o.orderNumber} · {when(o.createdAt)} · {o.items} item{o.items === 1 ? '' : 's'}
                    </small>
                  </span>
                  <span className="dash__recent-total">{formatPrice(o.total)}</span>
                  <span className={`os os--${o.status}`}>{STATUS[o.status]}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dash__none">No orders yet. Share your store link to get your first one.</p>
          )}
        </div>

        <div className="dash__panel">
          <h2 className="dash__panel-title">
            <TriangleAlert size={16} /> Low-stock alerts
            <span className="dash__hint">at {summary.lowStockThreshold} or fewer</span>
          </h2>
          {summary.lowStock.length ? (
            <ul className="dash__low">
              {summary.lowStock.map((p) => (
                <li key={p._id}>
                  {p.image ? <img src={p.image} alt="" /> : <span className="dash__noimg" />}
                  <span className="dash__low-name">
                    {p.name}
                    <small className={p.stock === 0 ? 'is-out' : 'is-low'}>{p.stock === 0 ? 'Sold out — customers can’t order it' : `${p.stock} left`}</small>
                  </span>
                  <RestockButton product={p} onDone={onRestocked} onError={onError} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="dash__none">Nothing is running low. Made-to-order products don’t need stock.</p>
          )}
        </div>
      </div>
    </section>
  );
}
