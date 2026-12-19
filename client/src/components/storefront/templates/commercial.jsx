// Commercial: search bar, category navigation, a promo banner with side
// tiles, and dense product cards with specs and an order button.
import { useSf, Art, Btn, StoreLogo, Price } from '../primitives';
import { NavCta, SearchBox, heroArt } from './shared';

function Nav() {
  const { data, live, category, setCategory } = useSf();
  const cats = ['All', ...data.categories.map((c) => c.name)].slice(0, 7);
  const pick = (name) => {
    setCategory(name);
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };
  return (
    <header className="cm-nav">
      <div className="cm-nav__main">
        <StoreLogo />
        <SearchBox className="cm-nav__search" />
        <NavCta />
      </div>
      {cats.length > 2 && (
        <nav className="cm-nav__cats" aria-label="Categories">
          {cats.map((c) =>
            live ? (
              <button key={c} type="button" className={category === c ? 'on' : ''} onClick={() => pick(c)}>
                {c}
              </button>
            ) : (
              <span key={c} className={c === 'All' ? 'on' : ''}>
                {c}
              </span>
            )
          )}
        </nav>
      )}
    </header>
  );
}

function Hero() {
  const { data } = useSf();
  const { hero } = data;
  const side = data.featured.slice(1, 3);
  return (
    <section className="cm-hero">
      <div className="cm-hero__main">
        <div className="cm-hero__text">
          <span className="sf-eyebrow">{hero.eyebrow}</span>
          <h1 className="sf-h1">{hero.title}</h1>
          <p>{hero.subtitle}</p>
          <Btn href={hero.cta.href} arrow>
            {hero.cta.label}
          </Btn>
        </div>
        <Art {...heroArt(data, 0)} tone="secondary" className="cm-hero__art" iconSize={150} alt="" />
      </div>
      {side.length > 0 && (
        <div className="cm-hero__side">
          {side.map((p, i) => (
            <article key={p.id} className="cm-tile">
              <div>
                <span className="sf-eyebrow">{p.category}</span>
                <strong>{p.name}</strong>
                <Price p={p} />
              </div>
              <Art icon={p.icon} image={p.image} tone={i ? 'accent' : 'surface'} iconSize={54} alt={p.name} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default {
  Nav,
  Hero,
  cardOptions: { showSpecs: true, showOrder: true },
  defaultAnnouncement: 'Cash on delivery available',
};
