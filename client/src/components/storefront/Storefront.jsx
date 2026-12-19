// The one storefront renderer. Given a design config and store data
// (from storeData.js) it renders the chosen page structure (template),
// then the design's sections in order. Used for the live public store AND
// every preview, so they always match.
import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_DESIGN, designToCssVars, mergeDesign, orderedSections } from '../../utils/design';
import { loadFonts } from '../../utils/fonts';
import { SfContext } from './primitives';
import { SHARED_SECTIONS, Footer } from './sections';
import { getTemplate } from './templates';
import { CompactNav } from './templates/shared';

// Loads the design's fonts and returns the CSS variables for it
export function useStorefrontStyle(design) {
  const d = useMemo(() => mergeDesign(DEFAULT_DESIGN, design), [design]);
  const vars = useMemo(() => designToCssVars(d), [d]);
  useEffect(() => {
    loadFonts([d.typography.headingFont, d.typography.bodyFont]);
  }, [d.typography.headingFont, d.typography.bodyFont]);
  return { d, vars };
}

export const storefrontClasses = (d, compact, extra = '') =>
  [
    'sf',
    `tpl-${d.layout.template || 'classic'}`,
    `sf--card-${d.layout.card}`,
    `sf--btn-${d.buttons.style}`,
    `sf--display-${d.layout.productDisplay}`,
    `sf--bg-${d.style?.background || 'plain'}`,
    `sf--img-${d.style?.imageStyle || 'rounded'}`,
    `sf--deco-${d.style?.decoration || 'none'}`,
    `sf--borders-${d.style?.borders || 'none'}`,
    compact && 'sf--compact',
    extra,
  ]
    .filter(Boolean)
    .join(' ');

/**
 * @param design    design config
 * @param data      buildStoreData(...) result
 * @param live      true on the public store (links work, search/filter active)
 * @param compact   phone layout
 * @param fullPage  false = hero + products only (small thumbnails)
 * @param page      another store page (product, cart, checkout…) shown with
 *                  this store's own navigation, styles and footer instead of the homepage
 */
export default function Storefront({ design, data, live = false, compact = false, fullPage = true, page = null, className = '' }) {
  const { d, vars } = useStorefrontStyle(design);
  const tpl = getTemplate(d.layout.template);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const onHome = !page;
  const ctx = useMemo(
    () => ({ data, d, live, compact, onHome, query, setQuery, category, setCategory, sort, setSort, inStockOnly, setInStockOnly }),
    [data, d, live, compact, onHome, query, category, sort, inStockOnly]
  );

  const sections = fullPage ? orderedSections(d) : ['hero', 'products'];
  const productLimit = live ? undefined : fullPage ? 8 : 4;
  const announcement = data.announcement || tpl.defaultAnnouncement;
  const Nav = compact ? CompactNav : tpl.Nav;
  const Hero = tpl.Hero;
  const body = sections.slice(1).map((id) => {
    const Section = tpl.sections?.[id] || SHARED_SECTIONS[id];
    if (!Section) return null;
    return <Section key={id} {...(id === 'products' ? { limit: productLimit, cardOptions: tpl.cardOptions } : {})} />;
  });

  return (
    <SfContext.Provider value={ctx}>
      <div
        id={live ? 'top' : undefined}
        className={storefrontClasses(d, compact, `${live ? 'sf--live' : ''} ${className}`)}
        style={vars}
        aria-hidden={live ? undefined : 'true'}
      >
        {announcement && <div className="sf-announce">{announcement}</div>}
        <div className={`sf-top ${page ? 'sf-top--page' : ''}`}>
          <Nav />
          {!page && <Hero />}
        </div>
        {page ? <main className="sf-page">{page}</main> : live ? <main>{body}</main> : body}
        {(fullPage || page) && <Footer />}
      </div>
    </SfContext.Provider>
  );
}
