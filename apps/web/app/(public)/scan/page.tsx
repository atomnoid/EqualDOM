import Link from "next/link";
import { pageMeta } from "@/lib/pages";
export const metadata = pageMeta(
  "Scan a website",
  "Public scan availability and website authorization requirements.",
  "/scan",
);
export default function Scan() {
  return (
    <section className="reading">
      <h1>Scan a website</h1>
      <p className="lede">
        Start with one public page you have permission to test.
      </p>
      <p id="scan-state" className="notice">
        Public scanning is unavailable while the isolated scanner is being
        verified.
      </p>
      <label htmlFor="url">Website URL</label>
      <input
        id="url"
        type="url"
        placeholder="https://example.com"
        disabled
        aria-describedby="scan-state"
      />
      <button disabled aria-describedby="scan-state">
        Scan a website
      </button>
      <p>
        <Link href="/signup">Create a free workspace</Link> to register a
        website.
      </p>
    </section>
  );
}
