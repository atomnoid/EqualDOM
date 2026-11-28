import Link from "next/link";
import { providerConfig } from "@/lib/config";
import { google, sendEmail } from "@/lib/auth-actions";
const notices: Record<string, string> = {
  signin: "Sign in to open your workspace.",
  unavailable: "Account services are unavailable until Supabase is configured.",
  email: "Enter a valid email address.",
  retry: "The request could not be completed. Please try again.",
  sent: "If the address is eligible, check your inbox for a sign-in link. Open it in this browser.",
  expired: "This link is invalid or has expired. Request a fresh link.",
};
export function AuthForm({
  signup = false,
  notice,
}: {
  signup?: boolean;
  notice?: string;
}) {
  const ready = Boolean(providerConfig());
  const oauth = ready && process.env.GOOGLE_AUTH_ENABLED === "true";
  const message = !ready ? notices.unavailable : notice && Object.hasOwn(notices,notice) ? notices[notice] : null;
  return (
    <section className="reading">
      <h1>{signup ? "Start free" : "Sign in"}</h1>
      <p>
        {signup
          ? "Create a workspace with your verified email. No card required."
          : "Use a secure link to open your workspace."}
      </p>
      <div role="status">
        {message && <p className="notice">{message}</p>}
      </div>
      <form action={sendEmail}>
        <input type="hidden" name="flow" value={signup ? "signup" : "login"} />
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={254}
          disabled={!ready}
        />
        <button disabled={!ready}>Email me a link</button>
      </form>
      <form action={google}>
        <button
          disabled={!oauth}
          aria-describedby={!oauth ? "google-status" : undefined}
        >
          Continue with Google
        </button>
      </form>
      {!oauth && (
        <p className="hint" id="google-status">
          Google sign-in is unavailable in this environment.
        </p>
      )}
      <p>
        {signup ? "Already have an account?" : "New to EqualDOM?"}{" "}
        <Link href={signup ? "/login" : "/signup"}>
          {signup ? "Sign in" : "Start free"}
        </Link>
      </p>
    </section>
  );
}
