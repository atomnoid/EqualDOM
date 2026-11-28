import "server-only";

function secureOrigin(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      url.username ||
      url.password ||
      url.origin !== url.href.replace(/\/$/, "") ||
      !(url.protocol === "https:" || (local && url.protocol === "http:"))
    )
      return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function appOrigin() {
  return secureOrigin(process.env.APP_URL || (process.env.NODE_ENV === "development" ? "http://localhost:3000" : undefined));
}

export function providerConfig() {
  const url = secureOrigin(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !appOrigin()) return null;
  if (key.startsWith("sb_publishable_")) return { url, key };
  try {
    const payload = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString("utf8"));
    return payload.role === "anon" ? { url, key } : null;
  } catch {
    return null;
  }
}
