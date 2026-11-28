// Writes only to a freshly initialized local test stack. Never point this at staging.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { randomUUID, createHmac } from "node:crypto";
import { execFileSync } from "node:child_process";

assert.equal(
  process.env.EQUALDOM_DISPOSABLE,
  "yes",
  "Use an empty, disposable local Supabase stack.",
);
const origin = "http://localhost:3000";
const mailbox = "http://127.0.0.1:54324";
const db = new URL(process.env.DATABASE_URL);
assert.ok(
  ["127.0.0.1", "localhost"].includes(db.hostname) && db.port === "54322",
);
const browser = await chromium.launch({
  executablePath: process.env.TEST_BROWSER || undefined,
});

async function verifyEmail(page, email) {
  await page.goto(origin + "/signup");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", { name: "Email me a link" }).click();
  await page.waitForURL("**/signup?notice=sent");
  for (let attempt = 0; attempt < 40; attempt++) {
    const messages = await (await fetch(mailbox + "/api/v1/messages")).json();
    const match = messages.messages.find((m) =>
      m.To.some((to) => to.Address === email),
    );
    if (match) {
      const message = await (
        await fetch(mailbox + "/api/v1/message/" + match.ID)
      ).json();
      const href = message.HTML.match(
        /href="([^"]+\/auth\/v1\/verify[^"]+)"/i,
      )?.[1];
      assert.ok(href, "Expected a local confirmation link");
      const link = new URL(href.replaceAll("&amp;", "&"));
      assert.ok(
        ["localhost", "127.0.0.1"].includes(link.hostname) &&
          link.port === "54321",
      );
      await page.goto(link.href);
      await page.waitForURL("**/onboarding");
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  assert.fail("Confirmation email did not arrive in local Mailpit");
}

function totp(secret) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret.toUpperCase().replace(/=+$/, "")]
    .map((c) => alphabet.indexOf(c).toString(2).padStart(5, "0"))
    .join("");
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const tick = Buffer.alloc(8);
  tick.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac("sha1", key).update(tick).digest();
  const offset = digest[19] & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(
    6,
    "0",
  );
}

try {
  const context = await browser.newContext();
  const page = await context.newPage();
  const slug = "qa-" + randomUUID().slice(0, 8);
  const email = slug + "@example.test";
  await verifyEmail(page, email);
  await page.getByLabel("Workspace name").fill("Local review");
  await page.getByLabel("Workspace address").fill(slug);
  await page.getByRole("button", { name: "Create workspace" }).click();
  await page.waitForURL("**/app/" + slug);
  await page.getByRole("link", { name: "Add website", exact: true }).click();
  const wid = await page.locator("input[name=workspaceId]").inputValue();
  // Concurrent requests use the real cookie, HTTP boundary, PostgREST and distinct DB sessions.
  const writes = await Promise.all(
    ["one", "two"].map((name) =>
      context.request.post(origin + "/api/sites", {
        headers: { Origin: origin },
        data: {
          workspaceId: wid,
          name,
          url: "https://" + name + ".example.com",
          authorizationConfirmed: true,
        },
      }),
    ),
  );
  assert.deepEqual(writes.map((r) => r.status()).sort(), [201, 429]);
  await page.reload();
  await page.getByRole("table").waitFor();
  await page.goto(origin + "/admin");
  await page.getByRole("heading", { name: "Restricted area" }).waitFor();
  await page.goto(origin + "/account");
  await page.getByRole("button", { name: "Set up authenticator" }).click();
  const secret = await page.locator("code").innerText();
  await page.getByLabel("Six-digit authenticator code").fill(totp(secret));
  await page.getByRole("button", { name: "Verify code" }).click();
  await page.waitForURL("**/account?notice=verified");
  // The synthetic address is generated above. Database URL and credentials never enter browser state.
  const id = execFileSync(
    "psql",
    [
      "-X",
      db.href,
      "-At",
      "-c",
      "select id from auth.users where email='" + email + "'",
    ],
    { encoding: "utf8" },
  ).trim();
  execFileSync(
    "psql",
    [
      "-X",
      db.href,
      "-v",
      "user_id=" + id,
      "-v",
      "reason=Disposable integration test",
      "-f",
      "scripts/bootstrap-admin.sql",
    ],
    { stdio: "pipe" },
  );
  await page.goto(origin + "/admin");
  await page.getByRole("heading", { name: "Platform overview" }).waitFor();
  await page.goto(origin + "/admin/audit");
  await page.getByText("platform.bootstrap", { exact: true }).waitFor();
  const second = await browser.newContext();
  const other = await second.newPage();
  await verifyEmail(other, "second-" + email);
  assert.equal((await other.goto(origin + "/app/" + slug)).status(), 404);
  const denied = await second.request.post(origin + "/api/sites", {
    headers: { Origin: origin },
    data: {
      workspaceId: wid,
      name: "Denied",
      url: "https://other.example.com",
      authorizationConfirmed: true,
    },
  });
  assert.equal(denied.status(), 403);
  console.log(
    "Passed real local email, tenant onboarding and isolation, concurrent Free limit, MFA and admin bootstrap checks.",
  );
} finally {
  await browser.close();
}
