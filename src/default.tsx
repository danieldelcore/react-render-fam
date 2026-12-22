import { evaluate, type Branch } from "./branch.js";

export function Default(props: Branch) {
    return <>{evaluate(props)}</>;
}
