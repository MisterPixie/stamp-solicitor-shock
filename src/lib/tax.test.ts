import {
  estimateLandTax,
  sdltFirstTime,
  taxOnBands,
} from "./tax";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

// GOV.UK example: April 2025 next-home £295,000 → £4,750
assert(
  estimateLandTax(295_000, "england_ni", "next_home").amount === 4_750,
  "England £295k next-home should be £4,750",
);

// GOV.UK FTB example: £500,000 → £10,000
assert(sdltFirstTime(500_000) === 10_000, "FTB £500k should be £10,000");
assert(
  estimateLandTax(500_000, "england_ni", "first_time").amount === 10_000,
  "England FTB £500k should be £10,000",
);

// GOV.UK additional example: £300,000 → £20,000
assert(
  estimateLandTax(300_000, "england_ni", "additional").amount === 20_000,
  "England additional £300k should be £20,000",
);

// FTB under £300k → 0
assert(
  estimateLandTax(275_000, "england_ni", "first_time").amount === 0,
  "England FTB £275k should be £0",
);

// Wales higher rates example from GOV.WALES: £260,000 → £15,950
assert(
  estimateLandTax(260_000, "wales", "additional").amount === 15_950,
  "Wales higher £260k should be £15,950",
);

// Scotland ADS: LBTT on standard + 8% of price
const scot = estimateLandTax(200_000, "scotland", "additional");
const lbttOnly = taxOnBands(200_000, [
  { upTo: 145_000, rate: 0 },
  { upTo: 250_000, rate: 0.02 },
  { upTo: 325_000, rate: 0.05 },
  { upTo: 750_000, rate: 0.1 },
  { upTo: null, rate: 0.12 },
]);
assert(
  scot.amount === lbttOnly + Math.round(200_000 * 0.08),
  "Scotland additional should be LBTT + 8% ADS",
);

console.log("All tax sanity checks passed.");
