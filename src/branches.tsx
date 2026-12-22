import { Children, isValidElement, type ReactNode } from "react";
type Branch = { children: ReactNode | (() => ReactNode) };
function evaluate({ children }: Branch) {
    return typeof children === "function" ? children() : children;
}
export function Case(props: Branch & { when: boolean }) {
    return props.when ? <>{evaluate(props)}</> : null;
}
export function Default(props: Branch) {
    return <>{evaluate(props)}</>;
}
export function Switch({ children }: { children: ReactNode }) {
    let fallback: Branch | undefined;
    for (const child of Children.toArray(children)) {
        if (!isValidElement<Branch & { when?: boolean }>(child)) continue;
        if (child.type === Case && child.props.when)
            return <>{evaluate(child.props)}</>;
        if (child.type === Default) fallback = child.props;
    }
    return fallback ? <>{evaluate(fallback)}</> : null;
}
