import type { ReactNode } from "react";

export type Rows<T> = {
    values?: readonly T[];
    render: (item: T, index: number) => ReactNode;
};

export function compareValues<T>(a: T, b: T) {
    return a < b ? -1 : a > b ? 1 : 0;
}
