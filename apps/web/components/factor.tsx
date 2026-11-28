"use client";
import { useActionState } from "react";
import { enrollFactor, verifyFactor, type FactorState } from "@/lib/mfa";

export function CodeForm({ id }: { id: string }) {
  return (
    <form action={verifyFactor}>
      <input type="hidden" name="id" value={id} />
      <label htmlFor="code">Six-digit authenticator code</label>
      <input
        id="code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
      />
      <button>Verify code</button>
    </form>
  );
}
export function Enroll() {
  const [state, action, pending] = useActionState<FactorState, FormData>(
    enrollFactor,
    {},
  );
  return (
    <>
      {state.secret && state.id ? (
        <>
          <p>Enter this setup key in your authenticator. Keep it private.</p>
          <code>{state.secret}</code>
          <CodeForm id={state.id} />
        </>
      ) : (
        <form action={action}>
          <button disabled={pending}>
            {pending ? "Starting setup…" : "Set up authenticator"}
          </button>
        </form>
      )}
      <p role="alert">{state.error}</p>
    </>
  );
}
