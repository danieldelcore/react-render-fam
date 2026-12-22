# react-render-fam

React components for choosing what to show, rendering lists and testing each state of a screen.

Start with the question your UI needs to answer. If you're asking “can this person edit?”, a boolean is enough. If you're asking “what should the user see while their saved data refreshes?”, you need to distinguish the first load from a background update.

## Choose a helper

| What do you need to do? | Reach for |
| --- | --- |
| Show an edit button only when permission is granted | [If](#if) |
| Use a value once you know it's available, or show a fallback | [Show](#show) |
| Pick the first applicable rule when several can be true | [Switch, Case, Default](#switch-case-default) |
| Make TypeScript flag a missing branch when you add a new state | [Match, Cases](#match-and-cases) |
| Hide rows while keeping their original form field indices | [Omit](#omit) |
| Rank every row without changing the source array | [Sort](#sort) |
| Filter and order rows, number the visible results and handle an empty list | [For](#for) |
| Keep cached results visible when a refresh fails | [AsyncState, QueryState](#asyncstate-and-querystate) |
| Connect TanStack Query or SWR to that view | [fromTanStack, fromSWR](#fromtanstack-and-fromswr) |
| Reproduce a screen in tests and Storybook without making a request | [defineStates, Fixtures](#definestates-and-fixtures) |
| Switch between examples by hand | [StateInspector](#stateinspector) |
| Write Storybook exports from a list of states | [generateCSF](#generatecsf) |
| Check which states your tests missed | [stateCoverage](#statecoverage) |
| Share a list of views and states with other tools | [stateManifest](#statemanifest) |

## Try the v2 beta

The examples use React 18.2+ or 19 and ES modules. To try this source checkout with Node 24, run `npm ci` and `npm run dev`. To use it in a separate app, run `npm pack` here and install the resulting file in your app with `npm install /path/to/react-render-fam-2.0.0-beta.2.tgz`.

## Import just what you use

Use named imports from the package root when your bundler removes unused exports. If you're running native ESM or want to limit which modules a development server loads, import directly from a subpath.

```tsx
import { If } from 'react-render-fam/if';
import { Match, type Cases } from 'react-render-fam/match';
import { Switch, Case, Default } from 'react-render-fam/switch';
```

For example, `react-render-fam/if` loads only If and the React JSX runtime, even without tree-shaking. The subpaths expose the same named exports as their parent entry points, so you can mix both styles. Each path below follows `react-render-fam`.

| Subpath | Named exports |
| --- | --- |
| `/if`, `/show`, `/match` | `If`, `Show`, `Match` respectively. The match module also exports the `Cases` type. |
| `/switch` | `Switch`, `Case`, `Default`. You can also import the last two from `/case` and `/default`. |
| `/omit`, `/sort`, `/for` | `Omit`, `Sort`, `For` respectively |
| `/async-state` | `AsyncState` and the `QueryState` type |
| `/from-tan-stack`, `/from-swr` | `fromTanStack`, `fromSWR` respectively |
| `/define-states` | `defineStates` and the `Fixtures` type |
| `/state-inspector` | `StateInspector`, also available from `/devtools` |
| `/generate-csf`, `/state-coverage`, `/state-manifest` | `generateCSF`, `stateCoverage`, `stateManifest` respectively. All three are also available from `/tooling`. |

The examples use TypeScript with strict null checks. In JavaScript, leave out the types.

## Choosing what to show

### If

Use **If** for a yes-or-no decision with nothing to show when the answer is no. It's handy when several independent controls can appear together. An editor who can also publish sees both buttons.

```tsx
import { If } from 'react-render-fam';

function Toolbar({ canEdit, canPublish }: { canEdit: boolean; canPublish: boolean }) {
  return (
    <div>
      <If predicate={canEdit}><button>Edit</button></If>
      <If predicate={canPublish}><button>Publish</button></If>
    </div>
  );
}
```

`predicate` accepts a boolean. False or omitted renders nothing. For a single short condition, `{canEdit && <button>Edit</button>}` works too. Use **Show** when the condition also gives you a value you need inside the branch.

### Show

A balance of zero is useful information. A missing balance means something different. Using `balance ? … : …` would send both to the same fallback.

```tsx
import { Show } from 'react-render-fam';

function Balance({ cents }: { cents: number | null }) {
  return (
    <Show when={cents} fallback="Balance unavailable">
      {amount => <strong>${(amount / 100).toFixed(2)}</strong>}
    </Show>
  );
}
```

Here zero displays **$0.00**. Only `false`, `null` and `undefined` select `fallback`, which defaults to nothing. An empty string also counts as present.

Pass ordinary JSX for fixed content. Pass a function when you need TypeScript to narrow the value or want to defer work. In `<If predicate={ready}>{formatReport()}</If>`, JavaScript calls `formatReport()` before React sees the predicate. In `<Show when={ready}>{() => formatReport()}</Show>`, the call waits until the branch is selected.

### Switch, Case, Default

Use **Switch** when rules overlap and priority matters. A document can be both locked and editable by the current user. Here a lock always wins.

```tsx
import { Switch, Case, Default } from 'react-render-fam';

function DocumentAction({ locked, canEdit }: { locked: boolean; canEdit: boolean }) {
  return (
    <Switch>
      <Case when={locked}>Locked by another editor</Case>
      <Case when={canEdit}><button>Edit</button></Case>
      <Default>Read only</Default>
    </Switch>
  );
}
```

**Case** takes a boolean `when`. The first true case wins. **Default** supplies the fallback when no case matches. Without it, the result is empty. Keep cases and one optional default directly inside Switch, without a wrapping fragment. Both accept JSX or a function for deferred work. All `when` expressions are still evaluated.

### Match and Cases

Use **Match** when one field tells you which data is available. A failed upload has a reason, a running upload has progress, and a finished upload has a URL. Modeling these as separate variants prevents a screen from trying to read the URL before it exists.

```tsx
import { Match, type Cases } from 'react-render-fam';

export type Upload =
  | { status: 'uploading'; percent: number }
  | { status: 'failed'; reason: string }
  | { status: 'complete'; url: string };

export const uploadCases = {
  uploading: ({ percent }) => <progress max={100} value={percent} />,
  failed: ({ reason }) => <p role="alert">{reason}</p>,
  complete: ({ url }) => <a href={url}>Open file</a>,
} satisfies Cases<'status', Upload>;

export function UploadRow({ upload }: { upload: Upload }) {
  return <Match value={upload} by="status" cases={uploadCases} />;
}
```

Try adding `{ status: 'cancelled' }` to the union. TypeScript will point to the missing renderer. **Cases** checks a separately declared map and narrows each callback's argument. Inline maps get the same inference directly from Match.

Use a string literal field such as `status` or `kind` for `by`. Only the matching renderer runs. Validate external input first because an unknown case throws. Keep callbacks pure and render a child component if a branch needs hooks.

## Rendering lists

These examples share a list. Notice that Bea is second in the source array and first by score.

```tsx
const players = [
  { id: 'a', name: 'Alex', active: false, score: 80 },
  { id: 'b', name: 'Bea', active: true, score: 95 },
  { id: 'c', name: 'Cam', active: true, score: 70 },
];
```

### Omit

Use **Omit** when you're hiding rows in an editable list. If the form stores players in their original order, renumbering the visible inputs would send Bea's edit to Alex's field.

```tsx
import { Omit } from 'react-render-fam';

const fields = (
  <Omit
    values={players}
    predicates={[player => player.active, player => player.score >= 75]}
    render={(player, index) => (
      <label key={player.id}>
        {player.name}
        <input name={`players[${index}].score`} defaultValue={player.score} />
      </label>
    )}
  />
);
```

Only Bea passes both tests. Her field stays **players[1].score**. Omit skips a row when a predicate fails, so write predicates for the rows you want to **keep**. Pass a single function or an array. Each receives `(item, originalIndex)`. With no predicates, every row passes.

### Sort

Use **Sort** for a leaderboard where every player should appear. The index now means position in the sorted list, so you can turn it into a rank.

```tsx
import { Sort } from 'react-render-fam';

const leaderboard = (
  <ul>
    <Sort
      values={players}
      by="score"
      descending
      render={(player, index) => (
        <li key={player.id}>{index + 1}. {player.name} ({player.score})</li>
      )}
    />
  </ul>
);
```

Bea, Alex and Cam appear in that order. Sort copies the array first. It defaults to ascending order using JavaScript comparisons. For locale-aware names, use `by="name"` and `compare={(by, a, b) => a[by].localeCompare(b[by])}`. A custom comparator takes precedence over `descending`, so put the direction in the comparator itself.

Both Omit and Sort accept an optional `values` array (empty by default) and require a `render` callback. Supply a stable React key on each returned element. Use the ID for identity and the index for position.

### For

Use **For** when several list concerns meet. A search result needs a message when no rows match, separators only between matches and positions that reflect the current search.

```tsx
import { For } from 'react-render-fam';

function Results({ search }: { search: string }) {
  return (
    <For
      each={players}
      keyBy="id"
      filter={p => p.active && p.name.toLowerCase().includes(search.toLowerCase())}
      sortBy="score"
      descending
      separator={<hr />}
      empty={<p>No active players match your search.</p>}
    >
      {(player, { index, first, last }) => (
        <p>
          {index + 1}. {player.name}
          {first && ' · Top match'}
          {last && ' · End of results'}
        </p>
      )}
    </For>
  );
}
```

With a blank search, Bea is result **1** and Cam is **2**. Search for Cam and he becomes both first and last, with no separator.

1. `filter(item, originalIndex)` decides which rows remain.
2. `sortBy` accepts a field or an `(a, b)` comparator. Here `descending` reverses either comparison. The input array stays unchanged.
3. `empty` handles zero matches. Otherwise the callback receives the item and its visible, zero-based `index`, plus `first` and `last`.
4. `keyBy` supplies React keys automatically. Use a unique string or number field, or a function returning one. Stable keys keep local input state with the correct row as the order changes.

## Rendering async data

### AsyncState and QueryState

A first request and a background refresh can both be fetching. Replacing the whole screen with a spinner on every refresh makes the list disappear while someone is reading it. **AsyncState** keeps available data on screen and tells the renderer what's happening in the background.

```tsx
import { AsyncState, type QueryState } from 'react-render-fam';

type Result = { id: string; title: string };

function SearchResults({ query }: { query: QueryState<Result[], Error> }) {
  return (
    <AsyncState
      state={query}
      idle="Enter a search term."
      loading="Searching…"
      error={error => <p role="alert">{error.message}</p>}
      empty="No results. Try another search."
    >
      {(rows, { refreshing, error }) => (
        <section aria-busy={refreshing}>
          {refreshing && <p role="status">Updating…</p>}
          {error && <p>Refresh failed. Showing the last results.</p>}
          <ul>{rows.map(row => <li key={row.id}>{row.title}</li>)}</ul>
        </section>
      )}
    </AsyncState>
  );
}
```

**QueryState&lt;T, E&gt;** describes the input from a data source. All fields are optional. AsyncState renders the supplied state and leaves fetching, retries and caching to your data layer.

| Input | What the user sees |
| --- | --- |
| No data and a non-null error | The required `error(error)` renderer, even if a loading flag is set |
| No data and any of `isLoading`, `isPending`, `isFetching` or `isValidating` | `loading` |
| No data, error or activity | `idle` |
| Empty array and an `empty` slot | `empty` |
| Any other available data | The child callback, with `refreshing` and the latest `error` or `null` |

Only `undefined` means no data. For paginated responses, supply `isEmpty={page => page.items.length === 0}`. If you need to show refresh status even for zero results, omit the `empty` slot and handle that case inside the callback. `refreshing` tracks `isFetching` or `isValidating`.

### fromTanStack and fromSWR

Keep one SearchResults component and adapt the query at the point where you read it. This keeps library-specific flags out of the view and makes the view easy to test with a plain object.

```tsx
import { fromTanStack, fromSWR } from 'react-render-fam';
import type { UseQueryResult } from '@tanstack/react-query';
import type { SWRResponse } from 'swr';

function TanStackResults({ query }: { query: UseQueryResult<Result[], Error> }) {
  return <SearchResults query={fromTanStack(query)} />;
}

function SWRResults({ result }: { result: SWRResponse<Result[], Error> }) {
  return <SearchResults query={fromSWR(result)} />;
}
```

- **fromTanStack** handles a search that's disabled until the user enters a term. A pending query with `fetchStatus: 'idle'` and no data stays idle, so the user sees the prompt instead of an indefinite spinner.
- **fromSWR** maps `isValidating` to `isFetching` and preserves `isLoading`, data and errors. A revalidation can show “Updating…” beside existing rows.

Use whichever adapter fits your app. Neither query library is required by react-render-fam. A source that already matches QueryState can go straight into `state`.

## Reusing a view in tests and Storybook

### defineStates and Fixtures

A failed upload is hard to review if everyone has to interrupt a real network request. **defineStates** lets the app, a test and a designer's preview render the same failure branch with different inputs.

Reuse `Upload` and `uploadCases` from [Match](#match-and-cases). Define the view once at module scope. While Match accepts any suitable `by` field, defineStates uses `status`.

```tsx
import { defineStates, type Fixtures } from 'react-render-fam';

export const UploadView = defineStates<Upload>()(uploadCases);

function UploadPanel({ current }: { current: Upload }) {
  return <UploadView state={current} />;
}
```

In a separate example module such as `upload.examples.tsx`, import the view and its types. **Fixtures** checks that every state has an example with the correct payload. Adding a new status now prompts you for a renderer and an example.

```tsx
export const fixtures = {
  uploading: { status: 'uploading', percent: 42 },
  failed: { status: 'failed', reason: 'File exceeds 10 MB' },
  complete: { status: 'complete', url: '/files/report.pdf' },
} satisfies Fixtures<Upload>;

export const stories = UploadView.stories(fixtures);
```

| View member | When to use it |
| --- | --- |
| `<UploadView state={current} />` | Render the full state from your app. |
| `UploadView.preview('failed', { reason: 'Offline' })` | Get a React element for a focused test. Pass it to Testing Library's `render` and assert that the alert says “Offline”. |
| `UploadView.story('uploading', { percent: 99 })` | Create one story object for an important edge case. Export it from a Storybook file with default metadata. |
| `UploadView.stories(fixtures)` | Get a map of story objects keyed by status. Call `stories.failed.render()` to render the shared failure example. |
| `UploadView.states` | Enumerate the declared names for tests, documentation or tooling without loading fixture values. |

For `.preview()` and `.story()`, pass only the name for a state with no payload, such as `.preview('idle')` on a view that declares `{ status: 'idle' }`. When there are other fields, supply them in the second argument. The method sets `status` for you.

### StateInspector

Use **StateInspector** when someone wants to explore the view without setting up Storybook or changing a backend response.

```tsx
import { StateInspector } from 'react-render-fam/devtools';

function UploadPlayground() {
  return <StateInspector stories={stories} label="Upload status" />;
}
```

The dropdown starts on the first example. Switching examples remounts the preview, clearing local component state. Use the real app to test transitions that need state to persist. Keep the inspector and fixtures in development entry points.

### generateCSF

Storybook indexes named exports. When you already have a story map, **generateCSF** saves you from hand-writing one export per status. It returns Component Story Format source text. Write that text to a story file during generation.

```ts
import { writeFile } from 'node:fs/promises';
import { generateCSF } from 'react-render-fam/tooling';

const source = generateCSF('Files/Upload', './upload.examples.js', UploadView.states);
await writeFile('upload.stories.ts', source);
```

Run this in a Node build script that imports UploadView. The second argument is the module path **relative to the generated story file**. That module must export a named `stories` map. Regenerate when the state list changes. See the [working generator](scripts/generate.mjs) and [generated stories](demo/directory.stories.ts).

### stateCoverage

A complete fixture map tells you every state *can* be rendered. **stateCoverage** tells you which states your tests actually visited, based on the names you record. Add a name after its assertion succeeds.

```ts
import { stateCoverage } from 'react-render-fam/tooling';

const visited = new Set<Upload['status']>(['uploading', 'complete']);
const report = stateCoverage(UploadView, visited);
// { total: 3, covered: 2, missing: ['failed'] }
```

Repeated visits count once. Assert that `report.missing` is empty to catch a forgotten scenario. You still decide what to verify in each state. The [browser test](visual/playground.spec.ts) compares screenshots before recording visits.

### stateManifest

Use **stateManifest** to share a catalog of screens and their states with a documentation script or coding assistant. For example, ask which failure states lack tests without sending the upload URLs or error messages.

```ts
import { stateManifest } from 'react-render-fam/tooling';

const manifest = stateManifest({ Upload: UploadView });
// { version: 1, components: [{ name: 'Upload', states: ['uploading', 'failed', 'complete'] }] }
```

Register each view explicitly in the input object. The result contains names only. Serialize it with `JSON.stringify` to produce a file like [demo/states.json](demo/states.json).

## Moving from 1.x

**If, Omit and Sort remain supported named exports.** Keep using them wherever they express what your UI needs.

- If now returns `null` when hidden. Omit still preserves source indices.
- Sort now handles ordinary strings as well as numbers. Custom comparators retain precedence over `descending`. TypeScript requires `render` for both Sort and Omit.
- Use ESM imports in place of UMD or CommonJS. The v2 peer range covers React 18.2+ and 19.
- For Server Components, define callback props on the side that uses them. Pass serializable data across the server/client boundary. The inspector is a client component.

## Working on the library

| Command | Purpose |
| --- | --- |
| `npm run dev` | Try Match, Show and For in the [playground](demo/main.tsx). |
| `npm run generate` | Build the package and regenerate the directory example's stories and manifest. |
| `npm run storybook` / `npm run stories` | Explore the stories locally or build static Storybook. |
| `npm run check` | Generate files, check types, run Vitest, smoke-test the React Compiler transform, measure bundle size and build the playground. The combined budget for Match, Show and For is under 1024 bytes minified and gzipped, excluding React. |
| `npm run visual` | Run Playwright after installing Chromium. The committed macOS baselines use `LOCAL_CHROME=1 npm run visual` with Chrome installed. Review diffs before updating snapshots. |

MIT © Daniel Del Core
