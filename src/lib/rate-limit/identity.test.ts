import { clientIpFromRequest, normalizeEmail, utcDayKey, utcDayStart } from "./identity";
import { RATE_LIMITS } from "./limits";

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

assert(normalizeEmail("  A@B.Com ") === "a@b.com", "email normalize");

assert(
  utcDayKey(new Date("2026-04-04T23:30:00.000Z")) === "2026-04-04",
  "utc day key",
);

const start = utcDayStart(new Date("2026-04-04T15:00:00.000Z"));
assert(start.toISOString() === "2026-04-04T00:00:00.000Z", "utc day start");

const ipReq = new Request("https://example.com", {
  headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" },
});
assert(clientIpFromRequest(ipReq) === "203.0.113.9", "forwarded ip");

assert(RATE_LIMITS.contact_request.perFirm > 0, "contact soft cap");
assert(RATE_LIMITS.partner_apply.perEmail > 0, "apply email cap");
assert(RATE_LIMITS.lead_list.perIp > 0, "lead ip cap");
assert(RATE_LIMITS.magic_link.perEmail > 0, "magic-link email cap");

console.log("rate-limit identity/limits ok");
