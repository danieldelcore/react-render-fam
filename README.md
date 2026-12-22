# react-render-fam

Type-safe control flow and previewable UI states for React 18.2+ and 19.
ES modules, generated TypeScript declarations, and no runtime dependencies beyond React.

**v2 beta, local development.** Use Node 24 and npm. Run `npm ci`, then
`npm run dev` for the interactive examples. To try this branch in another app,
run `npm pack` and install the resulting .tgz file there.

## Make every state explicit

Use a discriminated union with one literal string per variant. Adding a variant
makes every incomplete case map a type error.

```tsx
import { Match, defineStates } from 'react-render-fam';

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; name: string };

function Profile({ state }: { state: State }) {
  return <Match value={state} by="status" cases={{
    loading: () => <p>Loading…</p>,
    error: ({ message }) => <p role="alert">{message}</p>,
    ready: ({ name }) => <h2>{name}</h2>,
  }} />;
}
```

Only the selected callback runs. Keep callbacks pure. Render a child component
if a branch needs hooks. Unrecognized runtime values throw, so validate external data first.

For a reusable view with previews, move the same map into a module-level definition.

```tsx
export const ProfileView = defineStates<State>()({
  loading: () => <p>Loading…</p>,
  error: ({ message }) => <p role="alert">{message}</p>,
  ready: ({ name }) => <h2>{name}</h2>,
});

// In the app
<ProfileView state={{ status: 'ready', name: 'Alex' }} />;

// In a test
render(ProfileView.preview('error', { message: 'Offline' }));

// In a Storybook CSF module with a default metadata export
export const Loading = ProfileView.story('loading');
```

### One fixture per state

```tsx
import { StateInspector } from 'react-render-fam/devtools';

export const stories = ProfileView.stories({
  loading: { status: 'loading' },
  error: { status: 'error', message: 'Offline' },
  ready: { status: 'ready', name: 'Alex' },
});

<StateInspector stories={stories} />;
```

The inspector is an opt-in client component for local previews. It remounts the
selected example. Keep fixtures and the inspector outside production entry points.
The [directory example](demo/directory.tsx) uses the same states for all of these workflows.

| Workflow | How to use it |
| --- | --- |
| Storybook | Run `npm run storybook`. The [generator](scripts/generate.mjs) calls `generateCSF(title, modulePath, View.states)` to write static named exports referencing a module's exported `stories`. Regenerate after editing states. |
| Visual tests | Run `npm run visual` after installing Playwright Chromium. The checked-in baselines use macOS with `LOCAL_CHROME=1`. Review changes before using `-- --update-snapshots`. |
| Coverage | Call `stateCoverage(View, visited)` with successfully tested state names. Assert that `missing` is empty. This measures state visits, not code coverage. See [browser tests](visual/playground.spec.ts). |
| AI and automation | Run `npm run generate` to produce [states.json](demo/states.json). Supply the JSON to a coding assistant with a request such as “Compare these views with the test suite and propose a test for each missing state.” Only component and state names are exported. No network call or API key is required. |

Import `stateManifest`, `generateCSF` and `stateCoverage` from
`react-render-fam/tooling`. Register more views with `stateManifest({ ProfileView, Directory })`.
The example generator runs trusted local modules. It does not scan an application automatically.

## Rendering helpers

```tsx
import { Show, For, Switch, Case, Default } from 'react-render-fam';

<Show when={user} fallback={<Login />}>
  {person => <Avatar src={person.avatar} />}
</Show>;

<For each={users} keyBy="id" filter={u => u.active} sortBy="name"
     separator={<hr />} empty={<p>No active users</p>}>
  {(user, { first, last, index }) => <UserCard user={user} />}
</For>;

<Switch>
  <Case when={isAdmin}>{() => <Admin />}</Case>
  <Case when={isMember}><Member /></Case>
  <Default><Guest /></Default>
</Switch>;
```

- Show treats false, null and undefined as absent. Zero and empty strings are present.
  Use a callback for lazy evaluation and non-null narrowing.
- For filters, sorts a copy, then calculates zero-based positions. Use a unique
  stable string or numeric field or key function. Pass a comparator to sortBy for
  locale-aware sorting, or use descending to reverse the comparison.
- Switch checks direct Case children in order. Use one Default. Use callbacks
  to defer expressions that would otherwise run before JSX reaches Switch.

## Async data

```tsx
import { AsyncState, fromTanStack } from 'react-render-fam';

<AsyncState state={fromTanStack(query)} idle="Waiting" loading="Loading…"
  error={error => <p role="alert">{error.message}</p>} empty="No matches">
  {(items, { refreshing, error }) => (
    <section aria-busy={refreshing}>
      {error && <p>Showing cached results</p>}
      <Results items={items} />
    </section>
  )}
</AsyncState>;
```

Use `fromSWR(result)` for SWR or pass a compatible query object directly.
Only undefined means no data. Without data, errors precede loading and idle.
Cached data stays visible while refreshing. Empty arrays use the optional empty
slot. Supply `isEmpty` for another rule. The view never initiates a request.

## Migrating from 1.x

- If, Omit and Sort remain named exports. If now returns null when hidden.
  Omit retains passing items and supplies original indices. For is the new
  option when you want positions after filtering.
- Sort orders numbers numerically and strings by JavaScript comparison.
  A custom `compare(by, a, b)` still takes precedence over descending.
  Both list helpers require render in TypeScript.
- Replace UMD or CommonJS usage with ESM imports. Use modern TypeScript
  with strict null checks. React 16 and 17 are outside the v2 peer range.
- Core helpers support server rendering. Keep function props within one
  server or client tree. Pass serializable data across a Server Component
  boundary and define callbacks on the receiving side.

## Development

`npm run check` generates declarations, stories and the manifest, checks types,
runs Vitest and a React Compiler transform smoke test, measures minified gzip
size without React, and builds the playground. The core budget is under 1024
bytes for Match, Show and For together. Run `npm run stories` for static
Storybook and `npm run visual` separately for browser tests.

MIT © Daniel Del Core
