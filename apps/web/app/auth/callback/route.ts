import { NextRequest, NextResponse } from "next/server";
import { appOrigin } from "@/lib/config";
import { client } from "@/lib/session";
export async function GET(request: NextRequest) {
  const origin = appOrigin();
  if (!origin)
    return NextResponse.json(
      {
        code: "UNAVAILABLE",
        message: "Account services are unavailable.",
        requestId: crypto.randomUUID(),
      },
      { status: 503 },
    );
  const code = request.nextUrl.searchParams.get("code");
  const db = await client(true);
  if (db && code && code.length < 4096) {
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/app", origin), 303);
  }
  return NextResponse.redirect(new URL("/login?notice=expired", origin), 303);
}
