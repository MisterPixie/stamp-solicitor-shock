import { eq } from "drizzle-orm";
import { getDb, firmMembers, users } from "@/db";
import { appBaseUrl } from "@/lib/billing/stripe";
import { SITE_NAME } from "@/lib/site";
import { renderEmail } from "@/lib/email/render";
import { sendEmail } from "@/lib/email/send";
import { ContactDecisionEmail } from "@/lib/email/templates/contact-decision";
import { ContactRequestEmail } from "@/lib/email/templates/contact-request";
import { FirmApplicationPendingEmail } from "@/lib/email/templates/firm-application-pending";
import { FirmVerifiedEmail } from "@/lib/email/templates/firm-verified";
import { GdprDeletionEmail } from "@/lib/email/templates/gdpr-deletion";

export async function sendBuyerLeadConfirmation(opts: {
  to: string;
  name: string;
  leadId: string;
}) {
  const base = appBaseUrl();
  const first = opts.name.split(" ")[0] || "there";
  await sendEmail({
    to: opts.to,
    subject: `Your quote request is in — ${SITE_NAME}`,
    text: [
      `Hi ${first},`,
      "",
      "We've listed your deal anonymously for partner conveyancers and solicitors.",
      "They can request your contact details — you approve or decline each firm.",
      "",
      `Open your inbox (magic link): ${base}/login?callbackUrl=/inbox`,
      "",
      "We never share your email or phone until you approve a firm.",
      "",
      `— ${SITE_NAME}`,
    ].join("\n"),
  });
}

export async function sendBuyerContactRequestNotice(opts: {
  to: string;
  buyerName: string;
  firmName: string;
  leadId: string;
}) {
  const base = appBaseUrl();
  const first = opts.buyerName.split(" ")[0] || "there";
  const inboxUrl = `${base}/login?callbackUrl=/inbox`;
  const { html, text } = await renderEmail(
    ContactRequestEmail({
      buyerFirstName: first,
      firmName: opts.firmName,
      inboxUrl,
    }),
  );
  await sendEmail({
    to: opts.to,
    subject: `${opts.firmName} wants to contact you`,
    html,
    text,
    idempotencyKey: `contact-request/${opts.leadId}/${opts.to}`,
  });
}

export async function sendPartnerSeatInvite(opts: {
  to: string;
  firmName: string;
  invitedByEmail?: string | null;
}) {
  const base = appBaseUrl();
  const fromLine = opts.invitedByEmail
    ? `${opts.invitedByEmail} invited you`
    : "You've been invited";
  await sendEmail({
    to: opts.to,
    subject: `${opts.firmName} — your partner seat`,
    text: [
      `Hi,`,
      "",
      `${fromLine} to join ${opts.firmName} on ${SITE_NAME}.`,
      "A firm seat has been assigned to this email.",
      "",
      `Sign in with a magic link: ${base}/partner/login`,
      "",
      `— ${SITE_NAME}`,
    ].join("\n"),
  });
}

export async function sendBuyerErasureConfirmation(opts: {
  to: string;
  leadsMarked: number;
  purgeAfterDays: number;
}) {
  const base = appBaseUrl();
  const policyUrl = `${base}/gdpr`;
  const dataRightsUrl = `${base}/login?callbackUrl=/account/data`;
  const { html, text } = await renderEmail(
    GdprDeletionEmail({
      leadsMarked: opts.leadsMarked,
      purgeAfterDays: opts.purgeAfterDays,
      policyUrl,
      dataRightsUrl,
    }),
  );
  await sendEmail({
    to: opts.to,
    subject: "We received your data deletion request",
    html,
    text,
  });
}

