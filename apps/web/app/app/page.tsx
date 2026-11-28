import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { Shell } from "@/components/shell";
import { z } from "zod";
import { notFound } from "next/navigation";
export const metadata = { title: "Workspaces" };
export default async function Workspaces({ searchParams }: { searchParams: Promise<{after?:string}> }) {
  const { db } = await requireSession();
  const after = (await searchParams).after;
  if (after && !z.uuid().safeParse(after).success) notFound();
  let query = db
    .from("workspaces")
    .select("id,slug,name")
    .order("id").limit(26);
  if (after) query = query.gt("id",after);
  const {data,error} = await query;
  if (error) throw Error("Workspace list unavailable");
  if (!data.length && !after) redirect("/onboarding");
  const rows = data.slice(0,25);
  return (
    <Shell label="Account" links={[]}>
      <h1>Your workspaces</h1>
      <ul>
        {rows.map((w) => (
          <li key={w.id}>
            <Link href={"/app/" + w.slug}>{w.name}</Link>
          </li>
        ))}
      </ul>
      {data.length > 25 && <p><Link href={"/app?after="+rows[24].id}>Next 25 workspaces</Link></p>}
      {after && <p><Link href="/app">Back to first page</Link></p>}
      <Link href="/onboarding">Create workspace</Link>
    </Shell>
  );
}
