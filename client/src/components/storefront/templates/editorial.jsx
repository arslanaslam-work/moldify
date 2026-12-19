// Editorial: magazine masthead, giant headline overlapping a tall photo,
// numbered section headings (CSS counters) and a lookbook product grid.
import { useSf, Art, Btn, StoreLogo } from '../primitives';
import { NavLinks, heroArt } from './shared';

function Nav() {
  const { data } = useSf();
  return (
    <header className="ed-nav">
      <div className="ed-nav__top">
        <span>{data.categoryLabel}</span>
        <span>{data.contact.city || 'Online store'}</span>
      </div>
      <div className="ed-nav__mast">{data.logo ? <StoreLogo /> : <span className="ed-nav__word">{data.name}</span>}</div>
      <NavLinks className="ed-nav__links" />
    </header>
  );
}

function Hero() {
  const { data } = useSf();
  const { hero } = data;
  return (
    <section className="ed-hero">
      <Art {...heroArt(data, 0)} tone="secondary" className="ed-hero__media" iconSize={150} alt="" />
      <div className="ed-hero__text">
        <span className="ed-hero__no">No. 01 — {data.categoryShort}</span>
        <h1 className="sf-h1">{hero.title}</h1>
        <p>{hero.subtitle}</p>
        <Btn href={hero.cta.href} variant="link" arrow>
          {hero.cta.label}
        </Btn>
      </div>
      <Art {...heroArt(data, 1)} tone="surface" className="ed-hero__inset" iconSize={56} alt="" />
    </section>
  );
}

export default { Nav, Hero };
