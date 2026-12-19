// Small building blocks shared by every storefront template.
import { createContext, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, Mail, MapPin, AtSign, Globe, ArrowRight, Plus, Check } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../../utils/cart';
import { formatPrice } from '../../utils/design';
import { LogoMark } from '../ui/Logo';
import { telLink, whatsappLink, mailLink, instagramLink, facebookLink, mapsLink } from '../../utils/contactLinks';

// { data, d, compact, live, onHome, query, setQuery, category, setCategory }
export const SfContext = createContext(null);
export const useSf = () => useContext(SfContext);

export const TONES = ['surface', 'secondary', 'primary', 'accent'];

// A product photo, or a soft illustrated placeholder when there's no photo
export function Art({ icon: Icon, image, tone = 'primary', className = '', iconSize = 64, alt = '' }) {
  return (
    <div className={`sf-art sf-art--${tone} ${image ? 'sf-art--image' : ''} ${className}`}>
      {image ? <img src={image} alt={alt} loading="lazy" /> : Icon && <Icon size={iconSize} strokeWidth={1.1} aria-hidden="true" />}
    </div>
  );
}

// A real link on live stores, a plain span inside previews.
// "#section" links point back to the store's homepage when used on other store pages,
// and store links use the router (no page reload).
export function SfLink({ href = '#', className = '', children, external = false, ...rest }) {
  const { live, data, onHome } = useSf();
  if (!live) return <span className={className}>{children}</span>;
  const to = href.startsWith('#') && !onHome && data.base ? `${data.base}${href}` : href;
  if (!external && to.startsWith('/')) {
    return (
      <Link to={to} className={className} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} className={className} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} {...rest}>
      {children}
    </a>
  );
}

// Is this product available to order?
export const isSoldOut = (p) => !p.madeToOrder && p.stock === 0;

export function Btn({ href, variant = 'main', children, arrow = false, external = false, className = '' }) {
  return (
    <SfLink href={href} external={external} className={`sf-btn sf-btn--${variant} ${className}`}>
      {children} {arrow && <ArrowRight size={16} aria-hidden="true" />}
    </SfLink>
  );
}

export function Price({ p }) {
  const { data } = useSf();
  if (isSoldOut(p)) return <span className="sf-price sf-price--out">Sold out</span>;
  return (
    <span className="sf-price">
      {formatPrice(p.price, data.currency)}
      {p.compareAtPrice > p.price && <s className="sf-price__was">{formatPrice(p.compareAtPrice, data.currency)}</s>}
    </span>
  );
}

export function StoreLogo({ light = false }) {
  const { data } = useSf();
  return data.logo ? (
    <img className="sf-logo-img" src={data.logo} alt={data.name} />
  ) : (
    <span className={`sf-logo-text ${light ? 'sf-logo-text--light' : ''}`}>{data.name}</span>
  );
}

export function SectionHead({ eyebrow, title, action, center = false }) {
  return (
    <div className={`sf-sec-head ${center ? 'sf-sec-head--center' : ''}`}>
      <div>
        {eyebrow && <span className="sf-eyebrow">{eyebrow}</span>}
        <h2 className="sf-h2 sf-sec-title">{title}</h2>
      </div>
      {action}
    </div>
  );
}

// "Add to cart" (or "Choose options" when the product has sizes, colours…)
export function AddButton({ p, variant = 'order', className = '', iconOnly = false }) {
  const { data, live } = useSf();
  const cart = useCart(live ? data.storeId : null);
  const [added, setAdded] = useState(false);
  if (isSoldOut(p)) return null;
  const label = p.options?.length ? 'Choose options' : data.exp.add;
  const cls = `sf-btn sf-btn--${variant} ${className}`;
  if (!live) return <span className={cls}>{iconOnly ? <Plus size={16} aria-hidden="true" /> : label}</span>;
  if (p.options?.length) {
    return (
      <SfLink href={data.productHref(p)} className={cls} aria-label={iconOnly ? `${label}: ${p.name}` : undefined}>
        {iconOnly ? <Plus size={16} aria-hidden="true" /> : label}
      </SfLink>
    );
  }
  const add = () => {
    cart.add(p, 1, {});
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };
  return (
    <button type="button" className={cls} onClick={add} aria-label={iconOnly ? `${data.exp.add}: ${p.name}` : undefined}>
      {added ? <Check size={16} aria-hidden="true" /> : iconOnly && <Plus size={16} aria-hidden="true" />}
      {!iconOnly && (added ? 'Added' : label)}
    </button>
  );
}

