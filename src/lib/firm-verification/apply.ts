import { eq } from "drizzle-orm";
import { getDb, firms, firmMembers, users } from "@/db";
import { sendFirmApplicationNotice } from "@/lib/email/notify";
import { lookupCompaniesHouse } from "./companies-house";
import { serializeRegions } from "./regions";
import { uniqueFirmSlug } from "./slug";
import {
  validateFirmApplication,
  type FirmApplicationInput,
  type ValidFirmApplication,
} from "./validate";

export type ApplyFirmResult =
  | {
      ok: true;
      firmId: string;
      slug: string;
      verificationStatus: "pending";
      workEmailIsFreeMailer: boolean;
      companiesHouseHint: string | null;
    }
  | { ok: false; error: string; status: number };

async function upsertPartnerUser(email: string, userId?: string | null) {
  const db = getDb();

  if (userId) {
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (existing) {
      if (existing.role !== "partner") {
        await db
          .update(users)
          .set({ role: "partner" })
          .where(eq(users.id, existing.id));
      }
      return existing;
    }
  }

  let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    [user] = await db
      .insert(users)
      .values({ email, name: null, role: "partner" })
      .returning();
  } else if (user.role !== "partner") {
    await db.update(users).set({ role: "partner" }).where(eq(users.id, user.id));
  }
  return user;
}

async function maybeCompaniesHouseHint(data: ValidFirmApplication) {
  if (!data.companiesHouseNumber) return null;
  const lookup = await lookupCompaniesHouse(data.companiesHouseNumber);
  if (!lookup.configured) return null;
  if (!lookup.ok) return lookup.error;
  return `${lookup.companyName} (${lookup.companyStatus ?? "status unknown"})`;
}

/**
 * Create a pending firm application and owner seat.
 * Rejects if the user already belongs to a firm.
 */
export async function applyForFirm(opts: {
  input: FirmApplicationInput;
  userId?: string | null;
}): Promise<ApplyFirmResult> {
  const validated = validateFirmApplication(opts.input);
  if (!validated.ok) {
    return { ok: false, error: validated.error, status: 400 };
  }
  const data = validated.data;
  const db = getDb();

  const user = await upsertPartnerUser(data.workEmail, opts.userId);

  const [existingMembership] = await db
    .select()
    .from(firmMembers)
    .where(eq(firmMembers.userId, user.id))
    .limit(1);
  if (existingMembership) {
    return {
      ok: false,
      error: "This account is already linked to a firm.",
      status: 409,
    };
  }

  const slug = await uniqueFirmSlug(data.legalName, async (candidate) => {
    const [row] = await db
      .select({ id: firms.id })
      .from(firms)
      .where(eq(firms.slug, candidate))
      .limit(1);
    return Boolean(row);
  });

  const companiesHouseHint = await maybeCompaniesHouseHint(data);
  const now = new Date();

  const [firm] = await db
    .insert(firms)
    .values({
      name: data.legalName,
      slug,
      kind: data.kind,
      website: data.website,
      phone: data.phone,
      regionsServed: serializeRegions(data.regionsServed),
      companiesHouseNumber: data.companiesHouseNumber,
      regulatorType: data.regulatorType,
      regulatorNumber: data.regulatorNumber,
      workEmail: data.workEmail,
      workEmailDomain: data.workEmailDomain,
      workEmailIsFreeMailer: data.workEmailIsFreeMailer,
      verificationStatus: "pending",
      verificationNotes: companiesHouseHint,
      appliedAt: now,
      seatLimit: 1,
      updatedAt: now,
    })
    .returning();

  await db.insert(firmMembers).values({
    firmId: firm.id,
    userId: user.id,
    role: "owner",
  });

  await sendFirmApplicationNotice({
    firmId: firm.id,
    firmName: firm.name,
    workEmail: data.workEmail,
    workEmailIsFreeMailer: data.workEmailIsFreeMailer,
    companiesHouseNumber: data.companiesHouseNumber,
    regulatorType: data.regulatorType,
    regulatorNumber: data.regulatorNumber,
    phone: data.phone,
    companiesHouseHint,
  });

  return {
    ok: true,
    firmId: firm.id,
    slug: firm.slug,
    verificationStatus: "pending",
    workEmailIsFreeMailer: data.workEmailIsFreeMailer,
    companiesHouseHint,
  };
}
