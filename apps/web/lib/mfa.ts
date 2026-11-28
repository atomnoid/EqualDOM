"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireSession } from "./session";
export type FactorState = { secret?: string; id?: string; error?: string };
export async function enrollFactor(): Promise<FactorState> {
  const { db } = await requireSession(true);
  const { data: existing, error: lookup } = await db.auth.mfa.listFactors();
  if (lookup || existing.totp.length)
    return { error: "Check your existing authenticator or retry." };
  // Remove only abandoned TOTP enrollments on the caller's own account.
  for (const factor of existing.all.filter(
    (f) => f.factor_type === "totp" && f.status === "unverified",
  )) {
    const { error } = await db.auth.mfa.unenroll({ factorId: factor.id });
    if (error) return { error: "Could not restart authenticator setup." };
  }
  const { data, error } = await db.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "EqualDOM authenticator",
    issuer: "EqualDOM",
  });
  return error
    ? { error: "Could not start authenticator setup." }
    : { secret: data.totp.secret, id: data.id };
}

export async function verifyFactor(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  const code = z
    .string()
    .regex(/^[0-9]{6}$/)
    .safeParse(form.get("code"));
  if (!id.success || !code.success) redirect("/account?notice=invalid");
  const { db } = await requireSession(true);
  const { error } = await db.auth.mfa.challengeAndVerify({
    factorId: id.data,
    code: code.data,
  });
  redirect(error ? "/account?notice=invalid" : "/account?notice=verified");
}
