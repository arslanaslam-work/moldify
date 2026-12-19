// Pieces several templates use: nav links, call-to-action, search, mobile nav.
import { useState } from 'react';
import { Menu, X, Search, ShoppingBag } from 'lucide-react';
import { useCart } from '../../../utils/cart';
import { useSf, SfLink, StoreLogo } from '../primitives';

// Store navigation: products (named for the business), about, contact, custom orders
export function navLinks(data) {
  return [
    { label: data.exp?.shop || 'Shop', href: '#products' },
    data.description && { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
    data.live && data.acceptCustom && { label: 'Custom order', href: `${data.base}/custom-order` },
  ].filter(Boolean);
}

export function NavLinks({ className = '' }) {
  const { data } = useSf();
  return (
    <nav className={className} aria-label="Store">
      {navLinks(data).map((l) => (
        <SfLink key={l.label} href={l.href}>
          {l.label}
        </SfLink>
      ))}
    </nav>
  );
}

// The cart button (with how many items are in it)
export const cartLabel = (data) => (data.exp?.cart || 'Your cart').replace(/^Your /, '').replace(/^./, (c) => c.toUpperCase());

export function NavCta({ className = 'sf-btn sf-btn--main sf-btn--sm' }) {
  const { data, live } = useSf();
  const { count } = useCart(live ? data.storeId : null);
  const label = cartLabel(data);
  return (
    <SfLink href={`${data.base}/cart`} className={`${className} sf-cart-btn`} aria-label={live ? `${label}, ${count} ${count === 1 ? 'item' : 'items'}` : undefined}>
      <ShoppingBag size={15} aria-hidden="true" /> {label}
      {live && count > 0 && <span className="sf-cart-btn__count">{count}</span>}
    </SfLink>
  );
}

// Live product search (filters the product section)
export function SearchBox({ className = '' }) {
  const { live, query, setQuery, data } = useSf();
  return (
    <label className={`sf-search ${className}`}>
      <Search size={16} aria-hidden="true" />
      {live ? (
        <input
          type="search"
          placeholder={`Search ${data.name}`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value) document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          aria-label="Search products"
        />
      ) : (
        <span>Search {data.name}</span>
      )}
    </label>
  );
}

// Phone-sized navigation used by every template
export function CompactNav() {
  const { live } = useSf();
  const [open, setOpen] = useState(false);
  return (
    <header className="sf-nav sf-nav--compact">
      <div className="sf-nav__logo">
        <StoreLogo />
      </div>
      <div className="sf-nav__icons">
        <NavCta />
        {live ? (
          <button type="button" className="sf-nav__menu-btn" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        ) : (
          <Menu size={20} aria-hidden="true" />
        )}
      </div>
      {live && open && (
        <div className="sf-nav__mobile" onClick={() => setOpen(false)}>
          <SearchBox />
          <NavLinks className="sf-nav__mobile-links" />
        </div>
      )}
    </header>
  );
}

// Art for hero slot i: the owner's hero photo first, then gallery/product art
export function heroArt(data, i) {
  if (i === 0 && data.hero.image) return { image: data.hero.image };
  const g = data.gallery[i] || data.gallery[i % Math.max(1, data.gallery.length)] || {};
  if (g.image) return { image: g.image };
  return { icon: data.products[i % Math.max(1, data.products.length)]?.icon || g.icon };
}
