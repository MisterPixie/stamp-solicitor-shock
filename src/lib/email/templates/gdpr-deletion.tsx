import { Link } from "react-email";
import { SITE_NAME } from "@/lib/site";
import { EMAIL_BRAND as c } from "@/lib/email/brand";
import {
  BrandEmailLayout,
  emailCtaButton,
  emailDetailRow,
  emailMutedNote,
  emailParagraph,
} from "./layout";

export type GdprDeletionEmailProps = {
  leadsMarked: number;
  purgeAfterDays: number;
  policyUrl: string;
  dataRightsUrl: string;
};

export function GdprDeletionEmail({
  leadsMarked,
  purgeAfterDays,
  policyUrl,
  dataRightsUrl,
}: GdprDeletionEmailProps) {
  return (
    <BrandEmailLayout
      preview="We received your data deletion request"
      heading="Deletion request received"
      footerNote="If you did not make this request, contact us immediately via the privacy email on our GDPR page."
    >
      {emailParagraph(
        <>
          We have received your request to delete personal data held by{" "}
          {SITE_NAME}.
        </>,
      )}
      {emailDetailRow(
        "Marketplace leads marked for deletion",
        String(leadsMarked),
      )}
      {emailDetailRow(
        "Target purge window",
        `about ${purgeAfterDays} days for marketplace contact data`,
      )}
      {emailMutedNote(
        <>
          Some records may be retained where the law requires it (for example
          billing/tax records for partner firms, or limited dispute / security
          logs). Details are in our GDPR / data rights policy.
        </>,
      )}
      {emailCtaButton(dataRightsUrl, "Open your data rights page")}
      {emailMutedNote(
        <>
          Full policy:{" "}
          <Link href={policyUrl} style={{ color: c.teal }}>
            {policyUrl}
          </Link>
        </>,
      )}
    </BrandEmailLayout>
  );
}

GdprDeletionEmail.PreviewProps = {
  leadsMarked: 2,
  purgeAfterDays: 30,
  policyUrl: "https://cashbeforekeys.co.uk/gdpr",
  dataRightsUrl: "https://cashbeforekeys.co.uk/login?callbackUrl=/account/data",
} satisfies GdprDeletionEmailProps;
