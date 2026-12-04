import { SITE_NAME } from "@/lib/site";
import {
  BrandEmailLayout,
  emailCtaButton,
  emailDetailRow,
  emailMutedNote,
  emailParagraph,
} from "./layout";

export type ContactDecisionEmailProps = {
  decision: "approved" | "declined";
  firmName: string;
  leadUrl: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string | null;
  postcode?: string;
};

export function ContactDecisionEmail({
  decision,
  firmName,
  leadUrl,
  buyerName,
  buyerEmail,
  buyerPhone,
  postcode,
}: ContactDecisionEmailProps) {
  const approved = decision === "approved";

  return (
    <BrandEmailLayout
      preview={
        approved
          ? `Contact approved — ${buyerName ?? "buyer"}`
          : `Contact declined — ${firmName}`
      }
      heading={
        approved ? "Buyer approved contact" : "Buyer declined contact"
      }
    >
      {approved
        ? emailParagraph(
            <>
              Good news — the buyer approved <strong>{firmName}</strong> on{" "}
              {SITE_NAME}. You can now reach out using the details below.
            </>,
          )
        : emailParagraph(
            <>
              The buyer declined <strong>{firmName}</strong>&apos;s request for
              contact details. No buyer email or phone was shared.
            </>,
          )}
      {approved ? (
        <>
          {buyerName ? emailDetailRow("Name", buyerName) : null}
          {buyerEmail ? emailDetailRow("Email", buyerEmail) : null}
          {emailDetailRow("Phone", buyerPhone || "(not provided)")}
          {postcode ? emailDetailRow("Postcode", postcode) : null}
        </>
      ) : (
        emailMutedNote(
          <>
            You can keep browsing anonymised leads. Only approved requests
            unlock contact details.
          </>,
        )
      )}
      {emailCtaButton(
        leadUrl,
        approved ? "Open lead in partner portal" : "Back to partner leads",
      )}
    </BrandEmailLayout>
  );
}

ContactDecisionEmail.PreviewProps = {
  decision: "approved",
  firmName: "Northbridge Conveyancing",
  leadUrl: "https://cashbeforekeys.co.uk/partner/leads/lead_preview",
  buyerName: "Alex Buyer",
  buyerEmail: "alex@example.com",
  buyerPhone: "07700 900123",
  postcode: "SW1A 1AA",
} satisfies ContactDecisionEmailProps;
