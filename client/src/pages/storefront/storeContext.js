import { createContext, useContext } from 'react';

// Shared by every page of one public store: { store, products, data, isOwner, compact, reload }
export const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);
