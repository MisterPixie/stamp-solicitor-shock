"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { UK_REGIONS } from "@/lib/firm-verification/regions";

const KINDS = [
  { id: "conveyancer", label: "Conveyancer" },
  { id: "solicitor", label: "Solicitor" },
  { id: "broker", label: "Broker" },
  { id: "both", label: "Solicitor & conveyancer" },
] as const;

const REGULATORS = [
  { id: "", label: "Select…" },
  { id: "sra", label: "SRA" },
  { id: "clc", label: "CLC" },
  { id: "other", label: "Other regulator" },
] as const;

export function FirmApplyForm({
  defaultEmail = "",
  demo = false,
}: {
  defaultEmail?: string;
  /** Demo mode: no network submit — shows success state locally. */
  demo?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [freeMailerWarn, setFreeMailerWarn] = useState(false);
  const [regions, setRegions] = useState<string[]>(["england"]);
  const [done, setDone] = useState(false);

  function toggleRegion(id: string) {
    setRegions((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
    );
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const payload = {
      legalName: String(form.get("legalName") ?? ""),
      kind: String(form.get("kind") ?? "conveyancer"),
      companiesHouseNumber: String(form.get("companiesHouseNumber") ?? ""),
      regulatorType: String(form.get("regulatorType") ?? ""),
      regulatorNumber: String(form.get("regulatorNumber") ?? ""),
      workEmail: String(form.get("workEmail") ?? ""),
      phone: String(form.get("phone") ?? ""),
      website: String(form.get("website") ?? ""),
      regionsServed: regions,
    };

    startTransition(async () => {
      if (demo) {
        setDone(true);
        return;
      }
      try {
        const res = await fetch("/api/firm/apply", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          workEmailIsFreeMailer?: boolean;
        };
        if (!res.ok) {
          setError(data.error || "Couldn’t submit the application.");
          return;
        }
        setFreeMailerWarn(Boolean(data.workEmailIsFreeMailer));
        setDone(true);
        router.refresh();
      } catch {
        setError("Network error — try again.");
      }
    });
  }

  if (done) {
    return (
      <div className="portal-card apply-card" role="status">
        <p className="apply-kicker">Application received</p>
        <h1 className="portal-title">We’re verifying your firm</h1>
        <p className="portal-copy">
          Thanks — your application is <strong>pending</strong>. You can’t browse
          anonymised leads or request contact until Ryan approves the firm.
        </p>
        {freeMailerWarn ? (
          <p className="apply-callout" role="note">
            You used a free email domain. Prefer a firm domain when possible —
            it speeds up verification.
          </p>
        ) : null}
        <p className="portal-copy">
          Sign in with the work email you submitted to check status.
        </p>
        {!demo ? (
          <a className="btn primary" href="/partner/login">
            Continue to partner login
          </a>
        ) : (
          <a className="btn primary" href="/demo/partner/pending">
            Preview pending state
          </a>
        )}
      </div>
    );
  }

  return (
    <form className="portal-card apply-card" onSubmit={onSubmit}>
      <p className="apply-kicker">Partner onboarding</p>
      <h1 className="portal-title">Tell us about your firm</h1>
      <p className="portal-copy">
        We verify every conveyancer and solicitor before lead access. Details
        should match Companies House / SRA / CLC records.
      </p>

      <label className="lead-field">
        <span>Firm legal name</span>
        <input
          name="legalName"
          required
          autoComplete="organization"
          placeholder="Northbridge Conveyancing Ltd"
          defaultValue={demo ? "Northbridge Conveyancing Ltd" : undefined}
        />
      </label>

      <label className="lead-field">
        <span>Firm type</span>
        <select name="kind" defaultValue="conveyancer" required>
          {KINDS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
      </label>

      <div className="apply-grid">
        <label className="lead-field">
          <span>Companies House number</span>
          <input
            name="companiesHouseNumber"
            autoComplete="off"
            placeholder="12345678 or OC123456"
            defaultValue={demo ? "12345678" : undefined}
          />
        </label>
        <label className="lead-field">
          <span>Regulator</span>
          <select name="regulatorType" defaultValue={demo ? "sra" : ""}>
            {REGULATORS.map((r) => (
              <option key={r.id || "none"} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="lead-field">
        <span>SRA / CLC / other regulator number</span>
        <input
          name="regulatorNumber"
          autoComplete="off"
          placeholder="Optional if Companies House provided"
          defaultValue={demo ? "SRA54321" : undefined}
        />
      </label>

      <div className="apply-grid">
        <label className="lead-field">
          <span>Work email</span>
          <input
            type="email"
            name="workEmail"
            required
            autoComplete="email"
            placeholder="you@firm.co.uk"
            defaultValue={defaultEmail || (demo ? "ops@northbridge.co.uk" : "")}
          />
        </label>
        <label className="lead-field">
          <span>Phone</span>
          <input
            type="tel"
            name="phone"
            required
            autoComplete="tel"
            placeholder="020 7946 0000"
            defaultValue={demo ? "020 7946 0000" : undefined}
          />
        </label>
      </div>

      <label className="lead-field">
        <span>Website</span>
        <input
          name="website"
          autoComplete="url"
          placeholder="https://firm.co.uk"
          defaultValue={demo ? "https://northbridge.example" : undefined}
        />
      </label>

      <fieldset className="apply-regions">
        <legend>Regions served</legend>
        <div className="apply-region-list">
          {UK_REGIONS.map((region) => (
            <label key={region.id} className="apply-region-item">
              <input
                type="checkbox"
                checked={regions.includes(region.id)}
                onChange={() => toggleRegion(region.id)}
              />
              <span>{region.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {error ? (
        <p className="lead-error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? "Submitting…" : "Submit for verification"}
      </button>
      <p className="apply-fine">
        No instant access — applications stay pending until verified.
      </p>
    </form>
  );
}
