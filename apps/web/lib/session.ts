import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@equaldom/db";
import { providerConfig } from "./config";

export async function client(writable = false) {
  const config = providerConfig();
  if (!config) return null;
  const jar = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.APP_URL?.startsWith("https://"),
    },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (changes) => {
        if (writable)
          for (const { name, value, options } of changes)
            jar.set(name, value, options);
      },
    },
  });
}

export async function requireSession(writable = false) {
  const db = await client(writable);
  if (!db) redirect("/login?notice=unavailable");
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) redirect("/login?notice=signin");
  return { db, user: data.user };
}
