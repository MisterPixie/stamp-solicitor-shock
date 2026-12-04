import {
  normalizeCompaniesHouseNumber,
  normalizeRegulatorNumber,
  validateFirmApplication,
} from "./validate";
import { isFreeMailerEmail } from "./free-mailers";
import { parseRegionsServed } from "./regions";
import { isFirmApproved, isFirmPending } from "./status";

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}

assert(normalizeCompaniesHouseNumber("12345678") === "12345678", "CH digits");
assert(normalizeCompaniesHouseNumber("oc 123456") === "OC123456", "CH prefix");
assert(normalizeCompaniesHouseNumber("bad") === null, "CH reject");
assert(normalizeRegulatorNumber("SRA123456") === "SRA123456", "reg ok");
assert(isFreeMailerEmail("a@gmail.com") === true, "gmail free");
assert(isFreeMailerEmail("partner@northbridge.co.uk") === false, "firm domain");
assert(parseRegionsServed(["england", "wales"]).join(",") === "england,wales", "regions");

const bad = validateFirmApplication({
  legalName: "X",
  kind: "conveyancer",
  workEmail: "a@gmail.com",
  phone: "07123456789",
  regionsServed: ["england"],
});
assert(!bad.ok, "needs legal name length / regulator");

const ok = validateFirmApplication({
  legalName: "Northbridge Conveyancing Ltd",
  kind: "conveyancer",
  companiesHouseNumber: "12345678",
  workEmail: "ops@northbridge.co.uk",
  phone: "02079460000",
  website: "northbridge.co.uk",
  regionsServed: ["england", "wales"],
});
assert(ok.ok, "valid application");
if (ok.ok) {
  assert(ok.data.workEmailIsFreeMailer === false, "not free mailer");
  assert(ok.data.website?.startsWith("https://"), "website proto");
}

const freeMail = validateFirmApplication({
  legalName: "Solo Conveyancer",
  kind: "solicitor",
  regulatorType: "sra",
  regulatorNumber: "123456",
  workEmail: "me@gmail.com",
  phone: "07111111111",
  regionsServed: "england",
});
assert(freeMail.ok, "free mailer still allowed");
if (freeMail.ok) {
  assert(freeMail.data.workEmailIsFreeMailer === true, "flag free mailer");
}

assert(isFirmPending("pending"), "pending");
assert(isFirmApproved("approved"), "approved");
assert(!isFirmApproved("pending"), "not approved");

console.log("firm-verification tests ok");