// One product card. Templates restyle it with CSS; `showOrder` adds an add-to-cart button.
export function ProductCard({ p, i = 0, showDesc = false, showSpecs = false, showOrder = false }) {
  const { data, live } = useSf();
  const soldOut = isSoldOut(p);
  const Wrap = live ? Link : 'div';
  const wrapProps = live ? { to: data.productHref(p), className: 'sf-item__link' } : { className: 'sf-item__link' };
  return (
    <article className={`sf-item sf-card ${soldOut ? 'sf-item--soldout' : ''}`}>
      <Wrap {...wrapProps}>
      <div className="sf-item__media">
        <Art icon={p.icon} image={p.image} tone={TONES[(i + 1) % 4]} alt={p.name} />
        {soldOut && <span className="sf-badge sf-badge--out">Sold out</span>}
        {!soldOut && p.compareAtPrice > p.price && <span className="sf-badge">Offer</span>}
        {p.madeToOrder && <span className="sf-badge sf-badge--soft">Made to order</span>}
      </div>
      <div className="sf-item__info">
        <span className="sf-item__cat">{p.category}</span>
        <span className="sf-item__name">{p.name}</span>
        {showDesc && p.desc && <span className="sf-item__desc">{p.desc}</span>}
        {showSpecs && p.specs?.length > 0 && (
          <ul className="sf-item__specs">
            {p.specs.slice(0, 2).map((s) => (
              <li key={s.label}>
                {s.label}: <strong>{s.value}</strong>
              </li>
            ))}
          </ul>
        )}
        <Price p={p} />
      </div>
      </Wrap>
      {showOrder && <AddButton p={p} className="sf-item__order" />}
    </article>
  );
}

export function ContactList() {
  const { data, live } = useSf();
  const c = data.contact || {};
  const ig = instagramLink(data.social?.instagram);
  const fb = facebookLink(data.social?.facebook);
  const chat = c.whatsapp || c.phone;
  const items = [
    c.phone && { icon: Phone, label: 'Call us', value: c.phone, href: telLink(c.phone) },
    chat && { icon: MessageCircle, label: 'WhatsApp', value: chat, href: whatsappLink(chat, `Hi ${data.name}! I found your store on Moldify.`) },
    c.email && { icon: Mail, label: 'Email', value: c.email, href: mailLink(c.email) },
    (c.city || c.address) && { icon: MapPin, label: 'Visit', value: [c.address, c.city].filter(Boolean).join(', '), href: mapsLink(c.address, c.city) },
    ig && { icon: AtSign, label: 'Instagram', value: ig.label, href: ig.href },
    fb && { icon: Globe, label: 'Facebook', value: fb.label, href: fb.href },
  ].filter((item) => item && item.href);

  return (
    <div className="sf-contact__grid">
      {items.map(({ icon: Icon, label, value, href }) => {
        const inner = (
          <>
            <span className="sf-contact__icon">
              <Icon size={18} />
            </span>
            <span className="sf-contact__label">{label}</span>
            <span className="sf-contact__value">{value}</span>
          </>
        );
        return live ? (
          <a key={label} className="sf-contact__item sf-card" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
            {inner}
          </a>
        ) : (
          <span key={label} className="sf-contact__item sf-card">
            {inner}
          </span>
        );
      })}
    </div>
  );
}

export function PoweredBy() {
  const { live } = useSf();
  const inner = (
    <>
      <LogoMark size={16} /> Made with Moldify
    </>
  );
  return live ? (
    <Link to="/" className="sf-powered">
      {inner}
    </Link>
  ) : (
    <span className="sf-powered">{inner}</span>
  );
}
