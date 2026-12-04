"use client";

import { useState, useTransition, type FormEvent } from "react";
import { signIn } from "next-auth/react";

export function MagicLinkForm({
  callbackUrl,
  heading,
  subcopy,
}: {
  callbackUrl: string;
  heading: string;
  subcopy: string;
}) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      try {
        const res = await signIn("resend", {
          email,
          callbackUrl,
          redirect: false,
        });
        if (res?.error) {
          setError("Couldn’t send the magic link. Check the email and try again.");
          return;
        }
        setSent(true);
      } catch {
        setError("Network error — try again.");
      }
    });
  }

  if (sent) {
    return (
      <div className="portal-card" role="status">
        <h1 className="portal-title">Check your email</h1>
        <p className="portal-copy">
          We sent a magic link to <strong>{email}</strong>. It expires in 24
          hours — no password needed.
        </p>
      </div>
    );
  }

  return (
    <form className="portal-card" onSubmit={onSubmit}>
      <h1 className="portal-title">{heading}</h1>
      <p className="portal-copy">{subcopy}</p>
      <label className="lead-field">
        <span>Work email</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@firm.co.uk"
        />
      </label>
      {error ? (
        <p className="lead-error" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? "Sending…" : "Email me a magic link"}
      </button>
    </form>
  );
}
