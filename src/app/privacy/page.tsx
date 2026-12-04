import type { Metadata } from "next";
import { LegalDocumentView, LegalLayout } from "@/components/legal";
import { getLegalDoc } from "@/lib/legal";
import { SITE_URL } from "@/lib/site";

const doc = getLegalDoc("privacy");

export const metadata: Metadata = {
  title: doc.title,
  description: doc.summary,
  alternates: { canonical: doc.path },
  openGraph: {
    title: doc.title,
    description: doc.summary,
    url: `${SITE_URL}${doc.path}`,
    type: "article",
  },
};

export default function PrivacyPage() {
  return (
    <LegalLayout activeId="privacy">
      <LegalDocumentView doc={doc} />
    </LegalLayout>
  );
}
