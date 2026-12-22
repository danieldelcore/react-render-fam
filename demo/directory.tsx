import { defineStates, For, type Fixtures } from "../src/index.js";
type DirectoryState =
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "empty" }
    | { status: "ready"; people: { id: number; name: string; role: string }[] };

export const Directory = defineStates<DirectoryState>()({
    loading: () => <p role="status">Loading team…</p>,
    error: ({ message }) => <p role="alert">{message}</p>,
    empty: () => <p>No teammates yet.</p>,
    ready: ({ people }) => (
        <ul>
            <For each={people} keyBy="id" sortBy="name">
                {(person) => (
                    <li>
                        <b>{person.name}</b>
                        <span>{person.role}</span>
                    </li>
                )}
            </For>
        </ul>
    ),
});
export const fixtures = {
    loading: { status: "loading" },
    error: { status: "error", message: "Could not load the team." },
    empty: { status: "empty" },
    ready: {
        status: "ready",
        people: [
            { id: 2, name: "Sam Park", role: "Design" },
            { id: 1, name: "Alex Cruz", role: "Engineering" },
        ],
    },
} satisfies Fixtures<DirectoryState>;
export const stories = Directory.stories(fixtures);
