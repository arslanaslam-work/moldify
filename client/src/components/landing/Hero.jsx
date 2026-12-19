import { ArrowDown } from 'lucide-react';
import { Badge, Button, RotatingBadge } from '../ui';
import ScaledFrame from '../storefront/ScaledFrame';
import StorefrontMockup from '../storefront/StorefrontMockup';
import { SHOWCASE } from '../../data/showcase';

function ShowcaseCard({ item }) {
  return (
    <figure className="hero-card">
      <ScaledFrame baseWidth={420} fill className="hero-card__frame">
        <StorefrontMockup design={item.design} store={item.store} compact />
      </ScaledFrame>
      <figcaption className="hero-card__caption">
        <span className="hero-card__dot" style={{ background: item.design.colors.primary }} />
        {item.label} · {item.styleName}
      </figcaption>
    </figure>
  );
}

export default function Hero() {
  const swatches = SHOWCASE.slice(0, 4).map((s) => s.design.colors.primary);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__top">
        <div className="container hero__intro">
          <Badge variant="accent" dot className="hero__anim" style={{ '--i': 0 }}>
            AI Design Assistant built in
          </Badge>
          <h1 id="hero-title" className="hero__title hero__anim" style={{ '--i': 1 }}>
            Websites as unique as <em>your business</em>
          </h1>
          <p className="hero__subtitle hero__anim" style={{ '--i': 2 }}>
            Moldify helps restaurants, boutiques, bakeries and home-based makers launch a beautiful
            online store — designed with AI, shaped by you, with zero code.
          </p>
          <div className="hero__actions hero__anim" style={{ '--i': 3 }}>
            <Button to="/register" size="lg" arrow>
              Create your store
            </Button>
            <Button href="#examples" size="lg" variant="secondary">
              See example stores
            </Button>
          </div>
        </div>
      </div>

      {/* Moving band of real storefront previews, each in a different style */}
      <div className="hero__band" aria-label="Example storefronts made with Moldify">
        <div className="hero__track">
          {[...SHOWCASE, ...SHOWCASE].map((item, i) => (
            <ShowcaseCard key={`${item.id}-${i}`} item={item} />
          ))}
        </div>
      </div>

      <div className="hero__bottom">
        <div className="container hero__meta">
          <div className="hero__proof">
            <div className="swatch-row">
              {swatches.map((c) => (
                <span key={c} className="swatch" style={{ background: c, width: 34, height: 34 }} />
              ))}
            </div>
            <div>
              <strong>7 business categories</strong>
              <span>Every store gets its own look</span>
            </div>
          </div>

          <a href="#how" className="hero__explore">
            Explore more
            <span className="hero__explore-circle">
              <ArrowDown size={16} />
            </span>
          </a>

          <RotatingBadge className="hero__rotating" size={104} text="Designed by AI • Molded by you • " />
        </div>
      </div>
    </section>
  );
}
