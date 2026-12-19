import { useState } from 'react';
import { SectionHeading } from '../ui';
import StorePreview from '../storefront/StorePreview';
import { SHOWCASE } from '../../data/showcase';
import { getCategory } from '../../data/categories';

export default function BusinessExamples() {
  const [active, setActive] = useState(0);
  const item = SHOWCASE[active];
  const { colors, typography, layout } = item.design;

  return (
    <section id="examples" className="l-section">
      <div className="container">
        <SectionHeading
          align="center"
          eyebrow="Example stores"
          title={
            <>
              One platform. <em>Endless identities.</em>
            </>
          }
          subtitle="A restaurant shouldn’t look like a crochet shop. Every Moldify store gets its own colours, type and layout."
        />

        <div className="examples__tabs reveal" role="tablist" aria-label="Business types">
          {SHOWCASE.map((s, i) => {
            const Icon = getCategory(s.store.category).icon;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                className={`examples__tab ${i === active ? 'examples__tab--active' : ''}`}
                onClick={() => setActive(i)}
              >
                <Icon size={16} /> {s.label}
              </button>
            );
          })}
        </div>

        <div className="examples__stage reveal">
          <div className="examples__preview" key={item.id}>
            <StorePreview design={item.design} store={item.store} />
          </div>

          <aside className="examples__info" key={`${item.id}-info`}>
            <span className="eyebrow">Example store</span>
            <h3 className="examples__name">{item.store.name}</h3>
            <p>{item.styleName} style for a {getCategory(item.store.category).short.toLowerCase()} business.</p>

            <dl className="examples__specs">
              <div>
                <dt>Palette</dt>
                <dd>
                  <span className="swatch-row">
                    {[colors.primary, colors.secondary, colors.accent, colors.background, colors.text].map((c, i) => (
                      <span key={i} className="swatch" style={{ background: c }} />
                    ))}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Headings</dt>
                <dd>{typography.headingFont}</dd>
              </div>
              <div>
                <dt>Body text</dt>
                <dd>{typography.bodyFont}</dd>
              </div>
              <div>
                <dt>Hero</dt>
                <dd className="examples__cap">{layout.hero === 'fullBleed' ? 'Full bleed' : layout.hero}</dd>
              </div>
              <div>
                <dt>Products</dt>
                <dd className="examples__cap">{layout.productDisplay}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
