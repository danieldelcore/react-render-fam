import type { ReactNode } from "react";

export type Branch = { children: ReactNode | (() => ReactNode) };
export function evaluate({ children }: Branch) {
    return typeof children === "function" ? children() : children;
}
