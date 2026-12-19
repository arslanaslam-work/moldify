// Wraps one store page (product, cart, checkout…) in the store's own
// navigation, colours, fonts and footer — so every page looks like that business.
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Storefront from '../../components/storefront/Storefront';
import { useStore } from './storeContext';

export default function StorePage({ title, children, className = '' }) {
  const { store, data, compact } = useStore();
  useEffect(() => {
    if (title) document.title = `${title} · ${store.name}`;
  }, [title, store.name]);
  return <Storefront design={store.design} data={data} live compact={compact} page={<div className={`sfp ${className}`}>{children}</div>} />;
}

export function Crumbs({ items }) {
  const { data } = useStore();
  return (
    <nav className="sfp-crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((item, i) => (
          <li key={item.label}>
            {item.to ? <Link to={item.to.startsWith('#') ? `${data.base}${item.to}` : item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
            {i < items.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
