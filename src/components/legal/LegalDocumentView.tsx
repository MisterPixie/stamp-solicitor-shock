import type { LegalDocumentMeta } from "@/lib/legal";
import { LegalInlineText } from "./LegalInlineText";

export function LegalDocumentView({ doc }: { doc: LegalDocumentMeta }) {
  return (
    <article className="legal-article">
      <header className="legal-article-header">
        <p className="legal-kicker">Legal</p>
        <h1 className="legal-title">{doc.title}</h1>
        <p className="legal-summary">{doc.summary}</p>
        <p className="legal-effective">Effective {doc.effectiveDate}</p>
      </header>

      <div className="legal-body">
        {doc.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="legal-section"
            aria-labelledby={`legal-${section.id}`}
          >
            <h2 id={`legal-${section.id}`}>{section.title}</h2>
            {section.blocks.map((block, blockIndex) => {
              if (block.type === "p") {
                return (
                  <p key={blockIndex}>
                    <LegalInlineText parts={block.parts} />
                  </p>
                );
              }
              if (block.type === "callout") {
                return (
                  <aside key={blockIndex} className="legal-callout" role="note">
                    <LegalInlineText parts={block.parts} />
                  </aside>
                );
              }
              return (
                <ul key={blockIndex}>
                  {block.items.map((item, itemIndex) => (
                    <li key={itemIndex}>
                      <LegalInlineText parts={item} />
                    </li>
                  ))}
                </ul>
              );
            })}
          </section>
        ))}
      </div>
    </article>
  );
}
