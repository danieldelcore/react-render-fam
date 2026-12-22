import { defineConfig } from "@playwright/test";
export default defineConfig({
    testDir: "visual",
    use: {
        baseURL: "http://127.0.0.1:4183",
        viewport: { width: 1100, height: 760 },
        ...(process.env.LOCAL_CHROME ? { channel: "chrome" } : {}),
    },
    webServer: {
        command: "npm run dev -- --host 127.0.0.1 --port 4183 --strictPort",
        url: "http://127.0.0.1:4183",
    },
});
