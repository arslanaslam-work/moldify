// Artistic: a collage hero of tilted photos with tape, a sticker, a hand-drawn
// underline and wavy section dividers — creative and handmade.
import { useSf, Art, Btn, StoreLogo } from '../primitives';
import { NavLinks, NavCta, heroArt } from './shared';

function Nav() {
  return (
    <header className="ar-nav">
      <div className="ar-nav__logo">
        <StoreLogo />
      </div>
      <NavLinks className="ar-nav__links" />
      <NavCta />
    </header>
  );
}

function Hero() {
  const { data } = useSf();
  const { hero } = data;
  const words = hero.title.split(' ');
  const last = words.pop();
  return (
    <section className="ar-hero">
      <div className="ar-hero__text">
        <span className="ar-sticker">
          {data.categoryShort}
          {data.contact.city ? ` · ${data.contact.city}` : ''}
        </span>
        <h1 className="sf-h1">
          {words.join(' ')}{' '}
          <span className="ar-underline">
            {last}
            <svg viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 12 C 40 2, 70 18, 110 8 S 170 4, 198 10" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </span>
        </h1>
        <p>{hero.subtitle}</p>
        <Btn href={hero.cta.href} arrow>
          {hero.cta.label}
        </Btn>
      </div>
      <div className="ar-collage" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`ar-collage__photo ar-collage__photo--${i}`}>
            <Art {...heroArt(data, i)} tone={['secondary', 'accent', 'surface'][i]} iconSize={i ? 60 : 90} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default { Nav, Hero };
