import { expect, test } from "@playwright/test";

const videoRequests = (page: import("@playwright/test").Page) => {
  const seen: string[] = [];
  page.on("request", (r) => r.url().endsWith(".mp4") && seen.push(r.url()));
  return seen;
};
const paused = (video: import("@playwright/test").Locator) =>
  video.evaluate((v: HTMLVideoElement) => v.paused);

test("no video is downloaded before scrolling to it", async ({ page }) => {
  const seen = videoRequests(page);
  await page.goto("/", { waitUntil: "networkidle" });
  expect(seen).toEqual([]);
});

test("video plays in view, pauses out of view and can be paused by hand", async ({ page }) => {
  await page.goto("/");
  const video = page.locator("video").first();
  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => paused(video)).toBe(false);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(() => paused(video)).toBe(true);
  await video.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /^Pause/ }).first().click();
  await expect.poll(() => paused(video)).toBe(true);
});

test("reduced motion shows the poster only", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const seen = videoRequests(page);
  await page.goto("/");
  const video = page.locator("video").first();
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute("poster", /\.webp$/);
  await page.waitForTimeout(500);
  expect(seen).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("name and photo are visible", async ({ page }) => {
    await page.goto("/");
    // The words are the admin's; only their presence is checked.
    await expect(page.locator("#hero h1")).toContainText(/\S/);
    await expect(page.locator("#hero img")).toBeVisible();
    await expect(page.locator("#hero span").first()).toHaveCSS("opacity", "1");
  });
});
