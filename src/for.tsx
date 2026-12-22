import { Fragment, type ReactNode } from "react";
import { compareValues } from "./compare.js";

type Fields<T, V> = { [K in keyof T]-?: T[K] extends V ? K : never }[keyof T];
type Position = { index: number; first: boolean; last: boolean };
type ListProps<T> = {
    each: readonly T[];
    keyBy: Fields<T, string | number> | ((item: T) => string | number);
    filter?: (item: T, index: number) => boolean;
    sortBy?: Fields<T, string | number> | ((a: T, b: T) => number);
    descending?: boolean;
    empty?: ReactNode;
    separator?: ReactNode;
    children: (item: T, position: Position) => ReactNode;
};

export function For<T>({
    each,
    keyBy,
    filter,
    sortBy,
    descending,
    empty = null,
    separator,
    children,
}: ListProps<T>) {
    const items = filter ? each.filter(filter) : [...each];
    if (!items.length) return <>{empty}</>;
    if (sortBy !== undefined) {
        const compare =
            typeof sortBy === "function"
                ? sortBy
                : (a: T, b: T) => compareValues(a[sortBy], b[sortBy]);
        items.sort((a, b) => (descending ? compare(b, a) : compare(a, b)));
    }
    return (
        <>
            {items.map((item, index) => {
                const key =
                    typeof keyBy === "function"
                        ? keyBy(item)
                        : (item[keyBy] as string | number);
                const last = index === items.length - 1;
                return (
                    <Fragment key={key}>
                        {children(item, { index, first: index === 0, last })}
                        {!last && separator}
                    </Fragment>
                );
            })}
        </>
    );
}
