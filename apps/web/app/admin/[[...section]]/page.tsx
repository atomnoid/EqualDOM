import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireSession } from "@/lib/session";
import { Shell } from "@/components/shell";
import type { PlatformRole } from "@equaldom/db";
export const metadata = {
  title: "Platform administration",
  robots: { index: false, follow: false },
};
const modules = {
  users: ["super_admin", "support"],
  workspaces: ["super_admin", "support", "operations"],
  audit: ["super_admin"],
} satisfies Record<string, PlatformRole[]>;
const names = { users: "Users", workspaces: "Workspaces", audit: "Audit log" };
type Section = keyof typeof modules;
export default async function Admin({
  params,
  searchParams,
}: {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<{ after?: string }>;
}) {
  const { db } = await requireSession();
  const access = await db.rpc("platform_access");
  if (access.error) throw Error("Platform access unavailable");
  if (!access.data)
    return (
      <main className="reading" id="content">
        <h1>Restricted area</h1>
        <p>
          Platform administration requires an assigned platform role and a
          verified second factor.
        </p>
        <Link href="/account">Open account security</Link>
      </main>
    );
  const role = access.data;
  const route = ((await params).section ?? []).join("/");
  const allowed = (Object.keys(modules) as Section[]).filter((key) =>
    (modules[key] as PlatformRole[]).includes(role),
  );
  const links: [string, string][] = [
    ["Overview", "/admin"],
    ...allowed.map((key): [string, string] => [names[key], "/admin/" + key]),
  ];
  if (!route) {
    const { data, error } = await db.rpc("platform_overview");
    if (error) throw Error("Overview unavailable");
    return (
      <Shell label="Platform administration" links={links}>
        <h1>Platform overview</h1>
        <p>
          {role.replaceAll("_", " ")} · {new Date(data.asOf).toISOString()}{" "}
          (UTC)
        </p>
        {role !== "content_editor" && (
          <>
            <dl className="benefits">
              <dt>Registered users</dt>
              <dd>{data.registeredUsers}</dd>
              <dt>Workspaces</dt>
              <dd>{data.workspaces}</dd>
              <dt>Registered websites</dt>
              <dd>{data.websites}</dd>
            </dl>
            <h2>Operational metrics</h2>
            <p>
              Active-user analytics, paid workspaces, MRR, queue depth, failed
              jobs and p95 scan duration are unavailable until their data
              sources are connected.
            </p>
          </>
        )}
        {role === "content_editor" && (
          <p>Content publishing is scheduled for the next admin delivery.</p>
        )}
      </Shell>
    );
  }
  const key = allowed.find((k) => k === route);
  if (!key) notFound();
  const after = (await searchParams).after;
  if (after && !z.uuid().safeParse(after).success) notFound();
  const { data, error } = await db.rpc("platform_directory", {
    section: key,
    after_id: after,
  });
  if (error) throw Error("Directory unavailable");
  const rows = data.slice(0, 25);
  const cols =
    key === "users"
      ? ["id", "created_at"]
      : key === "workspaces"
        ? ["name", "slug", "status", "id"]
        : ["created_at", "action", "actor_id", "target_id", "request_id"];
  return (
    <Shell label="Platform administration" links={links}>
      <h1>{names[key]}</h1>
      {rows.length ? (
        <div
          className="table-wrap"
          tabIndex={0}
          role="region"
          aria-label={names[key]}
        >
          <table>
            <thead>
              <tr>
                {cols.map((col) => (
                  <th key={col} scope="col">
                    {col.replaceAll("_", " ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {cols.map((col) => (
                    <td key={col}>{row[col] ?? "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No records on this page.</p>
      )}
      {data.length > 25 && (
        <Link href={"/admin/" + key + "?after=" + rows[24].id}>
          Next 25 records
        </Link>
      )}
      {after && (
        <p>
          <Link href={"/admin/" + key}>Back to first page</Link>
        </p>
      )}
    </Shell>
  );
}
