import { useCallback, useEffect, useRef, useState } from "react";

type State<T> =
  | { status: "loading"; data?: T }
  | { status: "error"; error: string; data?: T }
  | { status: "ready"; data: T };

/** Loads data once, ignores stale responses, and exposes reload() for retry and pull-to-refresh. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<State<T>>({ status: "loading" });
  const [refreshing, setRefreshing] = useState(false);
  const run = useRef(0);

  const fetchData = useCallback(async (isRefresh: boolean) => {
    const id = ++run.current;
    if (isRefresh) setRefreshing(true);
    else setState((s) => ({ status: "loading", data: s.data }));
    try {
      const data = await load();
      if (id === run.current) setState({ status: "ready", data });
    } catch (e) {
      if (id === run.current)
        setState((s) => ({
          status: "error",
          error: e instanceof Error ? e.message : "Something went wrong.",
          data: s.data,
        }));
    } finally {
      if (id === run.current) setRefreshing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    const ref = run;
    fetchData(false);
    return () => {
      ref.current++; // drop any response that arrives after unmount
    };
  }, [fetchData]);

  return {
    state,
    setState,
    refreshing,
    reload: () => fetchData(false),
    refresh: () => fetchData(true),
  };
}
