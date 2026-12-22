import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Show, For, Match } from "../src/index.js";
import { StateInspector } from "../src/devtools.js";
import { stories } from "./directory.js";
import "./style.css";

const people = [
    { id: 1, name: "Sam" },
    { id: 2, name: "Alex" },
];
type Example = { kind: "Match" } | { kind: "Show" } | { kind: "For" };
function Playground() {
    const [example, choose] = useState<Example>({ kind: "Match" });
    const [flag, toggle] = useState(false);
    const [query, search] = useState("");
    return (
        <main>
            <header>
                react-render-fam <small>v2 beta</small>
            </header>
            <h1>One view, every state.</h1>
            <p>Change the inputs and watch the rendered output.</p>
            <nav>
                {(["Match", "Show", "For"] as const).map((kind) => (
                    <button
                        key={kind}
                        aria-pressed={example.kind === kind}
                        onClick={() => choose({ kind })}
                    >
                        {kind}
                    </button>
                ))}
            </nav>
            <article>
                <Match
                    value={example}
                    by="kind"
                    cases={{
                        Match: () => (
                            <>
                                <pre>{`<Match value={state} by="status"
  cases={{
    loading: () => <Spinner />,
    error: ({ message }) => <Alert message={message} />,
    empty: () => <Empty />,
    ready: ({ people }) => <Team people={people} />
  }}
/>`}</pre>
                                <StateInspector stories={stories} />
                            </>
                        ),
                        Show: () => (
                            <>
                                <pre>{`<Show when={signedIn} fallback="Guest">
  Welcome back
</Show>`}</pre>
                                <section>
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={flag}
                                            onChange={(e) =>
                                                toggle(e.target.checked)
                                            }
                                        />{" "}
                                        Signed in
                                    </label>
                                    <p>
                                        <Show when={flag} fallback="Guest">
                                            Welcome back
                                        </Show>
                                    </p>
                                </section>
                            </>
                        ),
                        For: () => (
                            <>
                                <pre>{`<For each={people} keyBy="id" sortBy="name"
  filter={matches} empty="No results">
  {person => <p>{person.name}</p>}
</For>`}</pre>
                                <section>
                                    <label>
                                        Filter names{" "}
                                        <input
                                            value={query}
                                            onChange={(e) =>
                                                search(e.target.value)
                                            }
                                        />
                                    </label>
                                    <div>
                                        <For
                                            each={people}
                                            keyBy="id"
                                            sortBy="name"
                                            filter={(p) =>
                                                p.name
                                                    .toLowerCase()
                                                    .includes(
                                                        query.toLowerCase(),
                                                    )
                                            }
                                            empty="No results"
                                        >
                                            {(p) => <p>{p.name}</p>}
                                        </For>
                                    </div>
                                </section>
                            </>
                        ),
                    }}
                />
            </article>
        </main>
    );
}
createRoot(document.getElementById("root")!).render(<Playground />);
