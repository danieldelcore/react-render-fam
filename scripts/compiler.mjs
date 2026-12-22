import { transformFileSync } from "@babel/core";
import { readdirSync } from "node:fs";
for (const file of readdirSync("dist").filter((file) => file.endsWith(".js"))) {
    transformFileSync("dist/" + file, {
        plugins: [
            ["babel-plugin-react-compiler", { panicThreshold: "all_errors" }],
        ],
    });
}
