import { requireSession } from "@/lib/session";
import { Shell } from "@/components/shell";
import { ResourceForm } from "@/components/resource-form";
export const metadata = { title: "Create a workspace" };
export default async function Onboarding() {
  await requireSession();
  return (
    <Shell label="Account" links={[["Workspaces", "/app"]]}>
      <h1>Create a workspace</h1>
      <p>Keep your websites and accessibility work together.</p>
      <ResourceForm />
    </Shell>
  );
}
