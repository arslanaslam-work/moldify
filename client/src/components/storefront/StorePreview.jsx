// Convenience wrapper: a scaled storefront inside a browser frame.
// fullPage shows every section (scrollable when maxHeight is set).
import ScaledFrame from './ScaledFrame';
import BrowserFrame from './BrowserFrame';
import StorefrontMockup from './StorefrontMockup';

export default function StorePreview({ design, store = {}, url, baseWidth = 1200, fullPage = false, maxHeight, className = '' }) {
  const address = url || `moldify.app/store/${store.slug || 'your-store'}`;
  return (
    <BrowserFrame url={address} className={className}>
      <ScaledFrame baseWidth={baseWidth} maxHeight={maxHeight}>
        <StorefrontMockup design={design} store={store} compact={baseWidth < 700} fullPage={fullPage} />
      </ScaledFrame>
    </BrowserFrame>
  );
}
