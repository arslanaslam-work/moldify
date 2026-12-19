// Showcase: image-led. A floating nav over a full-screen hero and the
// featured section as alternating photo / text stories.
import { useSf, Art, Btn, StoreLogo, Price, SectionHead, TONES, isSoldOut } from '../primitives';
import { NavLinks, NavCta, heroArt } from './shared';

function Nav() {
  return (
    <header className="sh-nav">
      <StoreLogo light />
      <NavLinks className="sh-nav__links" />
      <NavCta className="sf-btn sf-btn--glass sf-btn--sm" />
    </header>
  );
}

function Hero() {
  const { data } = useSf();
  const { hero } = data;
  return (
    <section className="sh-hero">
      <Art {...heroArt(data, 0)} tone="primary" className="sh-hero__bg" iconSize={260} alt="" />
      <div className="sh-hero__content">
        <span className="sf-eyebrow">{hero.eyebrow}</span>
        <h1 className="sf-h1">{hero.title}</h1>
        <p>{hero.subtitle}</p>
        <Btn href={hero.cta.href} arrow>
          {hero.cta.label}
        </Btn>
      </div>
    </section>
  );
}

// Alternating full-width photo stories for the featured products
function Featured() {
  const { data } = useSf();
  if (!data.featured.length) return null;
  return (
    <section className="sf-sec sh-stories">
      <SectionHead eyebrow="Featured" title="In the spotlight" />
      {data.featured.slice(0, 2).map((p, i) => (
        <article key={p.id} className={`sh-story ${i % 2 ? 'sh-story--flip' : ''}`}>
          <Art icon={p.icon} image={p.image} tone={TONES[(i + 1) % 4]} className="sh-story__img" iconSize={120} alt={p.name} />
          <div className="sh-story__text">
            <span className="sf-eyebrow">{p.category}</span>
            <h3 className="sf-h2">{p.name}</h3>
            {p.desc && <p>{p.desc}</p>}
            <Price p={p} />
            {!isSoldOut(p) && (
              <Btn href={data.productHref(p)} variant="ghost" arrow>
                View & order
              </Btn>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}

export default { Nav, Hero, sections: { featured: Featured }, overlayNav: true };
