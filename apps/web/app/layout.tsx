import type { Metadata } from "next";
import { headers } from "next/headers";
import { appOrigin } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: appOrigin() ? new URL(appOrigin()!) : undefined,
  title: {
    default: "EqualDOM | Accessibility remediation",
    template: "%s | EqualDOM",
  },
  description:
    "A workspace for ongoing accessibility remediation and evidence.",
};

export default async function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await headers();
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
