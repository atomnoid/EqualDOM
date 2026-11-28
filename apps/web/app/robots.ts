import type { MetadataRoute } from "next";
import { appOrigin } from "@/lib/config";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  const origin = appOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/app/",
        "/app$",
        "/admin",
        "/account",
        "/onboarding",
        "/api/",
        "/auth/",
        "/scan/result/",
        "/login",
        "/signup",
      ],
    },
    sitemap: origin ? origin + "/sitemap.xml" : undefined,
  };
}
