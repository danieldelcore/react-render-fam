import { compareValues, type Rows } from "./compare.js";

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