export async function sendFirmApplicationNotice(opts: {
  firmId: string;
  firmName: string;
  workEmail: string;
  workEmailIsFreeMailer: boolean;
  companiesHouseNumber: string | null;
  regulatorType: string | null;
  regulatorNumber: string | null;
  phone: string;
  companiesHouseHint: string | null;
}) {
  const base = appBaseUrl();
  const reviewUrl = `${base}/admin/firms`;
  const pendingUrl = `${base}/partner/pending`;

  const adminTo =
    process.env.PARTNER_ADMIN_NOTIFY_EMAIL ||
    process.env.LEAD_NOTIFY_EMAIL ||
    process.env.PARTNER_ADMIN_EMAILS?.split(",")[0]?.trim();

  if (adminTo) {
    const { html, text } = await renderEmail(
      FirmApplicationPendingEmail({
        audience: "admin",
        firmName: opts.firmName,
        reviewUrl,
        workEmail: opts.workEmail,
        phone: opts.phone,
        companiesHouseNumber: opts.companiesHouseNumber,
        companiesHouseHint: opts.companiesHouseHint,
        regulatorType: opts.regulatorType,
        regulatorNumber: opts.regulatorNumber,
        workEmailIsFreeMailer: opts.workEmailIsFreeMailer,
        firmId: opts.firmId,
      }),
    );
    await sendEmail({
      to: adminTo,
      subject: `Firm application pending — ${opts.firmName}`,
      html,
      text,
      idempotencyKey: `firm-apply-admin/${opts.firmId}`,
    });
  } else {
    console.info("[firm-apply] no notify email configured", opts.firmId);
  }

  const { html, text } = await renderEmail(
    FirmApplicationPendingEmail({
      audience: "applicant",
      firmName: opts.firmName,
      reviewUrl,
      pendingUrl,
      workEmail: opts.workEmail,
      phone: opts.phone,
      companiesHouseNumber: opts.companiesHouseNumber,
      companiesHouseHint: opts.companiesHouseHint,
      regulatorType: opts.regulatorType,
      regulatorNumber: opts.regulatorNumber,
      workEmailIsFreeMailer: opts.workEmailIsFreeMailer,
    }),
  );
  await sendEmail({
    to: opts.workEmail,
    subject: `Application received — ${opts.firmName}`,
    html,
    text,
    idempotencyKey: `firm-apply-applicant/${opts.firmId}`,
  });
}

export async function sendFirmVerifiedNotice(opts: {
  to: string;
  firmName: string;
}) {
  const base = appBaseUrl();
  const partnerLoginUrl = `${base}/partner/login`;
  const { html, text } = await renderEmail(
    FirmVerifiedEmail({
      firmName: opts.firmName,
      partnerLoginUrl,
    }),
  );
  await sendEmail({
    to: opts.to,
    subject: `${opts.firmName} is verified — partner access unlocked`,
    html,
    text,
  });
}

async function firmMemberEmails(firmId: string) {
  const db = getDb();
  const members = await db
    .select({ email: users.email })
    .from(firmMembers)
    .innerJoin(users, eq(firmMembers.userId, users.id))
    .where(eq(firmMembers.firmId, firmId));

  return members.map((m) => m.email).filter((e): e is string => Boolean(e));
}

export async function sendPartnerApprovalNotice(opts: {
  firmId: string;
  firmName: string;
  leadId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string | null;
  postcode: string;
}) {
  const emails = await firmMemberEmails(opts.firmId);
  if (!emails.length) return;

  const base = appBaseUrl();
  const leadUrl = `${base}/partner/leads/${opts.leadId}`;
  const { html, text } = await renderEmail(
    ContactDecisionEmail({
      decision: "approved",
      firmName: opts.firmName,
      leadUrl,
      buyerName: opts.buyerName,
      buyerEmail: opts.buyerEmail,
      buyerPhone: opts.buyerPhone,
      postcode: opts.postcode,
    }),
  );
  await sendEmail({
    to: emails,
    subject: `Contact approved — ${opts.buyerName} (${opts.postcode})`,
    html,
    text,
    idempotencyKey: `contact-approved/${opts.leadId}/${opts.firmId}`,
  });
}

export async function sendPartnerDeclineNotice(opts: {
  firmId: string;
  firmName: string;
  leadId: string;
  postcode: string;
}) {
  const emails = await firmMemberEmails(opts.firmId);
  if (!emails.length) return;

  const base = appBaseUrl();
  const leadUrl = `${base}/partner/leads`;
  const { html, text } = await renderEmail(
    ContactDecisionEmail({
      decision: "declined",
      firmName: opts.firmName,
      leadUrl,
      postcode: opts.postcode,
    }),
  );
  await sendEmail({
    to: emails,
    subject: `Contact declined — ${opts.firmName} (${opts.postcode})`,
    html,
    text,
    idempotencyKey: `contact-declined/${opts.leadId}/${opts.firmId}`,
  });
}
