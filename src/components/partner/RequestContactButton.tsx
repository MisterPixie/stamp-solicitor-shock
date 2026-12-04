"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function RequestContactButton({
  leadId,
  status,
}: {
  leadId: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  if (status === "pending") {
    return <span className="status-pill status-pending">Request pending</span>;
  }
  if (status === "approved") {
    return <span className="status-pill status-approved">Contact approved</span>;
  }
  if (status === "declined") {
    return <span className="status-pill status-declined">Declined</span>;
  }

  function request() {
    setError("");
    startTransition(async () => {
      const res = await fetch("/api/marketplace/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Couldn’t send request.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="request-actions">
      <button
        type="button"
        className="btn primary"
        disabled={pending}
        onClick={request}
      >
        {pending ? "Sending…" : "Request contact"}
      </button>
      {error ? (
        <p className="lead-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
