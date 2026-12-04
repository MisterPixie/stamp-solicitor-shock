import { desc, eq } from "drizzle-orm";
import { getDb, contactRequests, dataSubjectRequests, firms, users } from "@/db";
import { listBuyerLeads, type BuyerIdentity } from "./ownership";
import {
  buildBuyerExportPayload,
  type BuyerDataExport,
} from "./export-payload";
import { buildExportSections, sectionSummary } from "./export-sections";
import { exportZipFilename } from "./export-format";
import { zipExportSections, type BuyerExportArchive } from "./export-zip";

export type { BuyerDataExport, BuyerExportArchive };
export { buildBuyerExportPayload };

/** Load + decrypt buyer data and pack a human-friendly Excel ZIP (server-only). */
export async function exportBuyerData(
  opts: BuyerIdentity & { userId: string },
): Promise<BuyerExportArchive> {
  const db = getDb();
  const email = opts.email.trim().toLowerCase();

  const [profile] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      emailVerified: users.emailVerified,
      deletionRequestedAt: users.deletionRequestedAt,
    })
    .from(users)
    .where(eq(users.id, opts.userId))
    .limit(1);

  const buyerLeads = await listBuyerLeads(opts);
  const leadRows = [];

  for (const lead of buyerLeads) {
    const reqs = await db
      .select({
        id: contactRequests.id,
        firmId: contactRequests.firmId,
        firmName: firms.name,
        firmKind: firms.kind,
        status: contactRequests.status,
        message: contactRequests.message,
        createdAt: contactRequests.createdAt,
        resolvedAt: contactRequests.resolvedAt,
      })
      .from(contactRequests)
      .innerJoin(firms, eq(contactRequests.firmId, firms.id))
      .where(eq(contactRequests.leadId, lead.id))
      .orderBy(desc(contactRequests.createdAt));

    leadRows.push({
      ...lead,
      contactRequests: reqs,
    });
  }

  const priorRequests = await db
    .select({
      id: dataSubjectRequests.id,
      type: dataSubjectRequests.type,
      status: dataSubjectRequests.status,
      notes: dataSubjectRequests.notes,
      createdAt: dataSubjectRequests.createdAt,
      processedAt: dataSubjectRequests.processedAt,
    })
    .from(dataSubjectRequests)
    .where(eq(dataSubjectRequests.email, email))
    .orderBy(desc(dataSubjectRequests.createdAt));

  const payload = buildBuyerExportPayload({
    profile: {
      id: profile?.id ?? opts.userId,
      email: profile?.email ?? email,
      name: profile?.name ?? null,
      role: profile?.role ?? "buyer",
      emailVerified: profile?.emailVerified ?? null,
      deletionRequestedAt: profile?.deletionRequestedAt ?? null,
    },
    leadRows,
    priorRequests,
  });

  const sections = buildExportSections(payload);
  const archive = await zipExportSections(
    sections,
    exportZipFilename(payload.exportedAt),
  );

  await db.insert(dataSubjectRequests).values({
    userId: opts.userId,
    email,
    type: "export",
    status: "completed",
    notes: `Excel ZIP export (${sectionSummary(sections)}).`,
    processedAt: new Date(),
  });

  return archive;
}
