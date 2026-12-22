import type { UseQueryResult } from "@tanstack/react-query";
import type { SWRResponse } from "swr";
import { AsyncState, For, Match, Show } from "../src/index.js";
import { Directory } from "../demo/directory.js";

type Data = { id: number; name: string }[];
declare const query: UseQueryResult<Data, Error>;
declare const swr: SWRResponse<Data, Error>;
declare const value: { kind: "pending" } | { kind: "done"; data: Data };
declare const user: Data[number] | null;
<AsyncState state={query} error={(e) => e.message}>
    {(rows) => rows[0].name}
</AsyncState>;
<AsyncState state={swr} error={(e) => e.message}>
    {(rows) => rows[0].name}
</AsyncState>;
<Show when={user}>{(person) => person.name}</Show>;
<Match
    value={value}
    by="kind"
    cases={{ pending: () => null, done: ({ data }) => data.length }}
/>;
// @ts-expect-error missing done
<Match value={value} by="kind" cases={{ pending: () => null }} />;
<Match
    value={value}
    by="kind"
    // @ts-expect-error pending has no data
    cases={{ pending: (s) => s.data, done: () => null }}
/>;
// @ts-expect-error invalid key
<For each={[{ id: 1 }]} keyBy="bad">
    {(item) => item.id}
</For>;
Directory.story("loading");
Directory.preview("error", { message: "Offline" });
// @ts-expect-error required payload
Directory.preview("error");
// @ts-expect-error payload must match the selected state
Directory.story("ready", { message: "Offline" });
// @ts-expect-error missing fixtures
Directory.stories({ loading: { status: "loading" } });
import { fromSWR, fromTanStack } from "../src/index.js";
fromSWR(swr).data?.map((row) => row.name);
fromTanStack(query).data?.map((row) => row.name);
