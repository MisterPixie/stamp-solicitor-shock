/** Static sample marketplace rows for local UI demos (no DB). */

export const DEMO_BUYER_EMAIL = "buyer.demo@example.com";
export const DEMO_PARTNER_EMAIL = "partner.demo@example.com";
export const DEMO_FIRM_NAME = "Northbridge Conveyancing";

export const demoInboxItems = [
  {
    lead: {
      id: "demo-lead-1",
      postcode: "E8 3**",
      priceBand: "350-500k",
      interest: "conveyancer",
      createdAt: new Date("2026-12-02T10:00:00Z"),
    },
    requests: [
      {
        id: "demo-req-1",
        firmName: "Northbridge Conveyancing",
        firmKind: "conveyancer",
        message:
          "Happy to quote on your shared-ownership purchase — typically 10–14 day exchange once packs land.",
        status: "pending" as const,
      },
      {
        id: "demo-req-2",
        firmName: "Thames Valley Legal",
        firmKind: "solicitor",
        message: "Fixed-fee conveyancing for first-time buyers in Greater London.",
        status: "pending" as const,
      },
    ],
  },
  {
    lead: {
      id: "demo-lead-2",
      postcode: "M14 4**",
      priceBand: "200-350k",
      interest: "both",
      createdAt: new Date("2026-11-28T15:30:00Z"),
    },
    requests: [
      {
        id: "demo-req-3",
        firmName: "Northern Keys Brokers",
        firmKind: "broker",
        message: null,
        status: "approved" as const,
      },
      {
        id: "demo-req-4",
        firmName: "Canal Side Solicitors",
        firmKind: "solicitor",
        message: "We cover Manchester & Greater Manchester staircasing.",
        status: "declined" as const,
      },
    ],
  },
];

export const demoAnonymisedLeads = [
  {
    id: "demo-lead-a",
    postcodeArea: "E8",
    nation: "England",
    priceBandLabel: "£350–500k",
    interest: "conveyancer",
    purchaseType: "Shared ownership",
    createdAt: new Date("2026-12-03T09:00:00Z"),
    requestStatus: "none" as const,
  },
  {
    id: "demo-lead-b",
    postcodeArea: "BS6",
    nation: "England",
    priceBandLabel: "£500–750k",
    interest: "both",
    purchaseType: "Freehold",
    createdAt: new Date("2026-12-02T14:20:00Z"),
    requestStatus: "pending" as const,
  },
  {
    id: "demo-lead-c",
    postcodeArea: "CF10",
    nation: "Wales",
    priceBandLabel: "£200–350k",
    interest: "broker",
    purchaseType: "Leasehold",
    createdAt: new Date("2026-12-01T11:05:00Z"),
    requestStatus: "none" as const,
  },
  {
    id: "demo-lead-d",
    postcodeArea: "G12",
    nation: "Scotland",
    priceBandLabel: "£350–500k",
    interest: "conveyancer",
    purchaseType: "Shared ownership",
    createdAt: new Date("2026-11-30T16:40:00Z"),
    requestStatus: "approved" as const,
  },
];

export const demoBilling = {
  seatLimit: 3,
  status: "active",
  firmMonthlyGbp: 79,
  seatMonthlyGbp: 29,
  monthlyTotalGbp: 137,
};

export const demoMembers = [
  {
    membershipId: "demo-mem-1",
    email: DEMO_PARTNER_EMAIL,
    name: "Alex North",
    role: "owner" as const,
  },
  {
    membershipId: "demo-mem-2",
    email: "sam.lee@northbridge.example",
    name: "Sam Lee",
    role: "member" as const,
  },
];
