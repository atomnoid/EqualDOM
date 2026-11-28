import { AuthForm } from "@/components/auth-form";
export const metadata = {
  title: "Start free",
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  return <AuthForm signup notice={(await searchParams).notice} />;
}
