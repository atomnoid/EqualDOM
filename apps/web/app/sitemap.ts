import type { MetadataRoute } from "next";
import { articles } from "@/lib/pages";
import { appOrigin } from "@/lib/config";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = appOrigin();
  return origin
    ? [
        "/",
        "/pricing",
        "/scan",
        "/contact",
        ...Object.keys(articles).map((p) => "/" + p),
      ].map((path) => ({ url: origin + path }))
    : [];
}
