// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, fireEvent } from "@testing-library/react";
import { renderToStaticMarkup as html } from "react-dom/server";
import {
    Show,
    Match,
    For,
    Case,
    Default,
    Switch,
    If,
    Omit,
    Sort,
    AsyncState,
} from "../src/index.js";
import { StateInspector } from "../src/devtools.js";
import { stateManifest, stateCoverage } from "../src/tooling.js";
import { Directory, stories } from "../demo/directory.js";

afterEach(cleanup);
const rows = Object.freeze([
    { id: 2, name: "Z" },
    { id: 1, name: "A" },
    { id: 3, name: "B" },
]);
test("Show preserves zero and skips absent children", () => {
    const unused = vi.fn();
    for (const value of [null, false, undefined])
        expect(
            html(
                <Show when={value} fallback="none">
                    {unused}
                </Show>,
            ),
        ).toBe("none");
    expect(unused).not.toHaveBeenCalled();
    expect(html(<Show when={0}>{(n) => n}</Show>)).toBe("0");
});
test("Match evaluates only the selected case", () => {
    const state: { kind: "ok"; text: string } | { kind: "fail" } = JSON.parse(
        '{"kind":"ok","text":"yes"}',
    );
    const fail = vi.fn();
    expect(
        html(
            <Match
                by="kind"
                value={state}
                cases={{ ok: (s) => s.text, fail }}
            />,
        ),
    ).toBe("yes");
    expect(fail).not.toHaveBeenCalled();
});
test("first true branch wins over default and later cases", () => {
    const unused = vi.fn();
    expect(
        html(
            <Switch>
                <Default>{unused}</Default>
                <Case when>yes</Case>
                <Case when>{unused}</Case>
            </Switch>,
        ),
    ).toBe("yes");
    expect(unused).not.toHaveBeenCalled();
    expect(
        html(
            <Switch>
                <Case when={false}>no</Case>
                <Default>none</Default>
            </Switch>,
        ),
    ).toBe("none");
});
test("filter before sorting, derive positions and preserve input", () => {
    expect(
        html(
            <For
                each={rows}
                filter={(r) => r.id !== 2}
                keyBy="id"
                sortBy="name"
                descending
                separator="|"
            >
                {(r, p) =>
                    [
                        p.first ? "first" : "",
                        p.index,
                        r.name,
                        p.last ? "last" : "",
                    ].join("")
                }
            </For>,
        ),
    ).toBe("first0B|1Alast");
    expect(
        html(
            <For
                each={rows}
                keyBy={(r) => r.id}
                filter={() => false}
                empty="empty"
            >
                {(r) => r.name}
            </For>,
        ),
    ).toBe("empty");
    expect(rows[0].id).toBe(2);
});
test("list keys keep input state attached to the item across reordering", () => {
    const list = (descending: boolean) => (
        <For each={rows} keyBy="id" sortBy="id" descending={descending}>
            {(r) => <input defaultValue={r.name} />}
        </For>
    );
    const ui = render(list(false));
    const input = ui.getAllByRole("textbox")[0];
    ui.rerender(list(true));
    expect(ui.getAllByRole("textbox")[2]).toBe(input);
});
test("v1 helpers preserve source indices and comparator precedence", () => {
    expect(html(<If>no</If>)).toBe("");
    expect(html(<If predicate>yes</If>)).toBe("yes");
    expect(
        html(
            <Omit
                values={rows}
                predicates={[(r) => r.id > 1, (r) => r.id < 3]}
                render={(r, i) => r.name + i}
            />,
        ),
    ).toBe("Z0");
    expect(
        html(
            <Omit
                values={rows}
                predicates={(r) => r.id === 3}
                render={(r) => r.name}
            />,
        ),
    ).toBe("B");
    expect(html(<Omit values={rows} render={(r) => r.name} />)).toBe("ZAB");
    expect(html(<Sort values={rows} by="name" render={(r) => r.name} />)).toBe(
        "ABZ",
    );
    expect(
        html(<Sort values={rows} by="id" descending render={(r) => r.name} />),
    ).toBe("BZA");
    expect(
        html(
            <Sort
                values={rows}
                by="id"
                descending
                compare={(key, a, b) => a[key] - b[key]}
                render={(r) => r.name}
            />,
        ),
    ).toBe("AZB");
});
test("queries preserve stale results and surface background errors", () => {
    const offline = new Error("offline");
    function view(
        state: import("../src/index.js").QueryState<string[], Error>,
    ) {
        return html(
            <AsyncState
                state={state}
                loading="loading"
                idle="idle"
                empty="empty"
                error={(e) => e.message}
            >
                {(items, { refreshing, error }) =>
                    items.join() + String(refreshing) + (error?.message ?? "")
                }
            </AsyncState>,
        );
    }
    expect(view({})).toBe("idle");
    expect(view({ isLoading: true })).toBe("loading");
    expect(view({ error: offline })).toBe("offline");
    expect(view({ data: [] })).toBe("empty");
    expect(view({ data: ["old"], isFetching: true, error: offline })).toBe(
        "oldtrueoffline",
    );
    expect(view({ data: ["old"], isValidating: true })).toBe("oldtrue");
});
test("fixtures, single previews and inspector agree", () => {
    expect(
        html(Directory.story("error", { message: "Offline" }).render()),
    ).toContain("Offline");
    expect(html(Directory.preview("loading"))).toBe(
        html(stories.loading.render()),
    );
    const ui = render(<StateInspector stories={stories} />);
    fireEvent.change(ui.getByRole("combobox"), { target: { value: "ready" } });
    expect(ui.getAllByRole("listitem")).toHaveLength(2);
    expect(stateCoverage(Directory, ["ready", "ready"]).missing).toEqual([
        "loading",
        "error",
        "empty",
    ]);
    expect(JSON.stringify(stateManifest({ Directory }))).not.toContain("Alex");
});
import { fromSWR, fromTanStack } from "../src/index.js";
test("adapters handle disabled queries and revalidation", () => {
    expect(
        fromTanStack({
            data: undefined,
            error: null,
            isFetching: false,
            isPending: true,
            fetchStatus: "idle",
        }).isPending,
    ).toBe(false);
    expect(
        fromSWR({
            data: ["cached"],
            error: undefined,
            isLoading: false,
            isValidating: true,
        }).isFetching,
    ).toBe(true);
});
