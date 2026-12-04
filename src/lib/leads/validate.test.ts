import assert from "node:assert/strict";
import { parseLeadBody } from "./validate";

function ok(body: Record<string, unknown>) {
  const result = parseLeadBody(body);
  assert.equal(result.ok, true);
  return result;
}

function fail(body: Record<string, unknown>, includes?: string) {
  const result = parseLeadBody(body);
  assert.equal(result.ok, false);
  if (includes && !result.ok) {
    assert.match(result.error, new RegExp(includes, "i"));
  }
}

const base = {
  name: "Alex Smith",
  email: "alex@example.com",
  postcode: "SW1A 1AA",
  interest: "both",
  attachSummary: true,
  summary: "Day-one cash £42,000",
  consent: true,
};

ok(base);
ok({ ...base, phone: "07123456789", postcode: "sw1a1aa" });
fail({ ...base, name: "" }, "name");
fail({ ...base, email: "nope" }, "email");
fail({ ...base, postcode: "ZZZZ" }, "postcode");
fail({ ...base, consent: false }, "contacted");
fail({ ...base, company: "spam co" }, "spam");
fail({ ...base, attachSummary: true, summary: "" }, "summary");

console.log("leads validate: ok");
