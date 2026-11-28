import { AuthForm } from "@/components/auth-form";
export const metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  return <AuthForm notice={(await searchParams).notice} />;
}
