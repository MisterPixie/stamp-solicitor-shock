/**
 * Optional Companies House lookup.
 *
 * Not wired by default — set COMPANIES_HOUSE_API_KEY to enable a live
 * profile fetch against the public REST API. Without the key this module
 * returns `{ configured: false }` and callers should only store the number.
 *
 * Docs: https://developer.company-information.service.gov.uk/
 */

export type CompaniesHouseLookup =
  | { configured: false }
  | {
      configured: true;
      ok: true;
      companyNumber: string;
      companyName: string;
      companyStatus: string | null;
    }
  | {
      configured: true;
      ok: false;
      error: string;
      status?: number;
    };

export function isCompaniesHouseLookupConfigured() {
  return Boolean(process.env.COMPANIES_HOUSE_API_KEY?.trim());
}

export async function lookupCompaniesHouse(
  companyNumber: string,
): Promise<CompaniesHouseLookup> {
  const key = process.env.COMPANIES_HOUSE_API_KEY?.trim();
  if (!key) return { configured: false };

  const number = companyNumber.replace(/[\s-]/g, "").toUpperCase();
  const auth = Buffer.from(`${key}:`).toString("base64");

  try {
    const res = await fetch(
      `https://api.company-information.service.gov.uk/company/${encodeURIComponent(number)}`,
      {
        headers: {
          Authorization: `Basic ${auth}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8_000),
      },
    );

    if (res.status === 404) {
      return {
        configured: true,
        ok: false,
        error: "No company found for that Companies House number.",
        status: 404,
      };
    }
    if (!res.ok) {
      return {
        configured: true,
        ok: false,
        error: `Companies House lookup failed (${res.status}).`,
        status: res.status,
      };
    }

    const body = (await res.json()) as {
      company_number?: string;
      company_name?: string;
      company_status?: string;
    };

    return {
      configured: true,
      ok: true,
      companyNumber: body.company_number ?? number,
      companyName: body.company_name ?? "",
      companyStatus: body.company_status ?? null,
    };
  } catch (err) {
    console.error("[companies-house] lookup error", err);
    return {
      configured: true,
      ok: false,
      error: "Companies House lookup timed out or failed.",
    };
  }
}
