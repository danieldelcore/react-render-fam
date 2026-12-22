import type { Rows } from "./compare.js";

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
