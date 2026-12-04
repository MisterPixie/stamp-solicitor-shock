import { SITE_NAME } from "@/lib/site";
import {
  BrandEmailLayout,
  emailCtaButton,
  emailMutedNote,
  emailParagraph,
} from "./layout";

export type ContactRequestEmailProps = {
  buyerFirstName: string;
  firmName: string;
  inboxUrl: string;
};

export function ContactRequestEmail({
  buyerFirstName,
  firmName,
  inboxUrl,
}: ContactRequestEmailProps) {
  return (
    <BrandEmailLayout
      preview={`${firmName} wants to contact you`}
      heading={`${firmName} requested your details`}
    >
      {emailParagraph(<>Hi {buyerFirstName},</>)}
      {emailParagraph(
        <>
          <strong>{firmName}</strong> asked for access to your contact details
          on a quote lead you listed with {SITE_NAME}.
        </>,
      )}
      {emailParagraph(
        <>
          Nothing is shared until you approve. Open your inbox to approve or
          decline this firm.
        </>,
      )}
      {emailCtaButton(inboxUrl, "Review in your inbox")}
      {emailMutedNote(
        <>We never share your email or phone until you approve a firm.</>,
      )}
    </BrandEmailLayout>
  );
}

ContactRequestEmail.PreviewProps = {
  buyerFirstName: "Alex",
  firmName: "Northbridge Conveyancing",
  inboxUrl: "https://cashbeforekeys.co.uk/login?callbackUrl=/inbox",
} satisfies ContactRequestEmailProps;
