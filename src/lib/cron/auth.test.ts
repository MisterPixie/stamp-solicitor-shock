import { assertCronAuthorized } from "./auth";

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

const prev = process.env.CRON_SECRET;
process.env.CRON_SECRET = "test-cron-secret";

const ok = new Request("https://example.com/api/cron/purge-pii", {
  headers: { authorization: "Bearer test-cron-secret" },
});
assert(assertCronAuthorized(ok), "bearer accepted");

const bad = new Request("https://example.com/api/cron/purge-pii", {
  headers: { authorization: "Bearer wrong" },
});
assert(!assertCronAuthorized(bad), "wrong bearer rejected");

const query = new Request(
  "https://example.com/api/cron/purge-pii?secret=test-cron-secret",
);
assert(assertCronAuthorized(query), "query secret accepted");

delete process.env.CRON_SECRET;
assert(
  !assertCronAuthorized(
    new Request("https://example.com/api/cron/purge-pii", {
      headers: { authorization: "Bearer test-cron-secret" },
    }),
  ),
  "missing env rejected",
);

if (prev === undefined) delete process.env.CRON_SECRET;
else process.env.CRON_SECRET = prev;

console.log("cron auth ok");
