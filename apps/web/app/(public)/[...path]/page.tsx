import Link from "next/link";
import { notFound } from "next/navigation";
import { article, pageMeta } from "@/lib/pages";
type Props = { params: Promise<{ path: string[] }> };
export async function generateMetadata({ params }: Props) {
  const path = (await params).path.join("/");
  const content = article(path);
  return content ? pageMeta(content.title, content.intro, "/" + path) : {};
}
export default async function Article({ params }: Props) {
  const path = (await params).path.join("/");
  const content = article(path);
  if (!content) notFound();
  return (
    <article className="reading">
      <h1>{content.title}</h1>
      <p className="lede">{content.intro}</p>
      {content.sections.map(([heading, body]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <p>{body}</p>
        </section>
      ))}
      {["docs", "blog"].includes(path) && (
        <Link href="/blog/check-a-form-label">
          Check whether a field has a usable label
        </Link>
      )}
      {path === "how-it-works" && (
        <nav className="link-list" aria-label="Planned capabilities">
          <Link href="/product/remediation">Remediation</Link>
          <Link href="/product/journeys">Journeys</Link>
          <Link href="/product/evidence">Evidence</Link>
          <Link href="/agencies">Agencies</Link>
        </nav>
      )}
      {path === "accessibility" && (
        <Link href="/contact">Contact EqualDOM</Link>
      )}
    </article>
  );
}
