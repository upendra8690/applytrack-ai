import { useCallback, useEffect, useState } from 'react';
import { onDataChanged } from '../utils/dataEvents.js';

// Runs "loader" when the screen opens and again whenever one of "deps" changes.
// An answer that arrives after a newer request has started is ignored, so the screen never shows stale results.
export function useAsync(loader, deps = []) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ status: 'loading', data: undefined, error: null });

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => loader())
      .then((data) => {
        if (active) setState({ status: 'success', data, error: null });
      })
      .catch((error) => {
        if (active) setState({ status: 'error', data: undefined, error });
      });
    return () => {
      active = false;
    };
    // The caller chooses the dependencies, so the loader is not listed here on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  const reload = useCallback(() => {
    setState((current) => ({ ...current, status: 'loading' }));
    setVersion((value) => value + 1);
  }, []);

  // Reload quietly (keeping what is on screen) when records change elsewhere, such as through the copilot.
  useEffect(() => onDataChanged(() => setVersion((value) => value + 1)), []);

  return { data: state.data, error: state.error, loading: state.status === 'loading', reload };
}
