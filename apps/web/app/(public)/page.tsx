import Link from "next/link";
import { Example, Steps, Prices, Questions } from "@/components/marketing";
import { pageMeta } from "@/lib/pages";
import { appOrigin } from "@/lib/config";
import { headers } from "next/headers";
export const metadata = pageMeta(
  "Accessibility remediation",
  "Find accessibility issues, understand their impact and review the work needed to fix them.",
  "/",
);
export default async function Home() {
  const origin = appOrigin();
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <>
      <div className="hero wrap">
        <div>
          <h1>
            Find accessibility issues. <span>Fix them with confidence.</span>
          </h1>
          <p className="lede">
            Find recurring issues, review code fixes, and keep accessibility
            evidence up to date.
          </p>
          <label htmlFor="home-url">Website URL</label>
          <input id="home-url" type="url" placeholder="https://example.com" disabled aria-describedby="home-availability" />
          <p className="hint" id="home-availability">Public scanning is in development.</p>
          <div className="actions">
            <Link className="button" href="/scan">
              Scan a website
            </Link>
            <Link href="/how-it-works">See how it works</Link>
          </div>
        </div>
        <Example />
      </div>
      {origin && (
        <script nonce={nonce} type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "EqualDOM",
            url: origin,
            inLanguage: "en",
          }).replace(/</g, "\\u003c")}
        </script>
      )}
      <section className="band">
        <div className="wrap section">
          <h2>How it works</h2>
          <Steps />
        </div>
      </section>
      <section className="wrap section">
        <h2>Accessibility work over time</h2>
        <dl className="benefits">
          <dt>Find issues faster</dt>
          <dd>Trace an issue back to the element that needs attention.</dd>
          <dt>Catch regressions</dt>
          <dd>Use comparable scans to check whether a barrier has returned.</dd>
          <dt>Share clear client reports</dt>
          <dd>Keep the scope, evidence and limits of each review together.</dd>
        </dl>
        <Link href="/how-it-works">Explore the product roadmap</Link>
      </section>
      <div className="band">
        <Prices />
      </div>
      <Questions />
      <section className="wrap final-cta">
        <h2>Start with a free scan</h2>
        <p>
          Public scanning is in development. See availability and requirements.
        </p>
        <Link className="button" href="/scan">
          Scan a website
        </Link>
      </section>
    </>
  );
}
