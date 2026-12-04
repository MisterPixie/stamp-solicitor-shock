import { LEGAL_COMPANY } from "./company";
import { SITE_NAME } from "@/lib/site";
import { LEGAL_PATHS } from "./paths";
import {
  callout,
  link,
  p,
  ul,
  type LegalDocumentMeta,
} from "./types";

const c = LEGAL_COMPANY;

export const ACCEPTABLE_USE_DOC: LegalDocumentMeta = {
  id: "acceptable-use",
  title: "Acceptable Use Policy",
  summary: `What you may and may not do on ${SITE_NAME} — calculator, leads, magic links, and partner marketplace behaviour.`,
  path: LEGAL_PATHS.acceptableUse,
  effectiveDate: "4 December 2026",
  sections: [
    {
      id: "purpose",
      title: "1. Purpose",
      blocks: [
        p(
          "This Acceptable Use Policy (“AUP”) sits alongside our ",
          link(LEGAL_PATHS.terms, "Terms of Service"),
          " and ",
          link(LEGAL_PATHS.privacy, "Privacy Policy"),
          ". It applies to everyone using ",
          c.productName,
          " — buyers, partner firms, and visitors.",
        ),
        callout(
          "Draft AUP for ",
          c.operatorName,
          ". Operator details are env-configurable. Not solicitor-reviewed legal advice — obtain a lawyer’s review before commercial reliance.",
        ),
      ],
    },
    {
      id: "allowed",
      title: "2. Allowed use",
      blocks: [
        ul(
          [
            "Run calculator scenarios for personal planning or bona fide professional illustration.",
          ],
          [
            "Submit accurate lead details for genuine conveyancing or mortgage-broker quote interest.",
          ],
          [
            "Use magic-link sign-in only for accounts you are authorised to access.",
          ],
          [
            "Partner firms: browse anonymised leads, request contact in good faith, and use revealed details solely to quote or discuss that buyer’s deal.",
          ],
        ),
      ],
    },
    {
      id: "prohibited",
      title: "3. Prohibited use",
      blocks: [
        p("You must not:"),
        ul(
          [
            "Present calculator estimates as formal tax, legal, or mortgage advice, or as a guaranteed quote.",
          ],
          [
            "Submit false, impersonated, or spam leads; harvest firms; or use the marketplace for unrelated marketing.",
          ],
          [
            "Attempt to obtain buyer contact details without approval, scrape the marketplace, or circumvent anonymisation.",
          ],
          [
            "Share magic links, seat credentials, or firm access with unauthorised people.",
          ],
          [
            "Abuse Stripe billing (e.g. fraudulent chargebacks without basis) or create firms solely to evade seat limits.",
          ],
          [
            "Probe, overload, or attack the Service; reverse engineer except where UK law allows; or introduce malware.",
          ],
          [
            "Upload unlawful, discriminatory, or harassing content; or use revealed contacts for purposes unrelated to the listed deal.",
          ],
          [
            "Violate UK law, including data protection, PECR, or FCA rules applicable to your regulated activities.",
          ],
        ),
      ],
    },
    {
      id: "partners",
      title: "4. Partner firm standards",
      blocks: [
        ul(
          [
            "Only appropriately authorised staff should hold seats. Remove leavers promptly.",
          ],
          [
            "Do not cold-contact buyers whose details you obtained through the Service for unrelated products without a lawful basis and, where required, consent.",
          ],
          [
            "Keep client communications professional and compliant with your regulatory body (e.g. SRA) and, where relevant, FCA permissions.",
          ],
          [
            "Report suspected marketplace abuse to ",
            c.contactEmail,
            ".",
          ],
        ),
      ],
    },
    {
      id: "enforcement",
      title: "5. Enforcement",
      blocks: [
        p(
          "We may investigate suspected breaches and suspend or terminate access, remove leads, or contact affected users. Serious abuse may be reported to authorities or regulators.",
        ),
        p(
          "Limitation of liability and governing law are set out in the ",
          link(LEGAL_PATHS.terms, "Terms of Service"),
          ". Contact: ",
          c.contactEmail,
          " (attn: ",
          c.projectContact,
          "). Site: ",
          link(c.siteUrl, c.siteUrl.replace(/^https?:\/\//, "")),
          ".",
        ),
      ],
    },
  ],
};
