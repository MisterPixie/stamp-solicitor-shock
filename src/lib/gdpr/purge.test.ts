import { PURGED_PII_PLACEHOLDER, isPurgedLeadContact, purgeCutoff } from "./purge";
import { ERASURE_SCHEDULE_DAYS } from "./retention";

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

assert(isPurgedLeadContact(PURGED_PII_PLACEHOLDER), "placeholder detected");
assert(!isPurgedLeadContact("v1:abc"), "ciphertext not purged marker");

const now = new Date("2026-05-10T12:00:00.000Z");
const cutoff = purgeCutoff(now, ERASURE_SCHEDULE_DAYS);
const expected = new Date(now);
expected.setUTCDate(expected.getUTCDate() - ERASURE_SCHEDULE_DAYS);
assert(cutoff.toISOString() === expected.toISOString(), "purge cutoff days");

assert(ERASURE_SCHEDULE_DAYS === 30, "default schedule days");

console.log("gdpr purge helpers ok");
