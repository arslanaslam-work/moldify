// Homepage sections shared by all templates. Each template styles them
// differently with CSS (and can replace any of them with its own version).
import { useMemo } from 'react';
import { ArrowRight, PackageOpen, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import {
  useSf, Art, Btn, Price, ProductCard, SectionHead, ContactList, PoweredBy, StoreLogo, TONES, SfLink, AddButton, isSoldOut,
} from './primitives';

export function Announcement() {
  const { data } = useSf();
  if (!data.announcement) return null;
  return <div className="sf-announce">{data.announcement}</div>;
}

export function Highlights() {
  const { data } = useSf();
  return (
    <section className="sf-sec sf-highlights">
      {data.highlights.map(({ icon: Icon, title, text }) => (
        <div key={title} className="sf-highlight sf-card">
          <span className="sf-highlight__icon">
            <Icon size={20} />
          </span>
          <strong>{title}</strong>
          <p>{text}</p>
        </div>
      ))}
    </section>
  );
}

export function Categories() {
  const { data, live, setCategory } = useSf();
  if (data.categories.length < 2) return null;
  const pick = (name) => {
    setCategory(name);
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };
  return (
    <section className="sf-sec sf-categories-sec">
      <SectionHead eyebrow="Browse" title="Shop by category" />
      <div className="sf-categories">
        {data.categories.slice(0, 6).map((c, i) => {
          const inner = (
            <>
              <Art icon={c.icon} image={c.image} tone={TONES[(i + 1) % 4]} iconSize={44} />
              <span className="sf-category__name">{c.name}</span>
              <span className="sf-category__count">
                {c.count} {c.count === 1 ? 'item' : 'items'}
              </span>
            </>
          );
          return live ? (
            <button key={c.name} type="button" className="sf-category" onClick={() => pick(c.name)}>
              {inner}
            </button>
          ) : (
            <div key={c.name} className="sf-category">
              {inner}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Featured() {
  const { data } = useSf();
  if (!data.featured.length) return null;
  const [main, ...rest] = data.featured;
  return (
    <section className="sf-sec sf-featured-sec">
      <SectionHead eyebrow="Featured" title="Our picks for you" />
      <div className="sf-featured">
        <article className="sf-featured__main sf-card">
          <Art icon={main.icon} image={main.image} tone="secondary" iconSize={110} alt={main.name} />
          <div className="sf-featured__text">
            <span className="sf-eyebrow">{main.category}</span>
            <h3 className="sf-h3">{main.name}</h3>
            {main.desc && <p>{main.desc}</p>}
            <Price p={main} />
            {!isSoldOut(main) && (
              <Btn href={data.productHref(main)} arrow>
                View & order
              </Btn>
            )}
          </div>
        </article>
        {rest.map((p, i) => (
          <article key={p.id} className="sf-featured__side sf-card">
            <Art icon={p.icon} image={p.image} tone={TONES[(i + 2) % 4]} iconSize={60} alt={p.name} />
            <div className="sf-featured__text">
              <h3 className="sf-h3">
                <SfLink href={data.productHref(p)} className="sf-stretch">
                  {p.name}
                </SfLink>
              </h3>
              {p.desc && <p>{p.desc}</p>}
              <Price p={p} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function FilterBar({ categories }) {
  const { live, category, setCategory } = useSf();
  if (categories.length < 2) return null;
  const all = ['All', ...categories.map((c) => c.name)];
  return (
    <div className="sf-filters" role={live ? 'tablist' : undefined} aria-label={live ? 'Filter by category' : undefined}>
      {all.map((name) =>
        live ? (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={category === name}
            className={`sf-filter ${category === name ? 'sf-filter--on' : ''}`}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ) : (
          <span key={name} className={`sf-filter ${name === 'All' ? 'sf-filter--on' : ''}`}>
            {name}
          </span>
        )
      )}
    </div>
  );
}

export function EmptyProducts() {
  return (
    <section className="sf-sec sf-products" id="products">
      <div className="sf-empty sf-card">
        <PackageOpen size={34} strokeWidth={1.3} />
        <h2 className="sf-h2">Products coming soon</h2>
        <p>We’re adding our products right now. Get in touch to order or ask a question.</p>
        <Btn href="#contact">Contact us</Btn>
      </div>
    </section>
  );
}

const SORTS = {
  featured: { label: 'Featured', fn: null },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  name: { label: 'Name A–Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

// Search, sort and "in stock only" (live stores)
function ShopTools() {
  const { data, query, setQuery, sort, setSort, inStockOnly, setInStockOnly } = useSf();
  if (data.products.length < 4) return null;
  const tracked = data.products.some((p) => !p.madeToOrder);
  return (
    <div className="sf-tools">
      <label className="sf-search sf-tools__search">
        <Search size={16} aria-hidden="true" />
        <input type="search" placeholder={`Search ${data.exp.shop.toLowerCase()}`} value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products" />
      </label>
      <label className="sf-tools__sort">
        <span>Sort</span>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
          {Object.entries(SORTS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </label>
      {tracked && (
        <label className="sf-tools__check">
          <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} /> In stock only
        </label>
      )}
    </div>
  );
}

/**
 * The product catalogue in the design's display style.
 * limit: max items (previews); live stores show everything, filterable.
 */
export function Products({ limit, cardOptions = {} }) {
  const { data, d, live, query, category, compact, sort, inStockOnly } = useSf();
  const display = d.layout.productDisplay;

  const list = useMemo(() => {
    let items = data.products;
    if (live && category !== 'All') items = items.filter((p) => p.category === category);
    if (live && query.trim()) {
      const q = query.trim().toLowerCase();
      items = items.filter((p) => `${p.name} ${p.category} ${p.desc}`.toLowerCase().includes(q));
    }
    if (live && inStockOnly) items = items.filter((p) => !isSoldOut(p));
    if (live && SORTS[sort]?.fn) items = [...items].sort(SORTS[sort].fn);
    return limit ? items.slice(0, limit) : items;
  }, [data.products, live, category, query, inStockOnly, sort, limit]);

  if (!data.products.length) return <EmptyProducts />;

  const head = (
    <SectionHead
      eyebrow={data.categoryShort}
      title={data.productsTitle}
      action={
        display === 'carousel' ? (
          <div className="sf-carousel__arrows" aria-hidden="true">
            <span>
              <ChevronLeft size={16} />
            </span>
            <span>
              <ChevronRight size={16} />
            </span>
          </div>
        ) : !live ? (
          <span className="sf-link">
            View all <ArrowRight size={14} />
          </span>
        ) : null
      }
    />
  );

  const noResults = live && list.length === 0 && (
    <p className="sf-noresults">
      <Search size={16} /> Nothing matches{query ? ` “${query}”` : ''}{inStockOnly ? ' in stock' : ''}. Try another search or category.
    </p>
  );

  if (display === 'menu') {
    const groups = data.categories
      .map((c) => ({ ...c, items: list.filter((p) => p.category === c.name) }))
      .filter((g) => g.items.length);
    return (
      <section className="sf-sec sf-products" id="products">
        {head}
        <FilterBar categories={data.categories} />
        {live && <ShopTools />}
        {noResults}
        <div className="sf-menu">
          {groups.map((g) => (
            <div key={g.name} className="sf-menu__group">
              <h3 className="sf-menu__cat">{g.name}</h3>
              {g.items.map((p) => (
                <div key={p.id} className={`sf-menu__row ${isSoldOut(p) ? 'sf-item--soldout' : ''}`}>
                  <div className="sf-menu__info">
                    <strong>
                      <SfLink href={data.productHref(p)}>{p.name}</SfLink>
                    </strong>
                    {p.desc && <span>{p.desc}</span>}
                  </div>
                  <span className="sf-list__dots" />
                  <Price p={p} />
                  {live && <AddButton p={p} variant="ghost" iconOnly className="sf-menu__add" />}
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (display === 'list') {
    return (
      <section className="sf-sec sf-products" id="products">
        {head}
        <FilterBar categories={data.categories} />
        {live && <ShopTools />}
        {noResults}
        <div className="sf-list">
          {list.map((p, i) => (
            <div className={`sf-list__row sf-card ${isSoldOut(p) ? 'sf-item--soldout' : ''}`} key={p.id}>
              <Art icon={p.icon} image={p.image} tone={TONES[i % 4]} iconSize={28} alt={p.name} />
              <div className="sf-list__info">
                <strong>
                  <SfLink href={data.productHref(p)}>{p.name}</SfLink>
                </strong>
                {p.desc && <span>{p.desc}</span>}
              </div>
              <span className="sf-list__dots" />
              <Price p={p} />
              {live && <AddButton p={p} variant="ghost" iconOnly className="sf-menu__add" />}
            </div>
          ))}
        </div>
      </section>
    );
  }

  const cls = display === 'masonry' ? 'sf-masonry' : display === 'carousel' ? 'sf-carousel' : 'sf-grid';
  return (
    <section className="sf-sec sf-products" id="products">
      {head}
      <FilterBar categories={data.categories} />
      {live && <ShopTools />}
      {noResults}
      <div className={`${cls} ${live ? `${cls}--live` : ''} ${compact ? `${cls}--compact` : ''}`}>
        {list.map((p, i) => (
          <ProductCard key={p.id} p={p} i={i} {...cardOptions} />
        ))}
      </div>
    </section>
  );
}

export function Promo() {
  const { data } = useSf();
  const p = data.promo;
  return (
    <section className="sf-sec sf-promo-wrap">
      <div className="sf-promo">
        <div>
          <span className="sf-eyebrow">{p.eyebrow}</span>
          <h2 className="sf-h2">{p.title}</h2>
          {p.text && <p>{p.text}</p>}
        </div>
        <Btn href={p.href} external={p.external} variant="promo" arrow>
          {p.cta}
        </Btn>
      </div>
    </section>
  );
}

export function Gallery() {
  const { data } = useSf();
  if (!data.gallery.length) return null;
  return (
    <section className="sf-sec sf-gallery-wrap">
      <SectionHead eyebrow="Gallery" title="A closer look" />
      <div className="sf-gallery">
        {data.gallery.slice(0, 5).map((t, i) => (
          <Art key={i} icon={t.icon} image={t.image} tone={TONES[(i + 2) % 4]} iconSize={i === 0 ? 96 : 56} className={`sf-gallery__tile sf-gallery__tile--${i}`} />
        ))}
      </div>
    </section>
  );
}

export function Story() {
  const { data } = useSf();
  return (
    <section className="sf-sec sf-story-sec">
      <SectionHead eyebrow="Easy ordering" title="How ordering works" center />
      <ol className="sf-story">
        {data.story.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="sf-story__step sf-card">
            <span className="sf-story__num">{String(i + 1).padStart(2, '0')}</span>
            <span className="sf-story__icon">
              <Icon size={20} />
            </span>
            <strong>{title}</strong>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// Side-by-side comparison of up to 4 products
export function Specs() {
  const { data } = useSf();
  const { live } = useSf();
  const withSpecs = data.products.filter((p) => p.specs.length);
  // Live stores compare only products that really have details
  const items = (withSpecs.length >= 2 || live ? withSpecs : data.products).slice(0, 4);
  if (items.length < 2) return null;
  const labels = [...new Set(items.flatMap((p) => p.specs.map((s) => s.label)))].slice(0, 5);
  return (
    <section className="sf-sec sf-specs-sec">
      <SectionHead eyebrow="Compare" title="Find the right one" />
      <div className="sf-specs-scroll">
        <table className="sf-specs">
          <thead>
            <tr>
              <th scope="col">
                <span className="visually-hidden">Feature</span>
              </th>
              {items.map((p) => (
                <th key={p.id} scope="col">
                  <Art icon={p.icon} image={p.image} tone="surface" iconSize={34} alt="" />
                  <span>{p.name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Price</th>
              {items.map((p) => (
                <td key={p.id}>
                  <Price p={p} />
                </td>
              ))}
            </tr>
            {labels.map((label) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {items.map((p) => (
                  <td key={p.id}>{p.specs.find((s) => s.label === label)?.value || '—'}</td>
                ))}
              </tr>
            ))}
            {!labels.length && (
              <tr>
                <th scope="row">Category</th>
                {items.map((p) => (
                  <td key={p.id}>{p.category}</td>
                ))}
              </tr>
            )}
            <tr>
              <th scope="row">Availability</th>
              {items.map((p) => (
                <td key={p.id}>{isSoldOut(p) ? 'Sold out' : p.madeToOrder ? 'Made to order' : 'In stock'}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Marquee() {
  const { data } = useSf();
  const words = [...data.marquee, ...data.marquee];
  return (
    <section className="sf-sec sf-marquee" aria-hidden="true">
      <div className="sf-marquee__track">
        {[...words, ...words].map((w, i) => (
          <span key={i}>
            {w} <i>✦</i>
          </span>
        ))}
      </div>
    </section>
  );
}

export function About() {
  const { data } = useSf();
  if (!data.description) return null;
  const photo = data.gallery[1] || data.gallery[0] || (data.live ? {} : { icon: data.products[1]?.icon });
  return (
    <section className="sf-sec sf-about" id="about">
      <div className="sf-about__text">
        <span className="sf-eyebrow">Our story</span>
        <h2 className="sf-h2 sf-sec-title">About {data.name}</h2>
        <p>{data.description}</p>
      </div>
      {(photo.image || photo.icon) && <Art icon={photo.icon} image={photo.image} tone="secondary" className="sf-about__art" iconSize={110} />}
    </section>
  );
}

export function Contact() {
  return (
    <section className="sf-sec sf-contact" id="contact">
      <SectionHead eyebrow="Get in touch" title="We’d love to hear from you" />
      <ContactList />
    </section>
  );
}

export function Footer() {
  const { data } = useSf();
  return (
    <footer className="sf-footer">
      <StoreLogo />
      <span>
        © {new Date().getFullYear()} {data.name}
      </span>
      <PoweredBy />
    </footer>
  );
}

export const SHARED_SECTIONS = {
  highlights: Highlights,
  categories: Categories,
  featured: Featured,
  products: Products,
  promo: Promo,
  gallery: Gallery,
  story: Story,
  specs: Specs,
  marquee: Marquee,
  about: About,
  contact: Contact,
};
