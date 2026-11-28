import type { NextRequest } from "next/server";
import { create } from "@/lib/api";
export function POST(request: NextRequest) {
  return create(request, "workspace");
}
