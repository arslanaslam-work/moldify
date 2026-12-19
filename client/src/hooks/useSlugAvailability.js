// Live "is this store link free?" check, used by onboarding and settings.
// status.state: idle | checking | available | current | taken | invalid | error
import { useEffect, useState } from 'react';
import useDebounce from './useDebounce';
import { storeApi } from '../api/store.api';

export default function useSlugAvailability(slug, currentSlug = '') {
  const debounced = useDebounce(slug, 450);
  const [status, setStatus] = useState({ state: 'idle', reason: '' });

  useEffect(() => {
    if (!debounced) {
      setStatus({ state: 'idle', reason: '' });
      return undefined;
    }
    if (currentSlug && debounced === currentSlug) {
      setStatus({ state: 'current', reason: '' });
      return undefined;
    }
    let cancelled = false;
    setStatus({ state: 'checking', reason: '' });
    storeApi
      .checkSlug(debounced)
      .then((r) => {
        if (cancelled) return;
        if (r.available) setStatus({ state: 'available', reason: '' });
        else setStatus({ state: r.reason?.includes('taken') ? 'taken' : 'invalid', reason: r.reason });
      })
      .catch(() => !cancelled && setStatus({ state: 'error', reason: 'Could not check this link right now' }));
    return () => {
      cancelled = true;
    };
  }, [debounced, currentSlug]);

  // While the user is still typing, report "checking"
  if (slug && slug !== debounced) return { state: 'checking', reason: '' };
  return status;
}

// Keeps typed input inside the allowed characters
export const cleanSlugInput = (value) =>
  value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-{2,}/g, '-').replace(/^-/, '').slice(0, 40);
