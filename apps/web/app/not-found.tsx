import Link from "next/link";
export default function Missing() {
  return (
    <main id="content" className="reading">
      <h1>Page unavailable</h1>
      <p>Check the address or return to EqualDOM.</p>
      <Link href="/">Return home</Link>
    </main>
  );
}
