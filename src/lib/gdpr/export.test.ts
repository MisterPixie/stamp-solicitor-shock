import { buildBuyerExportPayload } from "./export-payload";

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

const payload = buildBuyerExportPayload({
  exportedAt: new Date("2026-12-04T12:00:00.000Z"),
  profile: {
    id: "user-1",
    email: "buyer@example.com",
    name: "Alex Buyer",
    role: "buyer",
    emailVerified: new Date("2026-12-01T00:00:00.000Z"),
    deletionRequestedAt: null,
  },
  leadRows: [
    {
      id: "lead-1",
      buyerName: "Alex Buyer",
      buyerEmail: "buyer@example.com",
      buyerPhone: "07700900000",
      postcode: "E8 3QA",
      postcodeArea: "E8",
      interest: "conveyancer",
      nation: "england",
      purchaseType: "shared-ownership",
      priceBand: "350-500k",
      pricePence: 400_000_00,
      dayOnePence: 12_500_00,
      summary: "Day-one estimate",
      shareUrl: "https://example.com/?s=1",
      status: "open",
      deletionStatus: "none",
      deletionRequestedAt: null,
      createdAt: new Date("2026-12-02T10:00:00.000Z"),
      contactRequests: [
        {
          id: "req-1",
          firmId: "firm-1",
          firmName: "Northbridge",
          firmKind: "conveyancer",
          status: "pending",
          message: "Happy to quote",
          createdAt: new Date("2026-12-03T09:00:00.000Z"),
          resolvedAt: null,
        },
      ],
    },
  ],
  priorRequests: [],
});

assert(payload.formatVersion === 1, "format version");
assert(payload.subject.email === "buyer@example.com", "subject email");
assert(payload.leads.length === 1, "one lead");
assert(payload.leads[0].contact.postcode === "E8 3QA", "decrypted/plain postcode");
assert(payload.leads[0].contactRequests[0].firmName === "Northbridge", "firm");
assert(payload.exportedAt === "2026-12-04T12:00:00.000Z", "exportedAt");

console.log("gdpr export payload: ok");
