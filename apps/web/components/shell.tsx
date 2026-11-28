import Link from "next/link";
import { Brand } from "./brand";
import { signOut } from "@/lib/auth-actions";
export function Shell({
  label,
  links,
  children,
}: {
  label: string;
  links: readonly (readonly [string, string])[];
  children: React.ReactNode;
}) {
  const menu = (
    <>
      <p>{label}</p>
      <nav aria-label={label}>
        {links.map(([name, path]) => (
          <Link key={path} href={path}>
            {name}
          </Link>
        ))}
        <Link href="/account">Account security</Link>
      </nav>
      <form action={signOut}>
        <button>Sign out</button>
      </form>
    </>
  );
  return (
    <div className="shell">
      <aside className="sidebar">
        <Brand />
        <div className="desktop-nav">{menu}</div>
        <details className="mobile-nav">
          <summary>Navigation</summary>
          {menu}
        </details>
      </aside>
      <main className="pane" id="content">
        {children}
      </main>
    </div>
  );
}
