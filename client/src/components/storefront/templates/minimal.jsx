// Minimal: quiet, airy, a big statement headline and a wide image strip.
import { useSf, Art, Btn, StoreLogo } from '../primitives';
import { NavLinks, NavCta, heroArt } from './shared';

function Nav() {
  return (
    <header className="mn-nav">
      <StoreLogo />
      <div className="mn-nav__right">
        <NavLinks className="mn-nav__links" />
        <NavCta className="mn-nav__cta" />
      </div>
    </header>
  );
}

function Hero() {
  const { data } = useSf();
  const { hero } = data;
  return (
    <section className="mn-hero">
      <span className="sf-eyebrow">{hero.eyebrow}</span>
      <h1 className="sf-h1">{hero.title}</h1>
      <div className="mn-hero__row">
        <p>{hero.subtitle}</p>
        <Btn href={hero.cta.href} variant="link" arrow>
          {hero.cta.label}
        </Btn>
      </div>
      <Art {...heroArt(data, 0)} tone="surface" className="mn-hero__image" iconSize={120} alt="" />
    </section>
  );
}

export default { Nav, Hero };
