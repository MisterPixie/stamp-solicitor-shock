import { Resend } from "resend";
import { SITE_NAME } from "@/lib/site";

export function resendClient() {
  const key = process.env.AUTH_RESEND_KEY || process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export function fromAddress() {
  return (
    process.env.EMAIL_FROM ||
    process.env.AUTH_EMAIL_FROM ||
    `${SITE_NAME} <onboarding@resend.dev>`
  );
}

export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  idempotencyKey?: string;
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

  const { error } = await client.emails.send(
    {
      from: fromAddress(),
      to: Array.isArray(opts.to) ? opts.to : [opts.to],
      subject: opts.subject,
      text: opts.text,
      ...(opts.html ? { html: opts.html } : {}),
    },
    opts.idempotencyKey
      ? { idempotencyKey: opts.idempotencyKey }
      : undefined,
  );

  if (error) {
    console.error("[email] Resend error", error);
  }
}
