import { z } from "zod";
import { pageMeta } from "@/lib/pages";
export const metadata = pageMeta(
  "Contact",
  "Contact options for product questions and accessibility feedback.",
  "/contact",
);
export default function Contact() {
  const email = z.email().safeParse(process.env.CONTACT_EMAIL);
  return (
    <section className="reading">
      <h1>Contact</h1>
      <p>
        For accessibility feedback, include the page address and what happened.
      </p>
      {email.success ? (
        <a href={"mailto:" + email.data}>{email.data}</a>
      ) : (
        <p className="notice">
          A public support address has not been configured.
        </p>
      )}
    </section>
  );
}
