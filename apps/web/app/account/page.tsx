import Link from "next/link";
import { requireSession } from "@/lib/session";
import { Shell } from "@/components/shell";
import { Enroll, CodeForm } from "@/components/factor";
export const metadata = { title: "Account security" };
export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { db } = await requireSession();
  const notice = (await searchParams).notice;
  const [factors, aal, role] = await Promise.all([
    db.auth.mfa.listFactors(),
    db.auth.mfa.getAuthenticatorAssuranceLevel(),
    db.rpc("platform_access"),
  ]);
  if (factors.error || aal.error || role.error)
    throw Error("Account security unavailable");
  const factor = factors.data.totp[0];
  return (
    <Shell label="Account" links={[["Workspaces", "/app"]]}>
      <h1>Account security</h1>
      <h2>Authenticator</h2>
      <p role="status">
        {notice === "invalid"
          ? "The code could not be verified. Try the current code."
          : notice === "retry"
            ? "The request failed. Try again."
            : null}
      </p>
      {!factor ? (
        <Enroll />
      ) : aal.data.currentLevel === "aal2" ? (
        <p>Second factor verified for this session.</p>
      ) : (
        <CodeForm id={factor.id} />
      )}
      {role.data && <Link href="/admin">Open platform administration</Link>}
    </Shell>
  );
}
