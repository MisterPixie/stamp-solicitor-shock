import assert from "node:assert/strict";
import type { ReactElement } from "react";
import { renderEmail } from "./render";
import { ContactDecisionEmail } from "./templates/contact-decision";
import { ContactRequestEmail } from "./templates/contact-request";
import { FirmApplicationPendingEmail } from "./templates/firm-application-pending";
import { FirmVerifiedEmail } from "./templates/firm-verified";
import { GdprDeletionEmail } from "./templates/gdpr-deletion";
import { MagicLinkEmail } from "./templates/magic-link";

async function assertBranded(label: string, element: ReactElement) {
  const { html, text } = await renderEmail(element);
  assert.ok(html.includes("Cash Before Keys"), `${label}: brand in html`);
  assert.ok(html.includes("#b8f000"), `${label}: lime accent`);
  assert.ok(text.includes("Cash Before Keys"), `${label}: brand in text`);
  assert.ok(text.trim().length > 40, `${label}: plain text body`);
}

async function main() {
  await assertBranded(
    "magic-link",
    MagicLinkEmail({
      url: "https://cashbeforekeys.co.uk/api/auth/callback/resend?token=t",
      host: "cashbeforekeys.co.uk",
      expiresInMinutes: 15,
    }),
  );
  await assertBranded(
    "contact-request",
    ContactRequestEmail({
      buyerFirstName: "Alex",
      firmName: "Northbridge",
      inboxUrl: "https://cashbeforekeys.co.uk/login?callbackUrl=/inbox",
    }),
  );
  await assertBranded(
    "contact-approved",
    ContactDecisionEmail({
      decision: "approved",
      firmName: "Northbridge",
      leadUrl: "https://cashbeforekeys.co.uk/partner/leads/1",
      buyerName: "Alex",
      buyerEmail: "a@example.com",
      buyerPhone: null,
      postcode: "SW1A 1AA",
    }),
  );
  await assertBranded(
    "contact-declined",
    ContactDecisionEmail({
      decision: "declined",
      firmName: "Northbridge",
      leadUrl: "https://cashbeforekeys.co.uk/partner/leads",
      postcode: "SW1A 1AA",
    }),
  );
  await assertBranded(
    "firm-pending",
    FirmApplicationPendingEmail({
      audience: "applicant",
      firmName: "Northbridge",
      reviewUrl: "https://cashbeforekeys.co.uk/admin/firms",
      pendingUrl: "https://cashbeforekeys.co.uk/partner/pending",
      workEmail: "p@example.com",
    }),
  );
  await assertBranded(
    "firm-verified",
    FirmVerifiedEmail({
      firmName: "Northbridge",
      partnerLoginUrl: "https://cashbeforekeys.co.uk/partner/login",
    }),
  );
  await assertBranded(
    "gdpr-deletion",
    GdprDeletionEmail({
      leadsMarked: 1,
      purgeAfterDays: 30,
      policyUrl: "https://cashbeforekeys.co.uk/gdpr",
      dataRightsUrl:
        "https://cashbeforekeys.co.uk/login?callbackUrl=/account/data",
    }),
  );

  console.log("email templates: ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
