import { expect, test } from "@playwright/test";

// Runs only against a live admin (admin/scripts/e2e-site.sh provides these).
const { ADMIN_URL, ADMIN_SESSION } = process.env;
test.skip(!ADMIN_URL || !ADMIN_SESSION, "needs a running admin");

const headers = () => ({ origin: ADMIN_URL!, cookie: `__Host-session=${ADMIN_SESSION}` });

test("a change saved in the admin appears on the site, and goes away again", async ({ page, request }) => {
  const name = `Zig-${Date.now()}`;
  const added = await request.post(`${ADMIN_URL}/edit/skills/new`, { headers: headers(), form: { name }, maxRedirects: 0 });
  expect(added.status()).toBe(303);
  expect(added.headers().location, "the admin reports the site refreshed").toContain("saved=saved");
  await expect(async () => {
    await page.goto("/");
    await expect(page.locator("#skills")).toContainText(name, { timeout: 500 });
  }).toPass({ timeout: 10_000 });

  const list = await (await request.get(`${ADMIN_URL}/edit/skills`, { headers: headers() })).text();
  // The tile's link, then its name with no other link in between.
  const id = list.match(new RegExp(`href="/edit/skills/([0-9a-f]{32})"(?:(?!href=)[\\s\\S])*?>${name}<`))![1];
  await request.post(`${ADMIN_URL}/act/skills/${id}/delete`, { headers: headers(), form: { x: "1" }, maxRedirects: 0 });
  await expect(async () => {
    await page.goto("/");
    await expect(page.locator("#skills")).not.toContainText(name, { timeout: 500 });
  }).toPass({ timeout: 10_000 });
});

test("the refresh hook refuses strangers", async ({ request }) => {
  for (const authorization of ["", "Bearer wrong"]) {
    const response = await request.post("/api/revalidate", { headers: { authorization } });
    expect(response.status()).toBe(401);
  }
});
