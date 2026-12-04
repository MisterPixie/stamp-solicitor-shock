"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function InviteMemberForm({
  seatsUsed,
  seatLimit,
  disabled,
}: {
  seatsUsed: number;
  seatLimit: number;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [pending, startTransition] = useTransition();
  const seatsLeft = Math.max(0, seatLimit - seatsUsed);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setOk("");
    startTransition(async () => {
      const res = await fetch("/api/firm/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Couldn’t invite that email.");
        return;
      }
      setEmail("");
      setOk("Seat assigned — they can sign in at /partner/login.");
      router.refresh();
    });
  }

  if (disabled) {
    return (
      <p className="muted member-invite-note">
        Only the firm owner can invite members.
      </p>
    );
  }

  return (
    <form className="member-invite" onSubmit={submit}>
      <div className="member-invite-row">
        <label className="lead-field member-invite-field">
          <span>Invite by email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            placeholder="colleague@firm.co.uk"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={pending || seatsLeft === 0}
          />
        </label>
        <button
          type="submit"
          className="btn primary"
          disabled={pending || seatsLeft === 0 || !email.trim()}
        >
          {pending ? "Adding…" : "Add member"}
        </button>
      </div>
      <p className="member-invite-note muted">
        {seatsLeft === 0
          ? "No seats left — increase seats via Stripe, then invite."
          : `${seatsLeft} seat${seatsLeft === 1 ? "" : "s"} free of ${seatLimit}. New members consume a billed seat.`}
      </p>
      {error ? (
        <p className="lead-error" role="alert">
          {error}
        </p>
      ) : null}
      {ok ? (
        <p className="lead-success-copy" role="status">
          {ok}
        </p>
      ) : null}
    </form>
  );
}
