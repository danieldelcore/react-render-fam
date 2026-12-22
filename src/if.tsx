import type { ReactNode } from "react";

export function If({
    predicate,
    children,
}: {
    predicate?: boolean;
    children?: ReactNode;
}) {
    return predicate ? <>{children}</> : null;
}
