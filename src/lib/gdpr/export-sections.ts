import type { BuyerDataExport } from "./export-payload";
import {
  formatDateTime,
  formatMoneyFromPence,
  titleCaseToken,
} from "./export-format";

export type SpreadsheetSection = {
  /** Filename inside the ZIP, e.g. Profile.xlsx */
  fileName: string;
  sheetName: string;
  headers: readonly string[];
  rows: string[][];
};

function requestTypeLabel(type: string): string {
  switch (type) {
    case "export":
      return "Data download";
    case "erasure":
      return "Deletion";
    default:
      return titleCaseToken(type);
  }
}

function requestStatusLabel(status: string): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "completed":
      return "Completed";
    case "rejected":
      return "Rejected";
    default:
      return titleCaseToken(status);
  }
}

/**
 * Map decrypted domain export into subject-facing spreadsheet sections.
 * Always includes every section (empty sheets keep headers only).
 */
export function buildExportSections(
  payload: BuyerDataExport,
): SpreadsheetSection[] {
  const profileHeaders = [
    "Full name",
    "Email",
    "Account role",
    "Email verified",
    "Deletion requested",
  ] as const;

  const leadHeaders = [
    "Full name",
    "Email",
    "Phone",
    "Postcode",
    "Postcode area",
    "Interest",
    "Nation",
    "Purchase type",
    "Price band",
    "Property price",
    "Day-one estimate",
    "Summary",
    "Share link",
    "Lead status",
    "Deletion status",
    "Listed date",
    "Deletion requested",
  ] as const;

  const contactHeaders = [
    "Firm name",
    "Firm type",
    "Request status",
    "Message",
    "Lead postcode",
    "Lead interest",
    "Requested date",
    "Resolved date",
  ] as const;

  const deletionHeaders = [
    "Request type",
    "Request status",
    "Notes",
    "Submitted date",
    "Processed date",
  ] as const;

  const profileRows: string[][] = [
    [
      payload.subject.name ?? "",
      payload.subject.email ?? "",
      titleCaseToken(payload.subject.role),
      formatDateTime(payload.subject.emailVerified),
      formatDateTime(payload.subject.deletionRequestedAt),
    ],
  ];

  const leadRows: string[][] = payload.leads.map((lead) => [
    lead.contact.name,
    lead.contact.email,
    lead.contact.phone ?? "",
    lead.contact.postcode,
    lead.postcodeArea,
    titleCaseToken(lead.interest),
    titleCaseToken(lead.nation),
    titleCaseToken(lead.purchaseType),
    titleCaseToken(lead.priceBand),
    formatMoneyFromPence(lead.pricePence),
    formatMoneyFromPence(lead.dayOnePence),
    lead.summary ?? "",
    lead.shareUrl ?? "",
    titleCaseToken(lead.status),
    titleCaseToken(lead.deletionStatus),
    formatDateTime(lead.createdAt),
    formatDateTime(lead.deletionRequestedAt),
  ]);

  const contactRows: string[][] = payload.leads.flatMap((lead) =>
    lead.contactRequests.map((r) => [
      r.firmName,
      titleCaseToken(r.firmKind),
      requestStatusLabel(r.status),
      r.message ?? "",
      lead.contact.postcode,
      titleCaseToken(lead.interest),
      formatDateTime(r.createdAt),
      formatDateTime(r.resolvedAt),
    ]),
  );

  const deletionRows: string[][] = payload.dataSubjectRequests.map((r) => [
    requestTypeLabel(r.type),
    requestStatusLabel(r.status),
    r.notes ?? "",
    formatDateTime(r.createdAt),
    formatDateTime(r.processedAt),
  ]);

  return [
    {
      fileName: "Profile.xlsx",
      sheetName: "Profile",
      headers: profileHeaders,
      rows: profileRows,
    },
    {
      fileName: "Quote leads.xlsx",
      sheetName: "Quote leads",
      headers: leadHeaders,
      rows: leadRows,
    },
    {
      fileName: "Contact requests.xlsx",
      sheetName: "Contact requests",
      headers: contactHeaders,
      rows: contactRows,
    },
    {
      fileName: "Deletion requests.xlsx",
      sheetName: "Deletion requests",
      headers: deletionHeaders,
      rows: deletionRows,
    },
  ];
}

export function sectionSummary(sections: SpreadsheetSection[]): string {
  return sections
    .map((s) => `${s.sheetName}: ${s.rows.length}`)
    .join(", ");
}
