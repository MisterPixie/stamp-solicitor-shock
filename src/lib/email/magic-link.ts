import { SITE_NAME } from "@/lib/site";
import { renderEmail } from "@/lib/email/render";
import { MagicLinkEmail } from "@/lib/email/templates/magic-link";

/** Magic-link lifetime — short TTL; Auth.js stores SHA-256(token+secret), not the raw token. */
export const MAGIC_LINK_MAX_AGE_SECONDS = 15 * 60;

type MagicLinkSendParams = {
  identifier: string;
  url: string;
  provider: {
    apiKey?: string;
    from?: string;
    maxAge?: number;
  };
};

/**
 * Auth.js / Resend provider hook: branded HTML magic-link mail with plain text.
 */
export async function sendMagicLinkVerificationRequest(
  params: MagicLinkSendParams,
) {
  const { identifier: to, provider, url } = params;
  const { host } = new URL(url);
  const expiresInMinutes = Math.max(
    1,
    Math.round((provider.maxAge ?? MAGIC_LINK_MAX_AGE_SECONDS) / 60),
  );

  const { html, text } = await renderEmail(
    MagicLinkEmail({ url, host, expiresInMinutes }),
  );

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${provider.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: provider.from,
      to,
      subject: `Sign in to ${SITE_NAME}`,
      html,
      text,
    }),
  });

  if (!res.ok) {
    throw new Error("Resend error: " + JSON.stringify(await res.json()));
  }
}
