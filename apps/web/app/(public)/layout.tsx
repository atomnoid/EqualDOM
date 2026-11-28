import Link from "next/link";
import { Brand } from "@/components/brand";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="mast">
        <div className="wrap bar">
          <Brand />
          <nav aria-label="Main">
            <Link href="/how-it-works">Product</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/docs">Resources</Link>
          </nav>
          <div className="auth-links">
            <Link href="/login">Sign in</Link>
            <Link className="button" href="/signup">
              Start free
            </Link>
          </div>
        </div>
      </header>
      <main id="content">{children}</main>
      <footer>
        <div className="wrap foot">
          <Brand />
          <nav aria-label="Footer">
            {Object.entries({
              Product: "/how-it-works",
              Pricing: "/pricing",
              Docs: "/docs",
              Contact: "/contact",
              Privacy: "/privacy",
              Terms: "/terms",
              "Accessibility statement": "/accessibility",
              Status: "/status",
            }).map(([name, url]) => (
              <Link key={url} href={url}>
                {name}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}
