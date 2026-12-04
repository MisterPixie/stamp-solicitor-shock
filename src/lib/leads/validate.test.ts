import assert from "node:assert/strict";
import { normalizeAttribution } from "./attribution";
import { loadPartnerRoutes, matchPartners } from "./partners";
import { parseLeadBody } from "./validate";
import type { LeadPayload } from "./types";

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

const withUtm = ok({
  ...base,
  attribution: {
    utm_source: "newsletter",
    utm_medium: "email",
    partner: "from-url-key",
  },
});
assert.equal(withUtm.ok, true);
if (withUtm.ok) {
  assert.equal(withUtm.lead.attribution.utmSource, "newsletter");
  assert.equal(withUtm.lead.attribution.utmMedium, "email");
  assert.equal(withUtm.lead.attribution.partnerKey, "from-url-key");
}

assert.deepEqual(
  normalizeAttribution({ utm_source: "  Ads  ", ref: "ref-key" }),
  { utmSource: "Ads", partnerKey: "ref-key" },
);

// Empty / invalid partner JSON → no invented partners
assert.deepEqual(loadPartnerRoutes(undefined), []);
assert.deepEqual(loadPartnerRoutes(""), []);
assert.deepEqual(loadPartnerRoutes("not-json"), []);
assert.deepEqual(loadPartnerRoutes("[]"), []);
assert.deepEqual(
  loadPartnerRoutes(JSON.stringify([{ email: "x@y.com", sources: ["a"] }])),
  [],
); // missing id — do not invent

const partnersJson = JSON.stringify([
  {
    id: "env-conveyancer-a",
    email: "conveyancer@example.com",
    interests: ["conveyancer"],
    sources: ["partner-a"],
  },
  {
    id: "env-broker-b",
    webhookUrl: "https://hooks.example.com/leads",
    interests: ["broker"],
    sources: ["utm-broker"],
  },
  {
    id: "interest-only-conveyancer",
    email: "desk@example.com",
    interests: ["conveyancer"],
  },
]);

const partners = loadPartnerRoutes(partnersJson);
assert.equal(partners.length, 3);
assert.equal(partners[0]?.id, "env-conveyancer-a");

function lead(partial: Partial<LeadPayload> = {}): LeadPayload {
  return {
    name: "Alex",
    email: "alex@example.com",
    postcode: "SW1A 1AA",
    interest: "conveyancer",
    attachSummary: false,
    consent: true,
    attribution: {},
    ...partial,
  };
}

// Source match wins
{
  const matched = matchPartners(
    lead({
      interest: "conveyancer",
      attribution: { utmSource: "partner-a" },
    }),
    partners,
  );
  assert.deepEqual(
    matched.map((p) => p.id),
    ["env-conveyancer-a"],
  );
}

// Unknown source → interest-only partners (still no invented IDs)
{
  const matched = matchPartners(
    lead({
      interest: "conveyancer",
      attribution: { utmSource: "unknown-source" },
    }),
    partners,
  );
  assert.deepEqual(
    matched.map((p) => p.id),
    ["interest-only-conveyancer"],
  );
}

// No match → empty (Ryan fallback upstream)
{
  const matched = matchPartners(
    lead({
      interest: "broker",
      attribution: { utmSource: "unknown-source" },
    }),
    partners,
  );
  assert.deepEqual(matched, []);
}

// Broker + matching utm
{
  const matched = matchPartners(
    lead({
      interest: "broker",
      attribution: { partnerKey: "utm-broker" },
    }),
    partners,
  );
  assert.deepEqual(
    matched.map((p) => p.id),
    ["env-broker-b"],
  );
}

console.log("leads validate: ok");
