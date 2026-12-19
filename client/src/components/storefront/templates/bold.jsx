// Bold: huge type, colour blocks, a rotating sticker and chunky cards.
import { useSf, Art, Btn, StoreLogo } from '../primitives';
import { NavLinks, NavCta, heroArt } from './shared';

function Nav() {
  return (
    <header className="bd-nav">
      <StoreLogo />
      <NavLinks className="bd-nav__links" />
      <NavCta className="bd-nav__cta" />
    </header>
  );
}

function Hero() {
  const { data } = useSf();
  const { hero } = data;
  return (
    <section className="bd-hero">
      <div className="bd-hero__text">
        <h1 className="sf-h1">{hero.title}</h1>
        <div className="bd-hero__row">
          <p>{hero.subtitle}</p>
          <Btn href={hero.cta.href} arrow>
            {hero.cta.label}
          </Btn>
        </div>
      </div>
      <div className="bd-hero__art">
        <Art {...heroArt(data, 0)} tone="secondary" iconSize={140} alt="" />
        <span className="bd-sticker" aria-hidden="true">
          Cash on
          <br />
          delivery
        </span>
      </div>
    </section>
  );
}

export default { Nav, Hero, cardOptions: { showOrder: true } };
