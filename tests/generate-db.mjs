import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { foundationDatabase } from "./local-database.mjs";

const db = await foundationDatabase();
try {
  const { rows } =
    await db.query(`select table_name,column_name,udt_name,is_nullable
    from information_schema.columns where table_schema='public' order by table_name, ordinal_position`);
  const { rows: enums } =
    await db.query(`select t.typname as type, e.enumlabel as value
    from pg_enum e join pg_type t on t.oid=e.enumtypid join pg_namespace n on n.oid=t.typnamespace
    where n.nspname='public' order by t.typname,e.enumsortorder`);
  const scalar = {
    uuid: "string",
    text: "string",
    timestamptz: "string",
    bool: "boolean",
    int4: "number",
  };
  const lines = [
    "// Generated from the migration catalog with pnpm db:types.",
    "export type PublicRows = {",
  ];
  for (const table of new Set(rows.map((row) => row.table_name))) {
    lines.push("  " + table + ": {");
    for (const col of rows.filter((row) => row.table_name === table)) {
      const values = enums
        .filter((e) => e.type === col.udt_name)
        .map((e) => JSON.stringify(e.value));
      const type = values.length ? values.join(" | ") : scalar[col.udt_name];
      assert.ok(type, "Unknown database type " + col.udt_name);
      lines.push(
        "    " +
          col.column_name +
          ": " +
          type +
          (col.is_nullable === "YES" ? " | null" : "") +
          ";",
      );
    }
    lines.push("  };");
  }
  const content = [...lines, "};", ""].join("\n");
  const file = new URL("../packages/db/src/rows.generated.ts", import.meta.url);
  if (process.argv.includes("--check"))
    assert.equal(
      (await readFile(file, "utf8")).replaceAll("\r\n", "\n"),
      content,
      "Run pnpm db:types after schema changes",
    );
  else await writeFile(file, content);
} finally {
  await db.close();
}
