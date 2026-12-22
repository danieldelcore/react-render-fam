import type { ReactNode } from "react";

export type QueryState<T, E> = {
    data?: T;
    error?: E | null;
    isLoading?: boolean;
    isFetching?: boolean;
    isValidating?: boolean;
    isPending?: boolean;
};

export function AsyncState<T, E = Error>({
    state,
    loading = null,
    error,
    empty,
    isEmpty,
    idle = null,
    children,
}: {
    state: QueryState<T, E>;
    loading?: ReactNode;
    error: (error: NonNullable<E>) => ReactNode;
    empty?: ReactNode;
    isEmpty?: (data: T) => boolean;
    idle?: ReactNode;
    children: (
        data: T,
        meta: { refreshing: boolean; error: E | null },
    ) => ReactNode;
}) {
    const { data, isLoading, isPending, isFetching, isValidating } = state;
    if (data === undefined) {
        if (state.error != null) return <>{error(state.error)}</>;
        return (
            <>
                {isLoading || isPending || isFetching || isValidating
                    ? loading
                    : idle}
            </>
        );
    }
    const blank = isEmpty ? isEmpty(data) : Array.isArray(data) && !data.length;
    return (
        <>
            {blank && empty !== undefined
                ? empty
                : children(data, {
                      refreshing: Boolean(isFetching || isValidating),
                      error: state.error ?? null,
                  })}
        </>
    );
}
