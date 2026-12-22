import type { QueryState } from "./async.js";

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
