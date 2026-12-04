import type { FirmRegulatorType } from "@/db/schema/firms";
import { emailDomain, isFreeMailerDomain } from "./free-mailers";
import { parseRegionsServed, type UkRegionId } from "./regions";

export type FirmApplicationInput = {
  legalName: string;
  kind: "conveyancer" | "solicitor" | "broker" | "both";
  companiesHouseNumber?: string;
  regulatorType?: FirmRegulatorType | "";
  regulatorNumber?: string;
  workEmail: string;
  phone: string;
  website?: string;
  regionsServed: unknown;
};

export type ValidFirmApplication = {
  legalName: string;
  kind: "conveyancer" | "solicitor" | "broker" | "both";
  companiesHouseNumber: string | null;
  regulatorType: FirmRegulatorType | null;
  regulatorNumber: string | null;
  workEmail: string;
  workEmailDomain: string;
  workEmailIsFreeMailer: boolean;
  phone: string;
  website: string | null;
  regionsServed: UkRegionId[];
};

const KINDS = new Set(["conveyancer", "solicitor", "broker", "both"]);
const REGULATORS = new Set(["sra", "clc", "other"]);

function clean(value: unknown, max: number): string {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

function asOptionalUrl(value: unknown): string | null {
  const raw = clean(value, 300);
  if (!raw) return null;
  try {
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const url = new URL(withProto);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Companies House numbers are 8 chars (digits or 2-letter prefix + 6 digits). */
export function normalizeCompaniesHouseNumber(raw: string): string | null {
  const cleaned = raw.replace(/[\s-]/g, "").toUpperCase();
  if (!cleaned) return null;
  if (/^\d{8}$/.test(cleaned)) return cleaned;
  if (/^[A-Z]{2}\d{6}$/.test(cleaned)) return cleaned;
  return null;
}

export function normalizeRegulatorNumber(raw: string): string | null {
  const cleaned = raw.replace(/\s+/g, "").toUpperCase();
  if (!cleaned) return null;
  if (cleaned.length < 4 || cleaned.length > 32) return null;
  if (!/^[A-Z0-9/-]+$/.test(cleaned)) return null;
  return cleaned;
}

export function validateFirmApplication(
  input: FirmApplicationInput,
):
  | { ok: true; data: ValidFirmApplication }
  | { ok: false; error: string } {
  const legalName = clean(input.legalName, 160);
  if (legalName.length < 2) {
    return { ok: false, error: "Enter the firm’s legal name." };
  }

  const kind = clean(input.kind, 32) as FirmApplicationInput["kind"];
  if (!KINDS.has(kind)) {
    return { ok: false, error: "Choose a firm type." };
  }

  const workEmail = clean(input.workEmail, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
    return { ok: false, error: "Enter a valid work email." };
  }
  const domain = emailDomain(workEmail);
  if (!domain) {
    return { ok: false, error: "Enter a valid work email." };
  }

  const phone = clean(input.phone, 40);
  if (phone.length < 7) {
    return { ok: false, error: "Enter a contact phone number." };
  }

  const regionsServed = parseRegionsServed(input.regionsServed);
  if (regionsServed.length === 0) {
    return { ok: false, error: "Select at least one region you serve." };
  }

  const chRaw = clean(input.companiesHouseNumber ?? "", 20);
  const companiesHouseNumber = chRaw
    ? normalizeCompaniesHouseNumber(chRaw)
    : null;
  if (chRaw && !companiesHouseNumber) {
    return {
      ok: false,
      error: "Companies House number should be 8 characters (e.g. 12345678 or OC123456).",
    };
  }

  const regulatorTypeRaw = clean(input.regulatorType ?? "", 16);
  const regulatorType =
    regulatorTypeRaw && REGULATORS.has(regulatorTypeRaw)
      ? (regulatorTypeRaw as FirmRegulatorType)
      : null;
  const regRaw = clean(input.regulatorNumber ?? "", 40);
  const regulatorNumber = regRaw ? normalizeRegulatorNumber(regRaw) : null;
  if (regRaw && !regulatorNumber) {
    return { ok: false, error: "Enter a valid regulator number." };
  }
  if (regulatorType && !regulatorNumber) {
    return { ok: false, error: "Enter the regulator number for the type you selected." };
  }
  if (regulatorNumber && !regulatorType) {
    return { ok: false, error: "Select SRA, CLC, or Other for the regulator number." };
  }

  if (!companiesHouseNumber && !regulatorNumber) {
    return {
      ok: false,
      error: "Provide a Companies House number and/or an SRA / CLC / other regulator number.",
    };
  }

  const website = asOptionalUrl(input.website);
  if (input.website && String(input.website).trim() && !website) {
    return { ok: false, error: "Enter a valid website URL." };
  }

  return {
    ok: true,
    data: {
      legalName,
      kind,
      companiesHouseNumber,
      regulatorType,
      regulatorNumber,
      workEmail,
      workEmailDomain: domain,
      workEmailIsFreeMailer: isFreeMailerDomain(domain),
      phone,
      website,
      regionsServed,
    },
  };
}
