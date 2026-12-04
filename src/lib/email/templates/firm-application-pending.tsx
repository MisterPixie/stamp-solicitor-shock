import { SITE_NAME } from "@/lib/site";
import {
  BrandEmailLayout,
  emailCtaButton,
  emailDetailRow,
  emailMutedNote,
  emailParagraph,
} from "./layout";

export type FirmApplicationPendingEmailProps = {
  /** Admin review vs applicant acknowledgement. */
  audience: "admin" | "applicant";
  firmName: string;
  reviewUrl: string;
  workEmail?: string;
  phone?: string;
  companiesHouseNumber?: string | null;
  companiesHouseHint?: string | null;
  regulatorType?: string | null;
  regulatorNumber?: string | null;
  workEmailIsFreeMailer?: boolean;
  firmId?: string;
  pendingUrl?: string;
};

export function FirmApplicationPendingEmail({
  audience,
  firmName,
  reviewUrl,
  workEmail,
  phone,
  companiesHouseNumber,
  companiesHouseHint,
  regulatorType,
  regulatorNumber,
  workEmailIsFreeMailer,
  firmId,
  pendingUrl,
}: FirmApplicationPendingEmailProps) {
  const isAdmin = audience === "admin";

  return (
    <BrandEmailLayout
      preview={
        isAdmin
          ? `Firm application pending — ${firmName}`
          : `Application received — ${firmName}`
      }
      heading={
        isAdmin ? "Firm application pending review" : "We’ve received your application"
      }
    >
      {isAdmin
        ? emailParagraph(
            <>
              A new conveyancer/solicitor firm applied for partner access on{" "}
              {SITE_NAME}.
            </>,
          )
        : emailParagraph(
            <>
              Thanks — <strong>{firmName}</strong> is now pending verification
              on {SITE_NAME}. We’ll email you when the firm is approved.
            </>,
          )}

      {emailDetailRow("Firm", firmName)}
      {workEmail
        ? emailDetailRow(
            "Work email",
            workEmailIsFreeMailer
              ? `${workEmail} (free mailer — review carefully)`
              : workEmail,
          )
        : null}
      {phone ? emailDetailRow("Phone", phone) : null}
      {companiesHouseNumber
        ? emailDetailRow("Companies House", companiesHouseNumber)
        : null}
      {companiesHouseHint
        ? emailDetailRow("CH hint", companiesHouseHint)
        : null}
      {regulatorType || regulatorNumber
        ? emailDetailRow(
            "Regulator",
            `${regulatorType || "—"} ${regulatorNumber || ""}`.trim(),
          )
        : null}
      {isAdmin && firmId ? emailDetailRow("Firm id", firmId) : null}

      {emailCtaButton(
        isAdmin ? reviewUrl : pendingUrl || reviewUrl,
        isAdmin ? "Review / approve firms" : "Check application status",
      )}

      {!isAdmin
        ? emailMutedNote(
            <>
              Billing and lead browse stay locked until verification is
              approved.
            </>,
          )
        : null}
    </BrandEmailLayout>
  );
}

FirmApplicationPendingEmail.PreviewProps = {
  audience: "applicant",
  firmName: "Northbridge Conveyancing",
  reviewUrl: "https://cashbeforekeys.co.uk/admin/firms",
  pendingUrl: "https://cashbeforekeys.co.uk/partner/pending",
  workEmail: "partner@northbridge.example",
  phone: "020 7946 0000",
  companiesHouseNumber: "12345678",
  regulatorType: "SRA",
  regulatorNumber: "567890",
} satisfies FirmApplicationPendingEmailProps;
