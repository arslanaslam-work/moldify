// Luxury: centred logo between split navigation, a tall cinematic hero,
// hairline details and slow, spacious sections.
import { useSf, Art, Btn, StoreLogo, SfLink } from '../primitives';
import { NavCta } from './shared';
import { heroArt } from './shared';

function Nav() {
  const { data } = useSf();
  return (
    <header className="lx-nav">
      <nav className="lx-nav__side" aria-label="Store">
        <SfLink href="#products">Collection</SfLink>
        <SfLink href="#about">Our story</SfLink>
      </nav>
      <div className="lx-nav__logo">
        <StoreLogo />
      </div>
      <nav className="lx-nav__side lx-nav__side--right" aria-label="Contact">
        <SfLink href="#contact">Contact</SfLink>
        <NavCta className="lx-nav__cart" />
      </nav>
    </header>
  );
}

function Hero() {
  const { data } = useSf();
  const { hero } = data;
  return (
    <section className="lx-hero">
      <Art {...heroArt(data, 0)} tone="primary" className="lx-hero__bg" iconSize={220} alt="" />
      <div className="lx-hero__content">
        <span className="sf-eyebrow">{hero.eyebrow}</span>
        <h1 className="sf-h1">{hero.title}</h1>
        <p>{hero.subtitle}</p>
        <Btn href={hero.cta.href} variant="outline">
          {hero.cta.label}
        </Btn>
      </div>
    </section>
  );
}

export default { Nav, Hero };
