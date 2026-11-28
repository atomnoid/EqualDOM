import { NextRequest, NextResponse } from "next/server";
import { appOrigin } from "./config";
import { createResource } from "./mutations";

export async function create(request: NextRequest, kind: "workspace" | "site") {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
  function error(
    status: number,
    code: string,
    message: string,
    fieldErrors?: Record<string, string[]>,
  ) {
    if (status >= 500) console.error(JSON.stringify({ event: "mutation.unavailable", kind, requestId, status }));
    return NextResponse.json(
      { code, message, requestId, fieldErrors },
      { status },
    );
  }
  if (!appOrigin() || request.headers.get("origin") !== appOrigin())
    return error(403, "ORIGIN_DENIED", "Reload this page and try again.");
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return error(400, "INVALID", "Send a JSON object.");
  let input: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return error(400, "INVALID", "A JSON body is required.");
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel();
        return error(400, "TOO_LARGE", "The request is too large.");
      }
      chunks.push(value);
    }
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return error(400, "INVALID", "Invalid JSON.");
  }
  const result = await createResource(kind, input);
  return result.ok
    ? NextResponse.json({ id: result.id }, { status: 201 })
    : error(result.status, result.code, result.message, result.fieldErrors);
}
