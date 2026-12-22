import { evaluate, type Branch } from "./branch.js";

export function Case(props: Branch & { when: boolean }) {
    return props.when ? <>{evaluate(props)}</> : null;
}
