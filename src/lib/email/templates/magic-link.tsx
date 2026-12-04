import { Link, Text } from "react-email";
import { SITE_NAME } from "@/lib/site";
import { EMAIL_BRAND as c } from "@/lib/email/brand";
import {
  BrandEmailLayout,
  emailCtaButton,
  emailMutedNote,
  emailParagraph,
} from "./layout";

export type MagicLinkEmailProps = {
  url: string;
  host: string;
  /** Minutes until the link expires (Auth.js maxAge). */
  expiresInMinutes?: number;
};

export function MagicLinkEmail({
  url,
  host,
  expiresInMinutes = 15,
}: MagicLinkEmailProps) {
  return (
    <BrandEmailLayout
      preview={`Sign in to ${SITE_NAME}`}
      heading="Your sign-in link"
      footerNote="If you didn’t request this email, you can ignore it — no account changes were made."
    >
      {emailParagraph(
        <>
          Use this one-time link to sign in to <strong>{SITE_NAME}</strong> on{" "}
          <strong>{host}</strong>. It expires in about {expiresInMinutes}{" "}
          minutes.
        </>,
      )}
      {emailCtaButton(url, "Sign in securely")}
      {emailMutedNote(
        <>
          Button not working? Paste this URL into your browser:
          <br />
          <Link
            href={url}
            style={{ color: c.teal, wordBreak: "break-all" as const }}
          >
            {url}
          </Link>
        </>,
      )}
      <Text
        style={{
          margin: "16px 0 0",
          fontSize: "13px",
          lineHeight: "1.5",
          color: c.muted,
        }}
      >
        For your security, don’t forward this email. Anyone with the link can
        sign in as you.
      </Text>
    </BrandEmailLayout>
  );
}

MagicLinkEmail.PreviewProps = {
  url: "https://cashbeforekeys.co.uk/api/auth/callback/resend?token=preview",
  host: "cashbeforekeys.co.uk",
  expiresInMinutes: 15,
} satisfies MagicLinkEmailProps;
