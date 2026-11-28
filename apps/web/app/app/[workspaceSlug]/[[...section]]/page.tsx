import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/session";
import { Shell } from "@/components/shell";
import { ResourceForm } from "@/components/resource-form";
export const metadata = { title: "Workspace" };
export default async function Workspace({
  params,
}: {
  params: Promise<{ workspaceSlug: string; section?: string[] }>;
}) {
  const { workspaceSlug, section = [] } = await params;
  const { db, user } = await requireSession();
  const workspace = await db
    .from("workspaces")
    .select("id,name,slug")
    .eq("slug", workspaceSlug)
    .maybeSingle();
  if (workspace.error) throw Error("Workspace unavailable");
  if (!workspace.data) notFound();
  const w = workspace.data;
  const role = await db
    .from("memberships")
    .select("role")
    .eq("workspace_id", w.id)
    .eq("user_id", user.id)
    .single();
  if (role.error) throw Error("Membership unavailable");
  const canAdd = ["owner", "admin"].includes(role.data.role);
  const sites = await db
    .from("sites")
    .select("id,name,normalized_origin,verification_status")
    .eq("workspace_id", w.id)
    .is("archived_at", null)
    .order("created_at");
  if (sites.error) throw Error("Websites unavailable");
  const base = "/app/" + w.slug;
  const area = section.join("/");
  if (!["", "overview", "sites"].includes(area)) notFound();
  return (
    <Shell
      label={w.name}
      links={[
        ["Overview", base],
        ["Websites", base + "/sites"],
        ["Switch workspace", "/app"],
      ]}
    >
      <h1>{area === "sites" ? "Websites" : w.name}</h1>
      <p>Free workspace · {role.data.role}</p>
      {sites.data.length ? (
        <section>
          <h2>Registered websites</h2>
          <div
            className="table-wrap"
            role="region"
            aria-label="Websites"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Website</th>
                  <th scope="col">Origin</th>
                  <th scope="col">Verification</th>
                </tr>
              </thead>
              <tbody>
                {sites.data.map((s) => (
                  <tr key={s.id}>
                    <th scope="row">{s.name}</th>
                    <td>{s.normalized_origin}</td>
                    <td>{s.verification_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p id="worker-state">
            Single-page scanning is unavailable until the isolated worker is
            verified.
          </p>
          <button disabled aria-describedby="worker-state">
            Run single-page scan
          </button>
        </section>
      ) : (
        <section>
          <h2>Add your first website</h2>
          {canAdd ? (
            area === "sites" ? (
              <ResourceForm workspaceId={w.id} />
            ) : (
              <Link className="button" href={base + "/sites"}>
                Add website
              </Link>
            )
          ) : (
            <p>A workspace owner or admin can add a website.</p>
          )}
        </section>
      )}
    </Shell>
  );
}
