import "server-only";
import { client } from "./session";
import { siteInput, workspaceInput } from "./validation";

type Failure = {
  ok: false;
  status: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
};
type Result = Failure | { ok: true; id: string; path: string };
function failure(status: number, code: string, message: string): Failure {
  return { ok: false, status, code, message };
}

export async function createResource(
  kind: "workspace" | "site",
  input: unknown,
): Promise<Result> {
  const db = await client(true);
  if (!db)
    return failure(503, "UNAVAILABLE", "Account services are unavailable.");
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return failure(401, "SIGN_IN", "Sign in to continue.");
  const parsed =
    kind === "workspace"
      ? workspaceInput.safeParse(input)
      : siteInput.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues)
      (fieldErrors[String(issue.path[0])] ??= []).push(issue.message);
    return {
      ...failure(400, "INVALID", "Check the highlighted fields."),
      fieldErrors,
    };
  }
  const fields = parsed.data;
  const result =
    "slug" in fields
      ? await db.rpc("create_workspace", {
          workspace_name: fields.name,
          workspace_slug: fields.slug,
        })
      : await db.rpc("register_site", {
          wid: fields.workspaceId,
          origin: fields.url,
          site_name: fields.name,
          confirmed: fields.authorizationConfirmed,
        });
  if (result.error) {
    switch (result.error.code) {
      case "23505":
        return failure(409, "CONFLICT", "That address is already in use.");
      case "P0429":
        return failure(
          429,
          "LIMIT",
          "Your Free workspace already has one website.",
        );
      case "42501":
        return failure(403, "DENIED", "Your account cannot make this change.");
      case "23514":
        return failure(
          400,
          "INVALID",
          "Check the website origin and workspace details.",
        );
      default:
        return failure(
          503,
          "UNAVAILABLE",
          "Could not save the change. Try again.",
        );
    }
  }
  if ("slug" in fields)
    return { ok: true, id: result.data, path: "/app/" + fields.slug };
  const workspace = await db
    .from("workspaces")
    .select("slug")
    .eq("id", fields.workspaceId)
    .maybeSingle();
  return {
    ok: true,
    id: result.data,
    path: workspace.data ? "/app/" + workspace.data.slug + "/sites" : "/app",
  };
}
