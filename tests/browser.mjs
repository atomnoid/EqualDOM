import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const base = new URL(process.env.TEST_BASE_URL || "http://127.0.0.1:4371");
assert.ok(
  ["127.0.0.1", "localhost", "[::1]"].includes(base.hostname),
  "Use a local test server",
);
const browser = await chromium.launch({
  executablePath: process.env.TEST_BROWSER || undefined,
});
const context = await browser.newContext({
  reducedMotion: "reduce",
  bypassCSP: true,
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const report = [];
try {
  for (const width of [320, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    for (const path of [
      "/",
      "/pricing",
      "/scan",
      "/login",
      "/signup",
      "/how-it-works",
    ]) {
      const response = await page.goto(new URL(path, base).href);
      assert.equal(response.status(), 200, path);
      assert.equal(await page.locator("h1").count(), 1);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        path + " overflows at " + width,
      );
      await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
      const violations = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          })
        ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      );
      assert.deepEqual(
        violations,
        [],
        path + " at " + width + " " + JSON.stringify(violations),
      );
      report.push({ width, path });
    }
  }
  // Check real CSP/hydration in a separate context, without axe injection.
  const actual = await browser.newContext();
  const live = await actual.newPage();
  live.on("pageerror", (e) => errors.push(e.message));
  const response = await live.goto(base.href);
  assert.match(response.headers()["content-security-policy"], /nonce-/);
  await live.keyboard.press("Tab");
  assert.equal(await live.locator(":focus").innerText(), "Skip to content");
  await live.keyboard.press("Enter");
  assert.equal(new URL(live.url()).hash, "#content");
  const faq = live.getByRole("button", {
    name: /Does this guarantee compliance/,
  });
  await faq.focus();
  await live.keyboard.press("Enter");
  await live.waitForFunction(
    () => document.querySelector('button[data-state="open"]') !== null,
  );
  assert.equal(await faq.getAttribute("aria-expanded"), "true");
  await live.keyboard.press("Space");
  assert.equal(await faq.getAttribute("aria-expanded"), "false");
  await live.setViewportSize({ width: 1440, height: 1000 });
  await live.goto(base.href);
  await mkdir("test-results", { recursive: true });
  await live.screenshot({ path: "test-results/home.png" });
  for (const path of [
    "/docs",
    "/blog",
    "/blog/check-a-form-label",
    "/contact",
    "/privacy",
    "/terms",
    "/accessibility",
    "/status",
    "/security",
    "/product/remediation",
    "/product/journeys",
    "/product/evidence",
    "/agencies",
  ]) {
    assert.equal(
      (await live.goto(new URL(path, base).href)).status(),
      200,
      path,
    );
  }
  for (const path of [
    "/app",
    "/admin",
    "/admin/audit",
    "/onboarding",
    "/account",
  ]) {
    const res = await live.goto(new URL(path, base).href);
    assert.equal(new URL(live.url()).pathname, "/login", path);
    assert.match(res.headers()["x-robots-tag"], /noindex/);
  }
  assert.equal(
    (await live.goto(new URL("/missing-resource", base).href)).status(),
    404,
  );
  const api = await context.request.post(
    new URL("/api/workspaces", base).href,
    { headers: { Origin: "https://other.example" }, data: {} },
  );
  assert.equal(api.status(), 403);
  const map = await (
    await context.request.get(new URL("/sitemap.xml", base).href)
  ).text();
  assert.ok(map.includes("/pricing"));
  assert.doesNotMatch(map, /\/admin|\/app\/|\/scan\/result\/|\/login/);
  assert.deepEqual(errors, []);
  console.log(
    "Passed " +
      report.length +
      " route/viewport axe and reflow checks, keyboard navigation, public route, signed-out, CSRF and sitemap checks.",
  );
} finally {
  await browser.close();
}
