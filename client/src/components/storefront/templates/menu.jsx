// Menu-first: a restaurant website — full-bleed food hero with quick info,
// featured dishes, and the menu grouped by category.
import { Banknote, MapPin, Phone } from 'lucide-react';
import { useSf, Art, Btn, StoreLogo } from '../primitives';
import { NavLinks, NavCta, heroArt } from './shared';

function Nav() {
  return (
    <header className="mu-nav">
      <StoreLogo />
      <NavLinks className="mu-nav__links" />
      <NavCta />
    </header>
  );
}

function Hero() {
  const { data } = useSf();
  const { hero, contact } = data;
  const info = [
    { icon: Banknote, text: 'Cash on delivery' },
    contact.city && { icon: MapPin, text: contact.city },
    (contact.phone || contact.whatsapp) && { icon: Phone, text: contact.phone || contact.whatsapp },
  ].filter(Boolean);
  return (
    <section className="mu-hero">
      <div className="mu-hero__stage">
        <Art {...heroArt(data, 0)} tone="primary" className="mu-hero__bg" iconSize={260} alt="" />
        <div className="mu-hero__content">
          <span className="sf-eyebrow">{hero.eyebrow}</span>
          <h1 className="sf-h1">{hero.title}</h1>
          <p>{hero.subtitle}</p>
          <div className="sf-hero__actions">
            <Btn href="#products" arrow>
              {data.products.length ? 'See the menu' : hero.cta.label}
            </Btn>
            {data.chat && (
              <Btn href={data.chat} external variant="ghost">
                Order on WhatsApp
              </Btn>
            )}
          </div>
        </div>
      </div>
      <ul className="mu-hero__info">
        {info.map(({ icon: Icon, text }) => (
          <li key={text}>
            <Icon size={16} aria-hidden="true" /> {text}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default { Nav, Hero };
