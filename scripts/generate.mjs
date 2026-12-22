import { writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { generateCSF, stateManifest } from "../dist/tooling.js";
const { outputFiles } = await build({
    entryPoints: ["demo/directory.tsx"],
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
    packages: "external",
    jsx: "automatic",
});
await writeFile("demo/.example.mjs", outputFiles[0].contents);
const { Directory } = await import("../demo/.example.mjs");
await writeFile(
    "demo/directory.stories.ts",
    generateCSF("Examples/Directory", "./directory.js", Directory.states),
);
await writeFile(
    "demo/states.json",
    JSON.stringify(stateManifest({ Directory }), null, 2) + "\n",
);
