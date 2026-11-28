import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { appOrigin, providerConfig } from "./lib/config";

export async function proxy(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const origin = appOrigin();
  if (
    !["GET", "HEAD", "OPTIONS"].includes(request.method) &&
    (!origin || request.headers.get("origin") !== origin)
  ) {
    return NextResponse.json(
      {
        code: "ORIGIN_DENIED",
        message: "Reload this page and try again.",
        requestId,
      },
      { status: 403 },
    );
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const csp = [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self' 'nonce-" + nonce + "'" + (dev ? " 'unsafe-eval'" : ""),
    "connect-src 'self'" + (dev ? " ws: wss:" : ""),
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", csp);
  headers.set("x-nonce", nonce);
  headers.set("x-request-id", requestId);
  const privatePath =
    /^\/(app|admin|account|auth|login|signup|api|onboarding|scan\/result)(\/|$)/.test(
      request.nextUrl.pathname,
    );
  const changed = new NextResponse();
  const config = providerConfig();
  if (
    privatePath &&
    config &&
    request.cookies.getAll().some((cookie) => cookie.name.startsWith("sb-"))
  ) {
    const db = createServerClient(config.url, config.key, {
      cookieOptions: {
        httpOnly: true,
        sameSite: "lax",
        secure: appOrigin()?.startsWith("https://"),
      },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (changes) => {
          for (const { name, value, options } of changes) {
            request.cookies.set(name, value);
            changed.cookies.set(name, value, options);
          }
          headers.set("cookie", request.cookies.toString());
        },
      },
    });
    await db.auth.getUser();
  }
  const response = NextResponse.next({ request: { headers } });
  for (const cookie of changed.cookies.getAll()) response.cookies.set(cookie);
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("x-request-id", requestId);
  // Per-response nonces must travel with their rendered document.
  response.headers.set("Cache-Control", "private, no-store");
  if (privatePath) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
