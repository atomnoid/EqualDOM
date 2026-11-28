"use client";
import { useActionState } from "react";
import { saveResource, type FormState } from "@/lib/resource-action";

export function ResourceForm({ workspaceId }: { workspaceId?: string }) {
  const [state, action, pending] = useActionState(
    saveResource,
    {} as FormState,
  );
  const site = Boolean(workspaceId);
  function field(
    name: string,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) {
    const errors = state.fieldErrors?.[name];
    return (
      <>
        <label htmlFor={name}>{label}</label>
        <input
          name={name}
          id={name}
          required
          defaultValue={state.values?.[name]}
          aria-invalid={errors ? true : undefined}
          aria-describedby={errors ? name + "-error" : undefined}
          {...props}
        />
        {errors && (
          <p className="field-error" id={name + "-error"}>
            {errors.join(" ")}
          </p>
        )}
      </>
    );
  }
  return (
    <form action={action}>
      <input type="hidden" name="kind" value={site ? "site" : "workspace"} />
      {site && <input type="hidden" name="workspaceId" value={workspaceId} />}
      {field("name", site ? "Website name" : "Workspace name", {
        maxLength: 100,
      })}
      {site ? (
        <>
          {field("url", "Website URL", {
            type: "url",
            placeholder: "https://example.com",
            maxLength: 2048,
          })}
          <label className="check">
            <input
              name="authorizationConfirmed"
              type="checkbox"
              required
              defaultChecked={state.values?.authorizationConfirmed === "on"}
            />
            I have permission to test this website.
          </label>
        </>
      ) : (
        <>
          {field("slug", "Workspace address", {
            maxLength: 48,
            pattern: "[a-z0-9]([a-z0-9\\-]{0,46}[a-z0-9])?",
            title: "Use lowercase letters, numbers and internal hyphens.",
          })}
          <p className="hint">
            Use lowercase letters, numbers and hyphens. This appears in your
            workspace URL.
          </p>
        </>
      )}
      <p role="alert">{state.error}</p>
      <button disabled={pending}>
        {pending ? "Saving…" : site ? "Add website" : "Create workspace"}
      </button>
    </form>
  );
}
