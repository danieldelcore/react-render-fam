import { build } from "esbuild";
import { gzipSync } from "node:zlib";
for (const [label, names] of [
    ["core", "{ Match, Show, For }"],
    ["all", "*"],
]) {
    const result = await build({
        stdin: {
            contents: "export " + names + ' from "./dist/index.js"',
            resolveDir: process.cwd(),
        },
        bundle: true,
        format: "esm",
        minify: true,
        write: false,
        external: ["react"],
    });
    const size = gzipSync(result.outputFiles[0].contents).length;
    console.log(label, size, "bytes gzip, excluding React");
    if (label === "core" && size >= 1024) process.exitCode = 1;
}
