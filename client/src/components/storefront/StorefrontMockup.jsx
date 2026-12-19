// Preview of a storefront (landing page, onboarding, AI variations, editor,
// dashboard). Uses the same renderer as the live store, with the store's real
// name/logo/copy/photos when available and sample products for its category.
//
// fullPage=false: hero + products only (small thumbnails)
// fullPage=true : every section, in the design's own order
import { useMemo } from 'react';
import Storefront from './Storefront';
import { buildStoreData } from './storeData';

export { useStorefrontStyle, storefrontClasses } from './Storefront';

export default function StorefrontMockup({ design, store = {}, compact = false, fullPage = false, className = '' }) {
  const data = useMemo(() => buildStoreData({ store, live: false }), [store]);
  return <Storefront design={design} data={data} compact={compact} fullPage={fullPage} className={className} />;
}
