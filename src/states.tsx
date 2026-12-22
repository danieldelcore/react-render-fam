import { Match, type Cases } from "./match.js";
type State = { status: string };
export type Fixtures<S extends State> = {
    [K in S["status"]]: Extract<S, { status: K }>;
};
type Args<S extends State> = {
    [K in S["status"]]: keyof Omit<Fixtures<S>[K], "status"> extends never
        ? [status: K]
        : [status: K, payload: Omit<Fixtures<S>[K], "status">];
}[S["status"]];

export function defineStates<S extends State>() {
    return (cases: Cases<"status", S>) => {
        function View({ state }: { state: S }) {
            return <Match value={state} by="status" cases={cases} />;
        }
        function preview(...[status, payload]: Args<S>) {
            return <View state={{ ...payload, status } as S} />;
        }
        function story(...args: Args<S>) {
            return { name: args[0], render: () => preview(...args) };
        }
        function stories(fixtures: Fixtures<S>) {
            const entries = keys.map(
                (name) =>
                    [
                        name,
                        { name, render: () => <View state={fixtures[name]} /> },
                    ] as const,
            );
            return Object.fromEntries(entries) as Record<
                S["status"],
                (typeof entries)[number][1]
            >;
        }
        const keys = Object.freeze(Object.keys(cases) as S["status"][]);
        return Object.assign(View, { preview, story, stories, states: keys });
    };
}
