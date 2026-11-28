"use server";
import { redirect } from "next/navigation";
import { createResource } from "./mutations";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, string>;
};
export async function saveResource(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const site = form.get("kind") === "site";
  const values = Object.fromEntries(
    ["name", "slug", "url", "authorizationConfirmed"].map((key) => [
      key,
      String(form.get(key) ?? ""),
    ]),
  );
  const result = await createResource(site ? "site" : "workspace", {
    ...values,
    workspaceId: form.get("workspaceId"),
    authorizationConfirmed: form.get("authorizationConfirmed") === "on",
  });
  if (!result.ok)
    return { error: result.message, fieldErrors: result.fieldErrors, values };
  redirect(result.path);
}
