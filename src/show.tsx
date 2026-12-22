import type { ReactNode } from "react";

export function Show<T>({
    when,
    children,
    fallback = null,
}: {
    when: T;
    children: ReactNode | ((value: NonNullable<T>) => ReactNode);
    fallback?: ReactNode;
}) {
    return (
        <>
            {when == null || when === false
                ? fallback
                : typeof children === "function"
                  ? children(when)
                  : children}
        </>
    );
}
