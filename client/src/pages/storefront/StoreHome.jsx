// The store's homepage: hero + the design's sections, all from real data
import Storefront from '../../components/storefront/Storefront';
import { useStore } from './storeContext';

export default function StoreHome() {
  const { store, data, compact } = useStore();
  return <Storefront design={store.design} data={data} live compact={compact} />;
}
