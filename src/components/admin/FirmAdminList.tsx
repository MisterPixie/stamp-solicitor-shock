"use client";

import { useState, useTransition } from "react";

export type AdminFirmRow = {
  id: string;
  name: string;
  slug: string;
  kind: string;
  website: string | null;
  phone: string | null;
  regionsServed: string;
  companiesHouseNumber: string | null;
  regulatorType: string | null;
  regulatorNumber: string | null;
  workEmail: string | null;
  workEmailDomain: string | null;
  workEmailIsFreeMailer: boolean;
  verificationStatus: string;
  verificationNotes: string | null;
  appliedAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
};

export function FirmAdminList({
  initialFirms,
  hasSessionAdmin,
  unlockSecret = "",
}: {
  initialFirms: AdminFirmRow[];
  hasSessionAdmin: boolean;
  unlockSecret?: string;
}) {
  const [firms, setFirms] = useState(initialFirms);
  const [secret] = useState(unlockSecret);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function verify(firmId: string, status: "approved" | "rejected") {
    setError("");
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/firms/${firmId}/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(secret ? { "x-admin-secret": secret } : {}),
          },
          body: JSON.stringify({ status, secret: secret || undefined }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setError(data.error || "Couldn’t update firm.");
          return;
        }
        setFirms((prev) =>
          prev.map((f) =>
            f.id === firmId
              ? {
                  ...f,
                  verificationStatus: status,
                  verifiedAt: new Date().toISOString(),
                  verifiedBy: hasSessionAdmin ? "session" : "admin-secret",
                }
              : f,
          ),
        );
      } catch {
        setError("Network error.");
      }
    });
  }

  return (
    <div className="admin-firms">
      {hasSessionAdmin ? (
        <p className="muted">Signed in as an allowlisted admin email.</p>
      ) : (
        <p className="muted">Unlocked with admin secret for this session.</p>
      )}

      {error ? (
        <p className="lead-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="lead-table-wrap">
        <table className="lead-table">
          <thead>
            <tr>
              <th>Firm</th>
              <th>Signals</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {firms.map((firm) => (
              <tr key={firm.id}>
                <td>
                  <strong>{firm.name}</strong>
                  <div className="muted">{firm.workEmail || "—"}</div>
                  <div className="muted">{firm.phone || ""}</div>
                </td>
                <td>
                  <div>
                    CH: {firm.companiesHouseNumber || "—"}
                    {firm.workEmailIsFreeMailer ? " · free mailer" : ""}
                  </div>
                  <div className="muted">
                    {(firm.regulatorType || "").toUpperCase()}{" "}
                    {firm.regulatorNumber || ""}
                  </div>
                  <div className="muted">{firm.regionsServed || "—"}</div>
                  {firm.verificationNotes ? (
                    <div className="muted">{firm.verificationNotes}</div>
                  ) : null}
                </td>
                <td>
                  <span className={`status-pill status-${firm.verificationStatus}`}>
                    {firm.verificationStatus}
                  </span>
                </td>
                <td>
                  <div className="admin-actions">
                    <button
                      type="button"
                      className="btn primary"
                      disabled={pending || firm.verificationStatus === "approved"}
                      onClick={() => verify(firm.id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn"
                      disabled={pending || firm.verificationStatus === "rejected"}
                      onClick={() => verify(firm.id, "rejected")}
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
