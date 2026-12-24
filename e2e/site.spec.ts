import { expect, test } from "@playwright/test";
import { tenure } from "../src/lib/tenure";

const local = (url: string, base: string) => new URL(new URL(url).pathname, base).href;

test("every sitemap URL exists", async ({ request, baseURL }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]);
  expect(urls.length).toBeGreaterThan(0);
  for (const url of urls) {
    expect((await request.get(local(url, baseURL!))).status(), url).toBe(200);
  }
});

test("robots points at the configured site", async ({ request, baseURL }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain(`Sitemap: ${baseURL}/sitemap.xml`);
});

test("no placeholder verification codes or JS-required overlay", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).not.toMatch(/your-[a-z]+-verification-code/);
  expect(html).not.toContain("JavaScript Required");
});

test("JSON-LD parses and has no holes", async ({ page }) => {
  await page.goto("/");
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(json!);
  expect(data.knowsAbout.length).toBeGreaterThan(0);
  expect(data.knowsAbout).not.toContain(null);
});

test("manifest icons, share images and verification file load", async ({ page, request, baseURL }) => {
  await page.goto("/");
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  const images = await page
    .locator('meta[property="og:image"], meta[name="twitter:image"]')
    .evaluateAll((els) => els.map((e) => e.getAttribute("content")!));
  const urls = [
    ...manifest.icons.map((i: { src: string }) => new URL(i.src, baseURL).href),
    ...images.map((i) => local(i, baseURL!)),
    new URL("/google2a49076c7ca6a73e.html", baseURL).href,
  ];
  for (const url of urls) expect((await request.get(url)).status(), url).toBe(200);
});

test("every sitemap page names itself as canonical and has its own title", async ({ request, baseURL }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const titles = new Set<string>();
  for (const [, url] of Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g))) {
    const html = await (await request.get(local(url, baseURL!))).text();
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? "";
    expect(new URL(canonical).href).toBe(new URL(url).href);
    titles.add(html.match(/<title>(.*?)<\/title>/)![1]);
  }
  expect(titles.size).toBe(Array.from(xml.matchAll(/<loc>/g)).length);
});

test("time at a company counts both end months, overlaps once, and gives up on odd dates", () => {
  const time = (...dates: string[]) => tenure(dates.map((d) => ({ dates: d })));
  expect(time("May 2026 - Oct 2026")).toBe("6 mo");
  expect(time("Jan 2025 - Dec 2025")).toBe("1 yr");
  expect(time("Jan 2025 - Mar 2025", "Mar 2025 - Jun 2025")).toBe("6 mo");
  expect(time("Summer 2025")).toBe("");
  expect(time("Jun 2025 - Jan 2025")).toBe("");
});

test("no two elements share a view transition name", async ({ page }) => {
  // A repeated name makes the browser drop every page and theme transition.
  await page.goto("/");
  const names = await page.evaluate(() =>
    Array.from(document.querySelectorAll("*"), (el) => getComputedStyle(el).viewTransitionName).filter((name) => name && name !== "none")
  );
  expect(names.length).toBe(new Set(names).size);
});

test("leaving a scrolled home page throws nothing", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/", { waitUntil: "networkidle" });
  // Down at the education route, then away without a full load: its listeners must cope.
  await page.locator("#education").scrollIntoViewIfNeeded();
  await page.locator('header a[href="/resume"]').click();
  await page.waitForURL("**/resume");
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});
