import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { foundationDatabase } from "./local-database.mjs";

// Real PostgreSQL engine. Only the Supabase Auth boundary is supplied by the fixture.
let db;
const alice = "00000000-0000-4000-9000-000000000001",
  bob = "00000000-0000-4000-9000-000000000002";
let first, second;
async function as(user, aal = "aal1") {
  await db.exec("reset role; set role authenticated");
  await db.query("select set_config('request.jwt.claims',$1,false)", [
    JSON.stringify({ sub: user, aal }),
  ]);
}
async function scalar(sql, params = []) {
  return Object.values((await db.query(sql, params)).rows[0])[0];
}
before(async () => {
  db = await foundationDatabase();
  await db.query(
    "insert into auth.users(id,email_confirmed_at) values ($1,now()),($2,now())",
    [alice, bob],
  );
  await as(alice);
  first = await scalar("select public.create_workspace('First','first')");
  await as(bob);
  second = await scalar("select public.create_workspace('Second','second')");
});
after(() => db.close());

test("registration rejects internal and malformed origins even through a direct RPC", async () => {
  await as(bob);
  for (const origin of [
    "http://127.0.0.1", "http://169.254.169.254", "http://10.1.2.3",
    "https://[::1]", "https://[::ffff:127.0.0.1]", "https://[fd00::1]",
    "https://example.local", "https://host.example:8443", "https://user@host.example"
  ]) {
    await assert.rejects(db.query("select public.register_site($1,$2,'Invalid',true)",[second,origin]),{code:"23514"});
  }
  assert.equal(await scalar("select count(*) from public.sites where workspace_id=$1",[second]),0);
});

test("verified account and uniqueness are checked before owner provisioning commits", async () => {
  await as(alice);
  await assert.rejects(db.query("select public.create_workspace('Duplicate','first')"),{code:"23505"});
  await as("00000000-0000-4000-9000-000000000003");
  await assert.rejects(db.query("select public.create_workspace('Unknown','unknown')"),{code:"42501"});
});

test("membership RLS filters direct reads and denies forged direct writes", async () => {
  await as(alice);
  assert.deepEqual((await db.query("select id from public.workspaces")).rows, [
    { id: first },
  ]);
  assert.equal(
    await scalar(
      "select count(*) from public.memberships where workspace_id=$1",
      [second],
    ),
    0,
  );
  await assert.rejects(
    db.query(
      "insert into public.memberships(workspace_id,user_id,role) values ($1,$2,'owner')",
      [second, alice],
    ),
    { code: "42501" },
  );
  await assert.rejects(
    db.query(
      "select public.register_site($1,'https://site.example','Wrong tenant',true)",
      [second],
    ),
    { code: "42501" },
  );
  await assert.rejects(db.query("select * from app_private.audit_events"), {
    code: "42501",
  });
});

test("authorization confirmation, Free limit and viewer restrictions apply inside database", async () => {
  await as(alice);
  await assert.rejects(
    db.query(
      "select public.register_site($1,'https://site.example','Site',false)",
      [first],
    ),
    { code: "23514" },
  );
  await db.query(
    "select public.register_site($1,'https://site.example','Site',true)",
    [first],
  );
  await assert.rejects(
    db.query(
      "select public.register_site($1,'https://two.example','Two',true)",
      [first],
    ),
    { code: "P0429" },
  );
  await db.exec("reset role");
  await db.query(
    "insert into public.memberships(workspace_id,user_id,role) values ($1,$2,'viewer')",
    [first, bob],
  );
  await as(bob);
  assert.equal(
    await scalar("select count(*) from public.sites where workspace_id=$1", [
      first,
    ]),
    1,
  );
  await assert.rejects(
    db.query(
      "select public.register_site($1,'https://three.example','Three',true)",
      [first],
    ),
    { code: "42501" },
  );
});

test("admin functions enforce MFA and separate least-privilege roles", async () => {
  await as(bob, "aal2");
  assert.equal(await scalar("select public.platform_access()"), null);
  await assert.rejects(db.query("select public.platform_overview()"), {
    code: "42501",
  });
  await db.exec("reset role");
  await db.query(
    "insert into app_private.platform_roles(user_id,role) values ($1,'support')",
    [alice],
  );
  await as(alice);
  await assert.rejects(db.query("select public.platform_directory('users')"), {
    code: "42501",
  });
  await as(alice, "aal2");
  assert.equal(await scalar("select public.platform_access()"), "support");
  assert.equal(
    (await scalar("select public.platform_overview()")).registeredUsers,
    2,
  );
  assert.equal(
    (await scalar("select public.platform_directory('users')")).length,
    2,
  );
  await assert.rejects(db.query("select public.platform_directory('audit')"), {
    code: "42501",
  });
  await assert.rejects(
    db.query("update app_private.platform_roles set role='super_admin'"),
    { code: "42501" },
  );
});

test("anonymous users cannot create workspaces and suspended tenants lose access", async () => {
  await db.exec("reset role; set role anon");
  await assert.rejects(db.query("select public.create_workspace('No','no')"), {
    code: "42501",
  });
  await db.exec("reset role");
  await db.query(
    "update public.workspaces set status='suspended' where id=$1",
    [first],
  );
  await as(alice);
  assert.equal(
    await scalar("select count(*) from public.sites where workspace_id=$1", [
      first,
    ]),
    0,
  );
  await assert.rejects(
    db.query(
      "select public.register_site($1,'https://other.example','Other',true)",
      [first],
    ),
    { code: "42501" },
  );
});
