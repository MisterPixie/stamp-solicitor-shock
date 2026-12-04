import { decryptLeadContact } from "@/lib/crypto";

export type BuyerDataExport = {
  exportedAt: string;
  formatVersion: 1;
  subject: {
    userId: string | null;
    email: string | null;
    name: string | null;
    role: string | null;
    emailVerified: string | null;
    deletionRequestedAt: string | null;
  };
  leads: Array<{
    id: string;
    contact: {
      name: string;
      email: string;
      phone: string | null;
      postcode: string;
    };
    postcodeArea: string;
    interest: string;
    nation: string | null;
    purchaseType: string | null;
    priceBand: string | null;
    pricePence: number | null;
    dayOnePence: number | null;
    summary: string | null;
    shareUrl: string | null;
    status: string;
    deletionStatus: string;
    deletionRequestedAt: string | null;
    createdAt: string;
    contactRequests: Array<{
      id: string;
      firmId: string;
      firmName: string;
      firmKind: string;
      status: string;
      message: string | null;
      createdAt: string;
      resolvedAt: string | null;
    }>;
  }>;
  dataSubjectRequests: Array<{
    id: string;
    type: string;
    status: string;
    notes: string | null;
    createdAt: string;
    processedAt: string | null;
  }>;
};

/** Pure payload builder — decrypts lead contact server-side for the subject only. */
export function buildBuyerExportPayload(input: {
  profile: {
    id: string | null;
    email: string | null;
    name: string | null;
    role: string | null;
    emailVerified: Date | null;
    deletionRequestedAt: Date | null;
  };
  leadRows: Array<{
    id: string;
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string | null;
    postcode: string;
    postcodeArea: string;
    interest: string;
    nation: string | null;
    purchaseType: string | null;
    priceBand: string | null;
    pricePence: number | null;
    dayOnePence: number | null;
    summary: string | null;
    shareUrl: string | null;
    status: string;
    deletionStatus: string;
    deletionRequestedAt: Date | null;
    createdAt: Date;
    contactRequests: Array<{
      id: string;
      firmId: string;
      firmName: string;
      firmKind: string;
      status: string;
      message: string | null;
      createdAt: Date;
      resolvedAt: Date | null;
    }>;
  }>;
  priorRequests: Array<{
    id: string;
    type: string;
    status: string;
    notes: string | null;
    createdAt: Date;
    processedAt: Date | null;
  }>;
  exportedAt?: Date;
}): BuyerDataExport {
  const exportedAt = input.exportedAt ?? new Date();
  return {
    exportedAt: exportedAt.toISOString(),
    formatVersion: 1,
    subject: {
      userId: input.profile.id,
      email: input.profile.email,
      name: input.profile.name,
      role: input.profile.role,
      emailVerified: input.profile.emailVerified?.toISOString() ?? null,
      deletionRequestedAt:
        input.profile.deletionRequestedAt?.toISOString() ?? null,
    },
    leads: input.leadRows.map((lead) => {
      const contact = decryptLeadContact(lead);
      return {
        id: lead.id,
        contact: {
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          postcode: contact.postcode,
        },
        postcodeArea: lead.postcodeArea,
        interest: lead.interest,
        nation: lead.nation,
        purchaseType: lead.purchaseType,
        priceBand: lead.priceBand,
        pricePence: lead.pricePence,
        dayOnePence: lead.dayOnePence,
        summary: lead.summary,
        shareUrl: lead.shareUrl,
        status: lead.status,
        deletionStatus: lead.deletionStatus,
        deletionRequestedAt: lead.deletionRequestedAt?.toISOString() ?? null,
        createdAt: lead.createdAt.toISOString(),
        contactRequests: lead.contactRequests.map((r) => ({
          id: r.id,
          firmId: r.firmId,
          firmName: r.firmName,
          firmKind: r.firmKind,
          status: r.status,
          message: r.message,
          createdAt: r.createdAt.toISOString(),
          resolvedAt: r.resolvedAt?.toISOString() ?? null,
        })),
      };
    }),
    dataSubjectRequests: input.priorRequests.map((r) => ({
      id: r.id,
      type: r.type,
      status: r.status,
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
      processedAt: r.processedAt?.toISOString() ?? null,
    })),
  };
}
