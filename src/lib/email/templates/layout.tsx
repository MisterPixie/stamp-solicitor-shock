import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "react-email";
import type { ReactNode } from "react";
import {
  EMAIL_BODY_FONTS,
  EMAIL_BRAND as c,
  EMAIL_FONTS,
} from "@/lib/email/brand";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export type BrandEmailLayoutProps = {
  preview: string;
  heading: string;
  children: ReactNode;
  /** Optional footer note under the sign-off */
  footerNote?: string;
};

/**
 * Shared Cash Before Keys email chrome: lime accent bar, teal wordmark,
 * paper background, single content column.
 */
export function BrandEmailLayout({
  preview,
  heading,
  children,
  footerNote,
}: BrandEmailLayoutProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          margin: 0,
          padding: "24px 12px",
          backgroundColor: c.paper,
          backgroundImage: `radial-gradient(900px 400px at 0% 0%, rgba(15,110,104,0.14), transparent 55%), radial-gradient(700px 360px at 100% 0%, rgba(184,240,0,0.14), transparent 50%)`,
          fontFamily: EMAIL_BODY_FONTS,
          color: c.ink,
        }}
      >
        <Container
          style={{
            maxWidth: "560px",
            margin: "0 auto",
            backgroundColor: c.card,
            border: `1px solid ${c.line}`,
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          <Section
            style={{
              backgroundColor: c.ink,
              padding: "0",
            }}
          >
            <div
              style={{
                height: "6px",
                backgroundColor: c.shock,
                lineHeight: "6px",
                fontSize: "6px",
              }}
            >
              &nbsp;
            </div>
            <Text
              style={{
                margin: 0,
                padding: "20px 28px 8px",
                fontFamily: EMAIL_FONTS,
                fontSize: "22px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: c.shock,
              }}
            >
              {SITE_NAME}
            </Text>
            <Text
              style={{
                margin: 0,
                padding: "0 28px 20px",
                fontSize: "12px",
                color: c.paperDeep,
                letterSpacing: "0.04em",
                textTransform: "uppercase" as const,
              }}
            >
              UK day-one cash · stamp duty · conveyancing
            </Text>
          </Section>

          <Section style={{ padding: "28px 28px 8px" }}>
            <Heading
              as="h1"
              style={{
                margin: "0 0 16px",
                fontFamily: EMAIL_FONTS,
                fontSize: "22px",
                lineHeight: "1.3",
                fontWeight: 700,
                color: c.tealDeep,
              }}
            >
              {heading}
            </Heading>
            {children}
          </Section>

          <Section style={{ padding: "8px 28px 28px" }}>
            <Hr
              style={{
                borderColor: c.line,
                borderTop: `1px solid ${c.line}`,
                margin: "8px 0 20px",
              }}
            />
            <Text
              style={{
                margin: "0 0 8px",
                fontSize: "14px",
                color: c.inkSoft,
              }}
            >
              — {SITE_NAME}
            </Text>
            {footerNote ? (
              <Text
                style={{
                  margin: "0 0 12px",
                  fontSize: "12px",
                  lineHeight: "1.5",
                  color: c.muted,
                }}
              >
                {footerNote}
              </Text>
            ) : null}
            <Text
              style={{
                margin: 0,
                fontSize: "12px",
                color: c.muted,
              }}
            >
              <Link href={SITE_URL} style={{ color: c.teal, textDecoration: "underline" }}>
                {SITE_URL.replace(/^https?:\/\//, "")}
              </Link>
              {" · "}
              <Link
                href={`${SITE_URL}/gdpr`}
                style={{ color: c.teal, textDecoration: "underline" }}
              >
                Privacy &amp; GDPR
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function emailParagraph(children: ReactNode) {
  return (
    <Text
      style={{
        margin: "0 0 14px",
        fontSize: "15px",
        lineHeight: "1.55",
        color: c.inkSoft,
      }}
    >
      {children}
    </Text>
  );
}

export function emailCtaButton(href: string, label: string) {
  return (
    <Section style={{ margin: "22px 0 18px", textAlign: "center" as const }}>
      <Link
        href={href}
        style={{
          display: "inline-block",
          backgroundColor: c.shock,
          color: c.shockInk,
          fontFamily: EMAIL_BODY_FONTS,
          fontSize: "15px",
          fontWeight: 700,
          textDecoration: "none",
          padding: "12px 22px",
          borderRadius: "8px",
          border: `1px solid ${c.tealDeep}`,
          boxSizing: "border-box",
        }}
      >
        {label}
      </Link>
    </Section>
  );
}

export function emailMutedNote(children: ReactNode) {
  return (
    <Text
      style={{
        margin: "0 0 12px",
        fontSize: "13px",
        lineHeight: "1.5",
        color: c.muted,
      }}
    >
      {children}
    </Text>
  );
}

export function emailDetailRow(label: string, value: string) {
  return (
    <Text
      style={{
        margin: "0 0 6px",
        fontSize: "14px",
        lineHeight: "1.5",
        color: c.inkSoft,
      }}
    >
      <span style={{ color: c.muted }}>{label}: </span>
      <strong style={{ color: c.ink, fontWeight: 600 }}>{value}</strong>
    </Text>
  );
}
