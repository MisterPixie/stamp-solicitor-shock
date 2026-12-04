"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function RequestActions({
  requestId,
  status,
}: {
  requestId: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  if (status !== "pending") {
    return (
      <span className={`status-pill status-${status}`}>
        {status === "approved" ? "Approved" : "Declined"}
      </span>
    );
  }

  function act(decision: "approve" | "decline") {
    setError("");
    startTransition(async () => {
      const res = await fetch(
        `/api/marketplace/requests/${requestId}/${decision}`,
        { method: "POST" },
      );
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || "Something went wrong.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="request-actions">
      <button
        type="button"
        className="btn primary compact"
        disabled={pending}
        onClick={() => act("approve")}
      >
        Approve
      </button>
      <button
        type="button"
        className="btn ghost compact"
        disabled={pending}
        onClick={() => act("decline")}
      >
        Decline
      </button>
      {error ? (
        <p className="lead-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
