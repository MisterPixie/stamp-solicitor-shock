import JSZip from "jszip";
import { buildBuyerExportPayload } from "./export-payload";
import { buildExportSections } from "./export-sections";
import { exportZipFilename, formatMoneyFromPence } from "./export-format";
import { zipExportSections } from "./export-zip";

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
  priorRequests: [
    {
      id: "dsar-1",
      type: "erasure",
      status: "pending",
      notes: "Buyer confirmed",
      createdAt: new Date("2026-12-04T08:00:00.000Z"),
      processedAt: null,
    },
  ],
});

assert(payload.formatVersion === 1, "format version");
assert(payload.subject.email === "buyer@example.com", "subject email");
assert(payload.leads.length === 1, "one lead");
assert(payload.leads[0].contact.postcode === "E8 3QA", "decrypted/plain postcode");
assert(payload.leads[0].contactRequests[0].firmName === "Northbridge", "firm");
assert(payload.exportedAt === "2026-12-04T12:00:00.000Z", "exportedAt");

const sections = buildExportSections(payload);
assert(sections.length === 4, "four spreadsheet sections");
assert(
  sections.map((s) => s.fileName).join("|") ===
    "Profile.xlsx|Quote leads.xlsx|Contact requests.xlsx|Deletion requests.xlsx",
  "section filenames",
);

const profile = sections[0];
assert(profile.headers.includes("Full name"), "friendly profile header");
assert(!profile.headers.some((h) => h.includes("_")), "no snake_case headers");
assert(profile.rows[0][0] === "Alex Buyer", "profile name");
assert(profile.rows[0][1] === "buyer@example.com", "profile email");

const leads = sections[1];
assert(leads.headers[0] === "Full name", "lead full name header");
assert(leads.headers.includes("Listed date"), "listed date header");
assert(leads.headers.includes("Property price"), "property price header");
assert(!leads.headers.includes("id"), "no id column");
assert(!leads.headers.includes("pricePence"), "no raw pence column");
assert(leads.rows[0][3] === "E8 3QA", "lead postcode");
assert(leads.rows[0][9] === formatMoneyFromPence(400_000_00), "money mapped");

const contacts = sections[2];
assert(contacts.headers.includes("Firm name"), "firm name header");
assert(contacts.headers.includes("Request status"), "request status header");
assert(contacts.rows[0][0] === "Northbridge", "firm row");
assert(contacts.rows[0][2] === "Pending", "friendly status");

const deletions = sections[3];
assert(deletions.headers.includes("Request type"), "request type header");
assert(deletions.rows[0][0] === "Deletion", "erasure label");
assert(deletions.rows[0][1] === "Pending", "deletion status");

const emptyPayload = buildBuyerExportPayload({
  exportedAt: new Date("2026-12-04T12:00:00.000Z"),
  profile: {
    id: "user-2",
    email: "empty@example.com",
    name: null,
    role: "buyer",
    emailVerified: null,
    deletionRequestedAt: null,
  },
  leadRows: [],
  priorRequests: [],
});
const emptySections = buildExportSections(emptyPayload);
assert(emptySections.every((s) => s.headers.length > 0), "empty keeps headers");
assert(emptySections[1].rows.length === 0, "empty leads rows");
assert(emptySections[2].rows.length === 0, "empty contact rows");
assert(emptySections[3].rows.length === 0, "empty deletion rows");

assert(
  exportZipFilename(payload.exportedAt) === "my-data-2026-12-04.zip",
  "zip filename",
);

async function assertZipArchive() {
  const archive = await zipExportSections(
    sections,
    exportZipFilename(payload.exportedAt),
  );
  assert(archive.fileName === "my-data-2026-12-04.zip", "archive name");
  assert(archive.zipBuffer.byteLength > 100, "zip has content");

  const unzipped = await JSZip.loadAsync(archive.zipBuffer);
  const names = Object.keys(unzipped.files).sort();
  assert(
    names.join("|") ===
      "Contact requests.xlsx|Deletion requests.xlsx|Profile.xlsx|Quote leads.xlsx",
    "zip contains four xlsx files",
  );

  for (const name of names) {
    const buf = await unzipped.files[name].async("nodebuffer");
    assert(buf.byteLength > 0, `${name} non-empty`);
    // xlsx is a zip; PK magic
    assert(buf[0] === 0x50 && buf[1] === 0x4b, `${name} looks like xlsx/zip`);
  }
}

assertZipArchive()
  .then(() => {
    console.log("gdpr export payload + excel zip: ok");
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
