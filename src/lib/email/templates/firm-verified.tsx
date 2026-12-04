import { SITE_NAME } from "@/lib/site";
import {
  BrandEmailLayout,
  emailCtaButton,
  emailParagraph,
} from "./layout";

export type FirmVerifiedEmailProps = {
  firmName: string;
  partnerLoginUrl: string;
};

export function FirmVerifiedEmail({
  firmName,
  partnerLoginUrl,
}: FirmVerifiedEmailProps) {
  return (
    <BrandEmailLayout
      preview={`${firmName} is verified — partner access unlocked`}
      heading="Your firm is verified"
    >
      {emailParagraph(
        <>
          <strong>{firmName}</strong> has been verified on {SITE_NAME}.
        </>,
      )}
      {emailParagraph(
        <>
          You can now subscribe, invite seats, and browse anonymised leads in
          the partner portal.
        </>,
      )}
      {emailCtaButton(partnerLoginUrl, "Open partner portal")}
    </BrandEmailLayout>
  );
}

FirmVerifiedEmail.PreviewProps = {
  firmName: "Northbridge Conveyancing",
  partnerLoginUrl: "https://cashbeforekeys.co.uk/partner/login",
} satisfies FirmVerifiedEmailProps;
