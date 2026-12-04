"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ERASURE_RETENTION_EXCEPTIONS,
  ERASURE_SCHEDULE_DAYS,
} from "@/lib/gdpr/retention";

type ErasureState = {
  deletionRequestedAt: string | null;
  pendingErasure: {
    id: string;
    status: string;
    createdAt: string;
    notes: string | null;
  } | null;
  scheduledLeads: number;
  totalLeads: number;
};

export function DataRightsPanel({
  email,
  erasure,
  demo = false,
}: {
  email: string;
  erasure: ErasureState;
  demo?: boolean;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const alreadyRequested = Boolean(erasure.pendingErasure);

  function downloadData() {
    setError(null);
    setMessage(null);
    if (demo) {
      setMessage("Demo mode — download is disabled. Sign in for a live export.");
      return;
    }
    startTransition(async () => {
      try {
        const res = await fetch("/api/gdpr/export");
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          setError(data?.error || "Export failed.");
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download =
          res.headers
            .get("Content-Disposition")
            ?.match(/filename="([^"]+)"/)?.[1] ||
          "my-data.zip";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setMessage(
          "Your Excel ZIP downloaded. Contact fields were decrypted for you only.",
        );
      } catch {
        setError("Could not download your data.");
      }
    });
  }

  function submitDelete() {
    setError(null);
    setMessage(null);
    if (demo) {
      setMessage("Demo mode — deletion is disabled. Sign in to request erasure.");
      setConfirmOpen(false);
      return;
    }
    startTransition(async () => {
      try {
        const res = await fetch("/api/gdpr/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirm: true }),
        });
        const data = (await res.json()) as {
          error?: string;
          alreadyPending?: boolean;
          leadsMarked?: number;
          purgeAfterDays?: number;
        };
        if (!res.ok) {
          setError(data.error || "Deletion request failed.");
          return;
        }
        setConfirmOpen(false);
        setMessage(
          data.alreadyPending
            ? "You already have a pending deletion request. We emailed confirmation when it was created."
            : `Deletion requested. ${data.leadsMarked ?? 0} lead(s) marked. Check ${email} for confirmation. Purge typically within ~${data.purgeAfterDays ?? ERASURE_SCHEDULE_DAYS} days.`,
        );
      } catch {
        setError("Could not submit deletion request.");
      }
    });
  }

  return (
    <div className="data-rights">
      <section className="data-rights-block">
        <div className="data-rights-copy">
          <h2>Download my data</h2>
          <p>
            Download a ZIP of Excel spreadsheets — profile, quote leads, contact
            requests, and deletion requests — with contact fields decrypted for
            you on the server.
          </p>
        </div>
        <button
          type="button"
          className="btn secondary"
          onClick={downloadData}
          disabled={pending}
        >
          {pending ? "Working…" : "Download my data"}
        </button>
      </section>

      <section className="data-rights-block">
        <div className="data-rights-copy">
          <h2>Request delete my data</h2>
          <p>
            Closes your marketplace leads, schedules purge of contact data, and
            emails confirmation. Some billing or legal records may be retained
            — see exceptions below and{" "}
            <Link href="/gdpr">GDPR &amp; Data Rights</Link>.
          </p>
          {alreadyRequested ? (
            <p className="data-rights-status" role="status">
              Deletion request on file
              {erasure.pendingErasure?.status
                ? ` (${erasure.pendingErasure.status})`
                : ""}
              {erasure.scheduledLeads
                ? ` · ${erasure.scheduledLeads} lead(s) scheduled`
                : ""}
              .
            </p>
          ) : null}
        </div>
        <button
          type="button"
          className="btn danger"
          onClick={() => setConfirmOpen(true)}
          disabled={pending || alreadyRequested}
        >
          {alreadyRequested ? "Request pending" : "Request deletion"}
        </button>
      </section>

      <section className="data-rights-exceptions">
        <h2>Retention exceptions</h2>
        <ul>
          {ERASURE_RETENTION_EXCEPTIONS.map((item) => (
            <li key={item.id}>
              <strong>{item.title}.</strong> {item.detail}
            </li>
          ))}
        </ul>
      </section>

      {message ? (
        <p className="data-rights-toast" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="data-rights-error" role="alert">
          {error}
        </p>
      ) : null}

      {confirmOpen ? (
        <div
          className="data-rights-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="data-rights-modal-card">
            <h3 id="delete-confirm-title">Confirm deletion request</h3>
            <p>
              We will mark your account and marketplace leads for deletion,
              email <strong>{email}</strong>, and aim to purge contact data
              within about {ERASURE_SCHEDULE_DAYS} days. This cannot undo
              copies already held by firms you approved.
            </p>
            <label className="data-rights-check">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
              />
              <span>
                I understand retention exceptions may apply (billing, legal,
                security, approved partners).
              </span>
            </label>
            <div className="data-rights-modal-actions">
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setConfirmOpen(false);
                  setAcknowledged(false);
                }}
                disabled={pending}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn danger"
                onClick={submitDelete}
                disabled={pending || !acknowledged}
              >
                {pending ? "Submitting…" : "Confirm deletion request"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
