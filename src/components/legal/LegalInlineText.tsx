import Link from "next/link";
import type { LegalInline } from "@/lib/legal";

export function LegalInlineText({ parts }: { parts: LegalInline[] }) {
  return (
    <>
      {parts.map((part, index) => {
        if (typeof part === "string") {
          return <span key={index}>{part}</span>;
        }
        const external = part.href.startsWith("http");
        if (external) {
          return (
            <a
              key={index}
              href={part.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {part.label}
            </a>
          );
        }
        return (
          <Link key={index} href={part.href}>
            {part.label}
          </Link>
        );
      })}
    </>
  );
}
