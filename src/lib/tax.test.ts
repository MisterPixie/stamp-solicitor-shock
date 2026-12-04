import {
  estimateLandTax,
  estimateStaircasingTax,
  sdltFirstTime,
  sdltFirstTimeShared,
  sharePrice,
  taxOnBands,
  taxSourcesForNation,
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

// Shared ownership — market value election FTB (GOV.UK manual example):
// 50% of £450k MV, election → tax on £450k FTB = £7,500
assert(sharePrice(450_000, 50) === 225_000, "50% of £450k should be £225k");
assert(
  estimateLandTax({
    marketValue: 450_000,
    nation: "england_ni",
    buyerType: "first_time",
    purchaseType: "shared_ownership",
    sharePct: 50,
    sharedMethod: "market_value_election",
  }).amount === 7_500,
  "Shared ownership MV election FTB £450k should be £7,500",
);

// Shared ownership — stages: FTB eligible on MV, tax on £225k premium → £0 under FTB
assert(
  estimateLandTax({
    marketValue: 450_000,
    nation: "england_ni",
    buyerType: "first_time",
    purchaseType: "shared_ownership",
    sharePct: 50,
    sharedMethod: "stages",
  }).amount === 0,
  "Shared ownership stages FTB on £225k premium should be £0",
);

// Shared ownership stages next-home: tax on premium only with standard bands
assert(
  estimateLandTax({
    marketValue: 400_000,
    nation: "england_ni",
    buyerType: "next_home",
    purchaseType: "shared_ownership",
    sharePct: 40,
    sharedMethod: "stages",
  }).amount === taxOnBands(160_000, [
    { upTo: 125_000, rate: 0 },
    { upTo: 250_000, rate: 0.02 },
    { upTo: 925_000, rate: 0.05 },
    { upTo: 1_500_000, rate: 0.1 },
    { upTo: null, rate: 0.12 },
  ]),
  "Shared ownership stages next-home should tax the 40% premium",
);

// FTB shared helper: MV over £500k loses relief even if premium is small
assert(
  sdltFirstTimeShared(600_000, 200_000) ===
    taxOnBands(200_000, [
      { upTo: 125_000, rate: 0 },
      { upTo: 250_000, rate: 0.02 },
      { upTo: 925_000, rate: 0.05 },
      { upTo: 1_500_000, rate: 0.1 },
      { upTo: null, rate: 0.12 },
    ]),
  "Shared FTB gate should use full MV",
);

// Non-UK resident +2% on England standard
const resident = estimateLandTax({
  marketValue: 295_000,
  nation: "england_ni",
  buyerType: "next_home",
});
const nonRes = estimateLandTax({
  marketValue: 295_000,
  nation: "england_ni",
  buyerType: "next_home",
  nonUkResident: true,
});
assert(
  nonRes.amount === resident.amount + Math.round(295_000 * 0.02),
  "Non-UK resident should add +2% of consideration",
);

// Staircasing: under 80% stages path → £0 England
assert(
  estimateStaircasingTax({
    marketValue: 350_000,
    currentSharePct: 40,
    targetSharePct: 60,
    nation: "england_ni",
    buyerType: "next_home",
    priorMarketValueElection: false,
  }).amount === 0,
  "England staircasing under 80% should be £0",
);

// Staircasing: market value election → £0
assert(
  estimateStaircasingTax({
    marketValue: 350_000,
    currentSharePct: 50,
    targetSharePct: 100,
    nation: "england_ni",
    buyerType: "next_home",
    priorMarketValueElection: true,
  }).amount === 0,
  "Staircasing after MV election should be £0",
);

// Staircasing over 80%: linked formula
{
  const mv = 400_000;
  const current = 50;
  const target = 100;
  const prior = sharePrice(mv, current); // 200k
  const step = sharePrice(mv, target - current); // 200k
  const total = prior + step; // 400k
  const taxOnTotal = taxOnBands(total, [
    { upTo: 125_000, rate: 0 },
    { upTo: 250_000, rate: 0.02 },
    { upTo: 925_000, rate: 0.05 },
    { upTo: 1_500_000, rate: 0.1 },
    { upTo: null, rate: 0.12 },
  ]);
  const expected = Math.round(taxOnTotal * (step / total));
  const got = estimateStaircasingTax({
    marketValue: mv,
    currentSharePct: current,
    targetSharePct: target,
    nation: "england_ni",
    buyerType: "next_home",
    priorMarketValueElection: false,
  }).amount;
  assert(got === expected, `England staircasing 50→100 should be £${expected}, got £${got}`);
}

// Wales staircasing: under 80% → £0 (GOV.WALES Schedule 15)
assert(
  estimateStaircasingTax({
    marketValue: 350_000,
    currentSharePct: 40,
    targetSharePct: 60,
    nation: "wales",
    buyerType: "next_home",
    priorMarketValueElection: false,
  }).amount === 0,
  "Wales staircasing under 80% should be £0",
);

// Wales staircasing: MV election → £0
assert(
  estimateStaircasingTax({
    marketValue: 350_000,
    currentSharePct: 50,
    targetSharePct: 100,
    nation: "wales",
    buyerType: "next_home",
    priorMarketValueElection: true,
  }).amount === 0,
  "Wales staircasing after MV election should be £0",
);

// Wales staircasing over 80%: linked LTT formula
{
  const mv = 400_000;
  const current = 50;
  const target = 100;
  const prior = sharePrice(mv, current);
  const step = sharePrice(mv, target - current);
  const total = prior + step;
  const taxOnTotal = taxOnBands(total, [
    { upTo: 225_000, rate: 0 },
    { upTo: 400_000, rate: 0.06 },
    { upTo: 750_000, rate: 0.075 },
    { upTo: 1_500_000, rate: 0.1 },
    { upTo: null, rate: 0.12 },
  ]);
  const expected = Math.round(taxOnTotal * (step / total));
  const got = estimateStaircasingTax({
    marketValue: mv,
    currentSharePct: current,
    targetSharePct: target,
    nation: "wales",
    buyerType: "next_home",
    priorMarketValueElection: false,
  }).amount;
  assert(
    got === expected,
    `Wales staircasing 50→100 should be £${expected}, got £${got}`,
  );
}

// Scotland shared ownership: always share premium (MV election ignored)
{
  const stages = estimateLandTax({
    marketValue: 200_000,
    nation: "scotland",
    buyerType: "next_home",
    purchaseType: "shared_ownership",
    sharePct: 25,
    sharedMethod: "stages",
  });
  const election = estimateLandTax({
    marketValue: 200_000,
    nation: "scotland",
    buyerType: "next_home",
    purchaseType: "shared_ownership",
    sharePct: 25,
    sharedMethod: "market_value_election",
  });
  assert(
    stages.taxableConsideration === 50_000,
    "Scotland SO stages should tax £50k premium",
  );
  assert(
    election.taxableConsideration === 50_000,
    "Scotland SO should ignore MV election and tax the premium",
  );
  assert(stages.amount === 0, "Scotland 25% of £200k should be £0 LBTT");
  assert(election.amount === stages.amount, "Scotland election == stages");
}

// Scotland staircasing: tax on step premium (no 80% relief), MV election ignored
{
  const under = estimateStaircasingTax({
    marketValue: 300_000,
    currentSharePct: 40,
    targetSharePct: 60,
    nation: "scotland",
    buyerType: "next_home",
    priorMarketValueElection: false,
  });
  // 20% of £300k = £60k → still under £145k nil band
  assert(under.amount === 0, "Scotland staircasing £60k premium should be £0");

  const over = estimateStaircasingTax({
    marketValue: 400_000,
    currentSharePct: 50,
    targetSharePct: 100,
    nation: "scotland",
    buyerType: "next_home",
    priorMarketValueElection: true, // ignored in Scotland
  });
  const step = sharePrice(400_000, 50); // £200k
  const expected = taxOnBands(step, [
    { upTo: 145_000, rate: 0 },
    { upTo: 250_000, rate: 0.02 },
    { upTo: 325_000, rate: 0.05 },
    { upTo: 750_000, rate: 0.1 },
    { upTo: null, rate: 0.12 },
  ]);
  assert(
    over.amount === expected,
    `Scotland staircasing 50→100 should be £${expected} on step premium, got £${over.amount}`,
  );
}

// Right to Buy: tax on discounted consideration (not full MV)
{
  const full = estimateLandTax({
    marketValue: 350_000,
    nation: "england_ni",
    buyerType: "next_home",
    purchaseType: "standard",
  });
  const rtb = estimateLandTax({
    marketValue: 350_000,
    nation: "england_ni",
    buyerType: "next_home",
    purchaseType: "right_to_buy",
    discountedPrice: 280_000,
  });
  assert(
    rtb.taxableConsideration === 280_000,
    "RtB taxable consideration should be discounted price",
  );
  assert(
    rtb.amount ===
      estimateLandTax(280_000, "england_ni", "next_home").amount,
    "RtB tax should match standard tax on discounted price",
  );
  assert(rtb.amount < full.amount, "RtB tax should be below full-MV tax");
}

// Replacing main residence: additional buyer → next-home rates
{
  const higher = estimateLandTax({
    marketValue: 300_000,
    nation: "england_ni",
    buyerType: "additional",
  });
  const relief = estimateLandTax({
    marketValue: 300_000,
    nation: "england_ni",
    buyerType: "additional",
    replacingMainResidence: true,
  });
  const next = estimateLandTax(300_000, "england_ni", "next_home");
  assert(higher.amount === 20_000, "Additional £300k should be £20,000");
  assert(
    relief.amount === next.amount,
    "Replacing main residence should match next-home tax",
  );
  assert(relief.amount < higher.amount, "Relief should cut higher rates");
}

{
  const eng = taxSourcesForNation("england_ni", {
    shared: true,
    staircasing: true,
    nonResident: true,
  });
  assert(
    eng.some((s) => s.href.includes("stamp-duty-land-tax/residential")),
    "England should link GOV.UK SDLT residential rates",
  );
  assert(
    eng.some((s) => s.href.includes("shared-ownership")),
    "Shared / staircasing should link GOV.UK shared ownership",
  );
  assert(
    eng.some((s) => s.publisher === "HMRC"),
    "Staircasing should include HMRC SDLTM29890",
  );

  const scot = taxSourcesForNation("scotland");
  assert(
    scot.every((s) => s.publisher === "Revenue Scotland"),
    "Scotland sources should be Revenue Scotland",
  );

  const wales = taxSourcesForNation("wales");
  assert(
    wales.some((s) => s.publisher === "GOV.WALES"),
    "Wales should link GOV.WALES LTT",
  );
}

console.log("All tax sanity checks passed.");
