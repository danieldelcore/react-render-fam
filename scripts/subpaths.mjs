import assert from "node:assert/strict";
import * as root from "react-render-fam";
import * as devtools from "react-render-fam/devtools";
import * as tooling from "react-render-fam/tooling";
import { build } from "esbuild";

const api = { ...root, ...devtools, ...tooling };
for (const [name, implementation] of Object.entries(api)) {
    const slug = name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
    const path = "react-render-fam/" + slug;
    const entry = await import(path);
    assert.equal(entry[name], implementation, path);
    if (name === "Switch") {
        assert.equal(entry.Case, root.Case);
        assert.equal(entry.Default, root.Default);
    } else {
        assert.deepEqual(Object.keys(entry), [name], path);
    }
    const output = await build({
        entryPoints: [path],
        bundle: true,
        format: "esm",
        external: ["react"],
        write: false,
        metafile: true,
        treeShaking: false,
    });
    const files = Object.keys(output.metafile.inputs);
    assert.ok(!files.includes("dist/index.js"), path);
    if (name === "If") assert.deepEqual(files, ["dist/if.js"]);
}
console.log("Verified", Object.keys(api).length, "individual imports");
