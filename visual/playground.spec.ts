import { test, expect } from "@playwright/test";
import { Directory } from "../demo/directory.js";
import { stateCoverage } from "../src/tooling.js";
test("preview every declared state", async ({ page }) => {
    await page.goto("/");
    const visited = new Set<(typeof Directory.states)[number]>();
    for (const name of Directory.states) {
        await page.getByLabel("Preview state").selectOption(name);
        await expect(page.locator("[aria-live]")).not.toBeEmpty();
        await expect(page.locator("article")).toHaveScreenshot(name + ".png");
        visited.add(name);
    }
    const report = stateCoverage(Directory, visited);
    console.log("Directory", report);
    expect(report.missing).toEqual([]);
});
test("mobile controls", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto("/");
    await page.getByRole("button", { name: "Show" }).click();
    await page.getByLabel("Signed in").check();
    await expect(page.getByText("Welcome back", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "For" }).click();
    await page.getByLabel("Filter names").fill("nobody");
    await expect(page.getByText("No results", { exact: true })).toBeVisible();
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
});
