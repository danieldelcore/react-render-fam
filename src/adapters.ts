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

/** Only read the SWR fields used for rendering. */
export function fromSWR<T, E>(query: {
    data: T | undefined;
    error: E | undefined;
    isLoading: boolean;
    isValidating: boolean;
}): QueryState<T, E> {
    return {
        data: query.data,
        error: query.error,
        isLoading: query.isLoading,
        isFetching: query.isValidating,
    };
}
