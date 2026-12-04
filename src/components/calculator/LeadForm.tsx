"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { LegalLinks } from "@/components/legal";
import {
  captureAttributionFromUrl,
  type LeadAttribution,
  type LeadInterest,
} from "@/lib/leads";
import { COPY } from "@/lib/defaults";

type Status = "idle" | "success" | "error";

export function LeadForm({
  summaryText,
  shareUrl,
}: {
  summaryText: string;
  shareUrl: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [postcode, setPostcode] = useState("");
  const [interest, setInterest] = useState<LeadInterest>("both");
  const [attachSummary, setAttachSummary] = useState(true);
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState(""); // honeypot
  const [attribution, setAttribution] = useState<LeadAttribution>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setAttribution(captureAttributionFromUrl());
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    setStatus("idle");

    startTransition(async () => {
      try {
        const latestAttribution = captureAttributionFromUrl();
        setAttribution(latestAttribution);

        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            phone,
            postcode,
            interest,
            attachSummary,
            summary: attachSummary ? summaryText : undefined,
            shareUrl,
            consent,
            company,
            attribution: latestAttribution,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          ok?: boolean;
        };
        if (!res.ok) {
          setStatus("error");
          setMessage(data.error || "Couldn’t send your request. Try again.");
          return;
        }
        setStatus("success");
        setMessage("");
      } catch {
        setStatus("error");
        setMessage("Network error — check your connection and try again.");
      }
    });
  }

  if (status === "success") {
    return (
      <div className="lead-success" role="status">
        <p className="lead-success-title">Listed anonymously</p>
        <p className="lead-success-copy">
          Thanks {name.split(" ")[0] || ""}. Your {postcode} deal is in the
          marketplace without your contact details. Check{" "}
          <a href="/login?callbackUrl=/inbox">your inbox</a> (magic link) when
          firms request contact — approve or decline each one.
        </p>
        <p className="lead-success-note">{COPY.leadFcaDisclosure}</p>
      </div>
    );
  }

  return (
    <form className="lead-form" onSubmit={onSubmit} noValidate>
      <p className="cta-copy">{COPY.cta}</p>
      <p className="lead-intro">{COPY.leadIntro}</p>

      <div className="lead-fields">
        <label className="lead-field">
          <span>Full name</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Smith"
          />
        </label>

        <label className="lead-field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <div className="lead-row">
          <label className="lead-field">
            <span>
              Phone <em>(optional)</em>
            </span>
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="07…"
            />
          </label>

          <label className="lead-field">
            <span>Postcode</span>
            <input
              type="text"
              name="postcode"
              autoComplete="postal-code"
              required
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              placeholder="SW1A 1AA"
            />
          </label>
        </div>

        <fieldset className="lead-interest">
          <legend>Who should quote?</legend>
          <label>
            <input
              type="radio"
              name="interest"
              checked={interest === "conveyancer"}
              onChange={() => setInterest("conveyancer")}
            />
            Conveyancer
          </label>
          <label>
            <input
              type="radio"
              name="interest"
              checked={interest === "broker"}
              onChange={() => setInterest("broker")}
            />
            Broker
          </label>
          <label>
            <input
              type="radio"
              name="interest"
              checked={interest === "both"}
              onChange={() => setInterest("both")}
            />
            Both
          </label>
        </fieldset>

        <label className="lead-check">
          <input
            type="checkbox"
            checked={attachSummary}
            onChange={(e) => setAttachSummary(e.target.checked)}
          />
          <span>Attach my deal summary from this calculator</span>
        </label>

        <label className="lead-check">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
          />
          <span>{COPY.leadConsent}</span>
        </label>

        {/* Honeypot — hidden from people */}
        <label className="lead-hp" aria-hidden="true">
          Company
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </label>
      </div>

      {status === "error" ? (
        <p className="lead-error" role="alert">
          {message}
        </p>
      ) : null}

      <div className="cta-actions">
        <button type="submit" className="btn primary" disabled={pending}>
          {pending ? "Submitting…" : "List my deal anonymously"}
        </button>
      </div>

      <p className="lead-fca">{COPY.leadFcaDisclosure}</p>
      <p className="lead-fineprint">{COPY.leadDisclaimer}</p>
      <LegalLinks className="legal-links legal-links-lead" />
      {attribution.utmSource || attribution.partnerKey ? (
        <p className="lead-attr" aria-hidden="true">
          Source tracked
        </p>
      ) : null}
    </form>
  );
}
