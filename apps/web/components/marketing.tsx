import Link from "next/link";
import { ScanLine, Layers2, History } from "lucide-react";
import { plans } from "@equaldom/shared";
import { Faq } from "@equaldom/ui";

export const questions = [
  [
    "What does a scan check?",
    "The planned scanner checks rendered pages for issues that automated rules can detect, such as missing form labels. Reports will show which pages were evaluated.",
  ],
  [
    "Does this guarantee compliance?",
    "No. Keyboard use, reading order and the meaning of text alternatives also need human review.",
  ],
  [
    "Can I scan client websites?",
    "You need permission from the site owner. Scheduled and multi-page scans will require domain verification.",
  ],
  [
    "How often are scans run?",
    "Scanning is in development. Monthly limits count attempted pages and journey checkpoints. Paid plans include scheduled monitoring when it launches.",
  ],
  [
    "Can I cancel anytime?",
    "Paid subscriptions are planned. Once billing opens, cancellation will take effect at the end of the current billing period.",
  ],
  [
    "How will private code and test credentials be handled?",
    "Code review will require opt-in and scoped repository access. Authenticated journeys will require dedicated test accounts and encrypted credential storage. Neither feature is open for use.",
  ],
] as const;

export function Example() {
  return (
    <figure className="example">
      <figcaption>
        <span className="sample-mark" />
        Sample report
      </figcaption>
      <div className="report-top">
        <span>Form controls</span>
        <code>label</code>
      </div>
      <h2>Give the email field a label</h2>
      <p>
        A screen reader needs a name for this input so the visitor knows what to
        enter.
      </p>
      <div className="evidence">
        <h3>Affected element</h3>
        <pre>
          <code>{'<input id="email" type="email">'}</code>
        </pre>
        <h3>Suggested fix</h3>
        <pre>
          <code>
            {
              '<label for="email">Email</label>\n<input id="email" type="email">'
            }
          </code>
        </pre>
      </div>
      <div className="report-note">
        Manual check · Focus the field and listen for its name.
      </div>
    </figure>
  );
}

export function Steps() {
  return (
    <div className="steps">
      {[
        {
          Icon: ScanLine,
          title: "Scan your website",
          body: "Choose an authorized page and review what the scan covered.",
        },
        {
          Icon: Layers2,
          title: "Understand what to fix",
          body: "Inspect the affected element and the reason it creates a barrier.",
        },
        {
          Icon: History,
          title: "Monitor future changes",
          body: "Compare repeat scans and check whether a fix held up.",
        },
      ].map(({ Icon, title, body }) => (
        <section key={title}>
          <Icon aria-hidden="true" />
          <h3>{title}</h3>
          <p>{body}</p>
        </section>
      ))}
    </div>
  );
}

export function Prices() {
  return (
    <section className="wrap section">
      <h2>Simple plans for ongoing accessibility work</h2>
      <p>Planned monthly prices in USD. Paid subscriptions are not open yet.</p>
      <div className="prices">
        {Object.entries(plans).map(([name, plan]) => (
          <article key={name}>
            <h3>{name}</h3>
            <p className="price">
              ${plan.price}
              <small> / month</small>
            </p>
            <ul>
              <li>
                {plan.sites} {plan.sites === 1 ? "website" : "websites"}
              </li>
              <li>{plan.pages.toLocaleString("en-US")} page scans</li>
              <li>
                {plan.seats} {plan.seats === 1 ? "seat" : "seats"}
              </li>
              <li>{plan.aiCredits} monthly AI credits</li>
            </ul>
          </article>
        ))}
      </div>
      <Link href="/pricing#limits">Compare plan limits</Link>
    </section>
  );
}

export function Questions() {
  return (
    <section className="wrap section">
      <div className="prose">
        <h2>Frequently asked questions</h2>
        <Faq items={questions} />
      </div>
    </section>
  );
}
