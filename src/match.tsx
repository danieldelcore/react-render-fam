import type { ReactNode } from "react";
export type Cases<K extends PropertyKey, S extends Record<K, string>> = {
    [V in S[K]]: (value: Extract<S, Record<K, V>>) => ReactNode;
};

export function Match<K extends PropertyKey, S extends Record<K, string>>({
    value,
    by,
    cases,
}: {
    value: S;
    by: K;
    cases: Cases<K, S>;
}) {
    // The discriminant selects the handler for this exact member at runtime.
    const key = value[by];
    if (!Object.hasOwn(cases, key)) throw new Error("Missing case: " + key);
    return <>{cases[key](value as Extract<S, Record<K, S[K]>>)}</>;
}
