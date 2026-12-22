import type { ReactNode } from "react";
import { compareValues } from "./core.js";

export function If({
    predicate,
    children,
}: {
    predicate?: boolean;
    children?: ReactNode;
}) {
    return predicate ? <>{children}</> : null;
}

type Rows<T> = {
    values?: readonly T[];
    render: (item: T, index: number) => ReactNode;
};
type Predicate<T> = (item: T, index: number) => boolean;
export function Omit<T>({
    values = [],
    predicates = [],
    render,
}: Rows<T> & { predicates?: Predicate<T> | readonly Predicate<T>[] }) {
    const tests = typeof predicates === "function" ? [predicates] : predicates;
    return (
        <>
            {values.map((item, i) =>
                tests.every((test) => test(item, i)) ? render(item, i) : null,
            )}
        </>
    );
}

export function Sort<T, K extends keyof T>({
    values = [],
    by,
    compare,
    descending,
    render,
}: Rows<T> & {
    by: K;
    compare?: (by: K, a: T, b: T) => number;
    descending?: boolean;
}) {
    return (
        <>
            {[...values]
                .sort((a, b) =>
                    compare
                        ? compare(by, a, b)
                        : compareValues(a[by], b[by]) * (descending ? -1 : 1),
                )
                .map(render)}
        </>
    );
}
