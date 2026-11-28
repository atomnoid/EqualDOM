import type { Metadata } from "next";
import { appOrigin } from "./config";

export function pageMeta(
  title: string,
  description: string,
  path: string,
): Metadata {
  const origin = appOrigin();
  return {
    title,
    description,
    alternates: origin ? { canonical: origin + path } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "EqualDOM",
      url: origin ? origin + path : undefined,
    },
  };
}
export const articles = {
  "how-it-works": {
    title: "How it works",
    intro:
      "Scan your website, understand what needs fixing, and catch new issues before they affect your users.",
    sections: [
      [
        "Fix the cause, not every occurrence",
        "Planned root-cause groups will connect recurring issues to a shared component. You will be able to inspect individual occurrences.",
      ],
      [
        "Review fixes in your workflow",
        "Planned GitHub integration will let you review a proposed patch and its verification results before opening a pull request. You control the merge.",
      ],
      [
        "Test the journeys that matter",
        "Planned Business and Agency journeys will check authorized states with a dedicated test account.",
      ],
      [
        "Keep evidence ready for review",
        "Planned evidence records will preserve test scope, manual observations, reviewer and date.",
      ],
    ],
  },
  docs: {
    title: "Documentation",
    intro: "Start with a workspace and a website you have permission to test.",
    sections: [
      [
        "Create a workspace",
        "Use a verified email address or the configured Google sign-in. Choose a workspace name and a unique address.",
      ],
      [
        "Register a website",
        "Add a website and confirm authorization. EqualDOM stores the origin. Registration does not send a request to the site.",
      ],
      [
        "Review a form label",
        "Read the field-label guide for a short keyboard and screen-reader check.",
      ],
    ],
  },
  blog: {
    title: "Field notes",
    intro:
      "Practical guides for checking accessibility as you change a website.",
    sections: [],
  },
  "blog/check-a-form-label": {
    title: "Check whether a field has a usable label",
    intro:
      "Choose one field in a form you maintain. Test its visible label, its accessible name and what happens when you focus it.",
    sections: [
      [
        "Read the label before typing",
        "Can you tell what to enter without using the placeholder? Type a value. The label should still be visible.",
      ],
      [
        "Check the association",
        "Inspect the label and input. For a separate label element, its for attribute should match the input’s unique id. Click the label and check that focus moves to the input.",
      ],
      [
        "Listen at the field",
        "With a screen reader running, press Tab to reach the field. Record the name and role you hear. Check that the spoken name includes the visible label and distinguishes this field from its neighbours.",
      ],
      [
        "Keep the evidence",
        "Record the page, browser, screen reader and date. Repeat the check after the fix. One passing field does not establish the accessibility of the whole form.",
      ],
    ],
  },
  privacy: {
    title: "Privacy",
    intro:
      "Pre-launch privacy notice. The owner must approve the full policy before public launch.",
    sections: [
      [
        "Workspace information",
        "The foundation stores account identifiers, workspace membership, registered website origins and a record of authorization. Authentication uses session cookies.",
      ],
      [
        "Before customer use",
        "Retention windows, subprocessors, international transfers and the contact for access or deletion requests require owner review.",
      ],
    ],
  },
  terms: {
    title: "Terms",
    intro: "Terms are awaiting owner review before commercial launch.",
    sections: [
      [
        "Authorized use",
        "Register websites you own or have explicit permission to assess. Accessibility findings require context and human review.",
      ],
      [
        "Paid service",
        "Paid subscriptions and checkout are unavailable during foundation development.",
      ],
    ],
  },
  accessibility: {
    title: "Accessibility statement",
    intro:
      "EqualDOM targets WCAG 2.2 AA. The product has not undergone a full conformance assessment.",
    sections: [
      [
        "Using the interface",
        "Use the skip link to reach the main content. Forms have visible labels. Keyboard focus is highlighted, and comparison tables scroll within their own region.",
      ],
      [
        "Reporting a barrier",
        "Include the page, the action you tried and any assistive technology you used. Keep account credentials out of feedback.",
      ],
    ],
  },
  status: {
    title: "Service status",
    intro: "This page is served by the web application.",
    sections: [
      ["Public scanner", "Unavailable during foundation development."],
      ["Billing", "Checkout and subscriptions are unavailable."],
      [
        "Monitoring",
        "Historical uptime and independent service monitoring are unavailable.",
      ],
    ],
  },
  security: {
    title: "Security",
    intro:
      "Workspace access is checked against database membership. Platform administration also requires a separate role and a verified second factor.",
    sections: [
      [
        "Website registration",
        "Registration stores the website origin and the user’s authorization. Scanning will require a separately tested network boundary.",
      ],
      [
        "Private evidence",
        "Future report downloads will use private storage and expiring access. Uploading credentials and repository source is unavailable.",
      ],
    ],
  },
  "product/remediation": {
    title: "Review fixes in your workflow",
    intro: "Planned for paid workspaces after the scanning and billing pilot.",
    sections: [
      [
        "From finding to pull request",
        "Inspect the source match, proposed diff and test evidence. A reviewer must approve creating a branch and pull request.",
      ],
    ],
  },
  "product/journeys": {
    title: "Test the journeys that matter",
    intro: "Authenticated journeys are planned for Business and Agency.",
    sections: [
      [
        "Test a verified flow",
        "Publish bounded steps for a dedicated test account. Each checkpoint will show its coverage and outcome.",
      ],
    ],
  },
  "product/evidence": {
    title: "Keep evidence ready for review",
    intro:
      "Guided accessibility evidence and ACR exports are planned for Business and Agency.",
    sections: [
      [
        "Human review",
        "Final reports will require named reviewers and criterion-level explanations. Missing evidence stays visible.",
      ],
    ],
  },
  agencies: {
    title: "Accessibility work for agencies",
    intro: "Client portals and white-label reports are planned for Agency.",
    sections: [
      [
        "Client access",
        "Each client will see only the sites explicitly assigned to them. Shared reports will identify the scope and limits of the review.",
      ],
    ],
  },
} satisfies Record<
  string,
  { title: string; intro: string; sections: string[][] }
>;
export function article(path: string) {
  return Object.hasOwn(articles, path)
    ? articles[path as keyof typeof articles]
    : null;
}
