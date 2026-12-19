// Development-only page (not included in production routes): renders a
// storefront template with sample content at full width, for visual checks.
// /__templates?t=editorial&c=clothing
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Storefront from '../../components/storefront/Storefront';
import { buildStoreData } from '../../components/storefront/storeData';
import { SHOWCASE } from '../../data/showcase';
import { mergeDesign, OPTIONS } from '../../utils/design';

const SECTIONS = {
  minimal: ['hero', 'products', 'categories', 'about', 'contact'],
  editorial: ['hero', 'featured', 'products', 'gallery', 'about', 'contact'],
  luxury: ['hero', 'featured', 'products', 'story', 'about', 'contact'],
  commercial: ['hero', 'categories', 'products', 'specs', 'highlights', 'promo', 'contact'],
  artistic: ['hero', 'gallery', 'products', 'story', 'about', 'contact'],
  menu: ['hero', 'featured', 'products', 'promo', 'about', 'contact'],
  showcase: ['hero', 'featured', 'gallery', 'products', 'about', 'contact'],
  bold: ['hero', 'marquee', 'products', 'promo', 'categories', 'about', 'contact'],
  classic: ['hero', 'highlights', 'products', 'about', 'contact'],
};
const DISPLAY = { editorial: 'masonry', menu: 'menu', showcase: 'carousel', artistic: 'masonry' };

export default function TemplateGallery() {
  const [params] = useSearchParams();
  const t = OPTIONS.template.includes(params.get('t')) ? params.get('t') : 'minimal';
  const c = params.get('c') || 'clothing';
  const base = SHOWCASE.find((s) => s.store.category === c) || SHOWCASE[0];
  const design = useMemo(
    () => mergeDesign(base.design, { layout: { ...base.design.layout, template: t, sections: SECTIONS[t], productDisplay: DISPLAY[t] || 'grid' } }),
    [base, t]
  );
  const data = useMemo(() => buildStoreData({ store: { ...base.store, category: c } }), [base, c]);
  return <Storefront design={design} data={data} fullPage />;
}
