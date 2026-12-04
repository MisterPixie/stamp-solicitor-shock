import { asc, eq } from "drizzle-orm";
import { getDb, firms } from "@/db";
import type { FirmVerificationStatus } from "@/db/schema/firms";
import { sendFirmVerifiedNotice } from "@/lib/email/notify";

export async function listFirmsForAdmin(status?: FirmVerificationStatus) {
  const db = getDb();
  const rows = await db.select().from(firms).orderBy(asc(firms.createdAt));
  if (!status) return rows;
  return rows.filter((row) => row.verificationStatus === status);
}

export async function setFirmVerification(opts: {
  firmId: string;
  status: "approved" | "rejected";
  verifiedBy: string;
  notes?: string | null;
}): Promise<
  | { ok: true; firmId: string; status: "approved" | "rejected" }
  | { ok: false; error: string; status: number }
> {
  const db = getDb();
  const [firm] = await db
    .select()
    .from(firms)
    .where(eq(firms.id, opts.firmId))
    .limit(1);

  if (!firm) {
    return { ok: false, error: "Firm not found.", status: 404 };
  }

  const now = new Date();
  const notes =
    opts.notes?.trim() ||
    firm.verificationNotes ||
    null;

  await db
    .update(firms)
    .set({
      verificationStatus: opts.status,
      verifiedAt: now,
      verifiedBy: opts.verifiedBy,
      verificationNotes: notes,
      updatedAt: now,
    })
    .where(eq(firms.id, opts.firmId));

  if (opts.status === "approved" && firm.workEmail) {
    await sendFirmVerifiedNotice({
      to: firm.workEmail,
      firmName: firm.name,
    });
  }

  return { ok: true, firmId: firm.id, status: opts.status };
}
