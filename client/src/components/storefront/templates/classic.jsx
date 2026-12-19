// "Classic": the original Moldify layout (five hero styles, three nav styles).
// Kept so stores created before page templates existed look exactly the same.
import { useSf, Art, Btn, StoreLogo, TONES, SfLink } from '../primitives';
import { NavLinks, NavCta, heroArt } from './shared';

function Nav() {
  const { d } = useSf();
  const nav = d.layout.nav;
  if (nav === 'centered') {
    return (
      <header className="sf-nav sf-nav--centered">
        <NavLinks className="sf-nav__links" />
        <div className="sf-nav__logo">
          <StoreLogo />
        </div>
        <div className="sf-nav__icons">
          <NavCta />
        </div>
      </header>
    );
  }
  return (
    <header className={`sf-nav sf-nav--${nav}`}>
      <div className="sf-nav__logo">
        <StoreLogo light={nav === 'bold'} />
      </div>
      <NavLinks className="sf-nav__links" />
      <div className="sf-nav__icons">
        <NavCta />
      </div>
    </header>
  );
}

function Buttons({ hero }) {
  return (
    <div className="sf-hero__actions">
      <Btn href={hero.cta.href} arrow>
        {hero.cta.label}
      </Btn>
      <Btn href={hero.secondary.href} variant="ghost">
        {hero.secondary.label}
      </Btn>
    </div>
  );
}

function Hero() {
  const { data, d, compact } = useSf();
  const { hero } = data;
  const a = (i) => heroArt(data, i);

  switch (d.layout.hero) {
    case 'split':
      return (
        <section className="sf-hero sf-hero--split">
          <div className="sf-hero__text">
            <span className="sf-eyebrow">{hero.eyebrow}</span>
            <h1 className="sf-h1">{hero.title}</h1>
            <p>{hero.subtitle}</p>
            <Buttons hero={hero} />
          </div>
          <div className="sf-hero__split-art">
            <Art {...a(0)} tone="secondary" iconSize={compact ? 90 : 140} />
            <Art {...a(1)} tone="surface" className="sf-hero__split-small" iconSize={48} />
          </div>
        </section>
      );
    case 'editorial':
      return (
        <section className="sf-hero sf-hero--editorial">
          <div className="sf-hero__ed-top">
            <span className="sf-eyebrow">{hero.eyebrow}</span>
            <span className="sf-eyebrow">{data.contact.city || data.categoryShort}</span>
          </div>
          <h1 className="sf-h1">{hero.title}</h1>
          <div className="sf-hero__ed-bottom">
            <p>{hero.subtitle}</p>
            <Art {...a(0)} tone="secondary" iconSize={70} />
            <Art {...a(1)} tone="surface" iconSize={70} />
            <Btn href={hero.cta.href} arrow>
              {hero.cta.label}
            </Btn>
          </div>
        </section>
      );
    case 'curved':
      return (
        <section className="sf-hero sf-hero--curved">
          <div className="sf-hero__text">
            <h1 className="sf-h1">{hero.title}</h1>
            <p>{hero.subtitle}</p>
          </div>
          <div className="sf-curve-band">
            {[0, 1, 2, 3].slice(0, compact ? 2 : 4).map((i) => (
              <Art key={i} {...a(i)} tone={TONES[i % 4]} iconSize={compact ? 56 : 80} />
            ))}
          </div>
          <SfLink href={hero.cta.href} className="sf-hero__explore">
            <span>{hero.cta.label}</span>
            <span className="sf-hero__explore-circle">↓</span>
          </SfLink>
        </section>
      );
    case 'fullBleed':
      return (
        <section className="sf-hero sf-hero--fullBleed">
          <Art {...a(0)} tone="primary" className="sf-hero__bg" iconSize={compact ? 180 : 320} />
          <div className="sf-hero__text">
            <span className="sf-eyebrow">{hero.eyebrow}</span>
            <h1 className="sf-h1">{hero.title}</h1>
            <p>{hero.subtitle}</p>
            <Buttons hero={hero} />
          </div>
        </section>
      );
    case 'centered':
    default:
      return (
        <section className="sf-hero sf-hero--centered">
          <div className="sf-hero__text">
            <span className="sf-eyebrow">{hero.eyebrow}</span>
            <h1 className="sf-h1">{hero.title}</h1>
            <p>{hero.subtitle}</p>
            <Buttons hero={hero} />
          </div>
          <div className="sf-hero__tiles">
            {[0, 1, 2].slice(0, compact ? 2 : 3).map((i) => (
              <Art key={i} {...a(i)} tone={['secondary', 'surface', 'accent'][i]} iconSize={56} />
            ))}
          </div>
        </section>
      );
  }
}

export default { Nav, Hero };
