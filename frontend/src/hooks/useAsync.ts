import { useEffect, useState } from 'react';

export interface AsyncState<T> {
  data?: T;
  loading: boolean;
  error?: string;
}

/** Runs `load` whenever `deps` change and ignores results from stale calls. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ loading: true });

  useEffect(() => {
    let cancelled = false;
    setState((prev) => ({ data: prev.data, loading: true }));
    load().then(
      (data) => !cancelled && setState({ data, loading: false }),
      (err: unknown) => !cancelled && setState({ loading: false, error: err instanceof Error ? err.message : 'Unknown error' }),
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
