"use client";

import { useState, useTransition } from "react";

export function BillingActions({
  hasCustomer,
  defaultSeats,
}: {
  hasCustomer: boolean;
  defaultSeats: number;
}) {
  const [seats, setSeats] = useState(defaultSeats);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function checkout() {
    setError("");
    startTransition(async () => {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seats }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setError(data.error || "Checkout unavailable.");
        return;
      }
      window.location.href = data.url;
    });
  }

  function portal() {
    setError("");
    startTransition(async () => {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setError(data.error || "Portal unavailable.");
        return;
      }
      window.location.href = data.url;
    });
  }

  return (
    <div className="billing-actions">
      <label className="lead-field">
        <span>Seats</span>
        <input
          type="number"
          min={1}
          max={50}
          value={seats}
          onChange={(e) => setSeats(Number(e.target.value) || 1)}
        />
      </label>
      <div className="cta-actions">
        <button
          type="button"
          className="btn primary"
          disabled={pending}
          onClick={checkout}
        >
          {hasCustomer ? "Update plan via Checkout" : "Subscribe with Stripe"}
        </button>
        {hasCustomer ? (
          <button
            type="button"
            className="btn ghost"
            disabled={pending}
            onClick={portal}
          >
            Customer portal
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="lead-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
