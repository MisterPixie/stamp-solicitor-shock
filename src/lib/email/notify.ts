import { Resend } from "resend";
import { eq } from "drizzle-orm";
import { getDb, firmMembers, users } from "@/db";
import { appBaseUrl } from "@/lib/billing/stripe";

function resendClient() {
  const key = process.env.AUTH_RESEND_KEY || process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function fromAddress() {
  return (
    process.env.EMAIL_FROM ||
    process.env.AUTH_EMAIL_FROM ||
    "Stamp + Solicitor Shock <onboarding@resend.dev>"
  );
}

async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  text: string;
}) {
  const client = resendClient();
  if (!client) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[email:dev]", opts.subject, opts.to);
      return;
    }
    console.warn("[email] Resend not configured; skipped", opts.subject);
    return;
  }
  const { error } = await client.emails.send({
    from: fromAddress(),
    to: Array.isArray(opts.to) ? opts.to : [opts.to],
    subject: opts.subject,
    text: opts.text,
  });
  if (error) {
    console.error("[email] Resend error", error);
  }
}

export async function sendBuyerLeadConfirmation(opts: {
  to: string;
  name: string;
  leadId: string;
}) {
  const base = appBaseUrl();
  const first = opts.name.split(" ")[0] || "there";
  await sendEmail({
    to: opts.to,
    subject: "Your quote request is in — Stamp + Solicitor Shock",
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
      "— Stamp + Solicitor Shock",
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
  await sendEmail({
    to: opts.to,
    subject: `${opts.firmName} wants to contact you`,
    text: [
      `Hi ${first},`,
      "",
      `${opts.firmName} requested access to your contact details for your quote lead.`,
      "",
      `Approve or decline: ${base}/login?callbackUrl=/inbox`,
      "",
      "— Stamp + Solicitor Shock",
    ].join("\n"),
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
      `${fromLine} to join ${opts.firmName} on Stamp + Solicitor Shock.`,
      "A firm seat has been assigned to this email.",
      "",
      `Sign in with a magic link: ${base}/partner/login`,
      "",
      "— Stamp + Solicitor Shock",
    ].join("\n"),
  });
}

export async function sendBuyerErasureConfirmation(opts: {
  to: string;
  leadsMarked: number;
  purgeAfterDays: number;
}) {
  const base = appBaseUrl();
  await sendEmail({
    to: opts.to,
    subject: "We received your data deletion request",
    text: [
      "Hi,",
      "",
      "We have received your request to delete personal data held by Stamp + Solicitor Shock.",
      "",
      `Marketplace leads marked for deletion: ${opts.leadsMarked}.`,
      `We aim to complete purge of marketplace contact data within about ${opts.purgeAfterDays} days.`,
      "",
      "Some records may be retained where the law requires it (for example billing/tax records for partner firms, or limited dispute / security logs). Details are in our GDPR / data rights policy.",
      "",
      `Policy: ${base}/gdpr`,
      `Your data rights page: ${base}/login?callbackUrl=/account/data`,
      "",
      "If you did not make this request, contact us immediately via the privacy email on that page.",
      "",
      "— Stamp + Solicitor Shock",
    ].join("\n"),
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
  const to =
    process.env.PARTNER_ADMIN_NOTIFY_EMAIL ||
    process.env.LEAD_NOTIFY_EMAIL ||
    process.env.PARTNER_ADMIN_EMAILS?.split(",")[0]?.trim();
  if (!to) {
    console.info("[firm-apply] no notify email configured", opts.firmId);
    return;
  }

  const base = appBaseUrl();
  await sendEmail({
    to,
    subject: `Firm application pending — ${opts.firmName}`,
    text: [
      "A new conveyancer/solicitor firm applied for partner access.",
      "",
      `Firm: ${opts.firmName}`,
      `Work email: ${opts.workEmail}${opts.workEmailIsFreeMailer ? " (free mailer — review carefully)" : ""}`,
      `Phone: ${opts.phone}`,
      `Companies House: ${opts.companiesHouseNumber || "—"}`,
      opts.companiesHouseHint ? `CH hint: ${opts.companiesHouseHint}` : null,
      `Regulator: ${opts.regulatorType || "—"} ${opts.regulatorNumber || ""}`.trim(),
      "",
      `Review / approve: ${base}/admin/firms`,
      `Firm id: ${opts.firmId}`,
      "",
      "— Stamp + Solicitor Shock",
    ]
      .filter((line) => line !== null)
      .join("\n"),
  });
}

export async function sendFirmVerifiedNotice(opts: {
  to: string;
  firmName: string;
}) {
  const base = appBaseUrl();
  await sendEmail({
    to: opts.to,
    subject: `${opts.firmName} is verified — partner access unlocked`,
    text: [
      `Hi,`,
      "",
      `${opts.firmName} has been verified on Stamp + Solicitor Shock.`,
      "You can now subscribe, invite seats, and browse anonymised leads.",
      "",
      `Open the partner portal: ${base}/partner/login`,
      "",
      "— Stamp + Solicitor Shock",
    ].join("\n"),
  });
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
  const db = getDb();
  const members = await db
    .select({ email: users.email })
    .from(firmMembers)
    .innerJoin(users, eq(firmMembers.userId, users.id))
    .where(eq(firmMembers.firmId, opts.firmId));

  const emails = members
    .map((m) => m.email)
    .filter((e): e is string => Boolean(e));

  if (!emails.length) return;

  const base = appBaseUrl();
  await sendEmail({
    to: emails,
    subject: `Contact approved — ${opts.buyerName} (${opts.postcode})`,
    text: [
      `Good news — the buyer approved ${opts.firmName}.`,
      "",
      `Name: ${opts.buyerName}`,
      `Email: ${opts.buyerEmail}`,
      `Phone: ${opts.buyerPhone || "(not provided)"}`,
      `Postcode: ${opts.postcode}`,
      "",
      `Lead: ${base}/partner/leads/${opts.leadId}`,
      "",
      "— Stamp + Solicitor Shock",
    ].join("\n"),
  });
}
