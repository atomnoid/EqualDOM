import { z } from "zod";

export const workspaceInput = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z.string().regex(/^[a-z0-9]([a-z0-9-]{0,46}[a-z0-9])?$/),
});
export const siteInput = z.object({
  workspaceId: z.uuid(),
  name: z.string().trim().min(1).max(100),
  url: z
    .string()
    .max(2048)
    .transform((raw, ctx) => {
      try {
        const url = new URL(raw);
        if (
          !/^https?:\/\//i.test(raw) ||
          !["http:", "https:"].includes(url.protocol) ||
          url.username ||
          url.password ||
          url.port ||
          !(url.hostname.includes(".") || url.hostname.startsWith("[")) ||
          url.hostname.endsWith(".localhost") ||
          /[\\\s]/.test(raw)
        )
          throw Error();
        return url.origin;
      } catch {
        ctx.addIssue({
          code: "custom",
          message:
            "Enter a public HTTP or HTTPS website with its standard port.",
        });
        return z.NEVER;
      }
    }),
  authorizationConfirmed: z.literal(true),
});
