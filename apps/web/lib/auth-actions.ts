"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { appOrigin } from "./config";
import { client, requireSession } from "./session";

export async function sendEmail(form: FormData) {
  const signup = form.get("flow") === "signup";
  const path = signup ? "/signup" : "/login";
  const email = z.email().max(254).safeParse(form.get("email"));
  if (!email.success) redirect(path + "?notice=email");
  const db = await client(true);
  if (!db) redirect(path + "?notice=unavailable");
  const { error } = await db.auth.signInWithOtp({
    email: email.data,
    options: {
      shouldCreateUser: signup,
      emailRedirectTo: appOrigin() + "/auth/callback",
    },
  });
  if (error && error.status !== 400 && error.status !== 422)
    redirect(path + "?notice=retry");
  redirect(path + "?notice=sent");
}

export async function google() {
  const db = await client(true);
  if (!db || process.env.GOOGLE_AUTH_ENABLED !== "true")
    redirect("/login?notice=unavailable");
  const { data, error } = await db.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: appOrigin() + "/auth/callback",
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url) redirect("/login?notice=retry");
  redirect(data.url);
}

export async function signOut() {
  const { db } = await requireSession(true);
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) redirect("/account?notice=retry");
  redirect("/login");
}
