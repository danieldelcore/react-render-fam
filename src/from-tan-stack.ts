import type { QueryState } from "./async.js";

/** Disabled TanStack queries can be pending without fetching. */
export function fromTanStack<T, E>(query: {
    data: T | undefined;
    error: E | null;
    isFetching: boolean;
    isPending: boolean;
    fetchStatus: "idle" | "fetching" | "paused";
}): QueryState<T, E> {
    return {
        data: query.data,
        error: query.error,
        isFetching: query.isFetching,
        isPending: query.isPending && query.fetchStatus !== "idle",
    };
}
