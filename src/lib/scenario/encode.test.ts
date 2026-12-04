import {
  createCompareVariant,
  createDefaultScenario,
  decodeSharePayload,
  encodeSharePayload,
  parseShareFromSearch,
  buildShareSearch,
  computeScenarioTotals,
} from "./index";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

const base = createDefaultScenario();

// Round-trip default
{
  const token = encodeSharePayload({ v: 1, a: base });
  const decoded = decodeSharePayload(token);
  assert(!!decoded, "decode should succeed");
  assert(decoded!.a.price === base.price, "price round-trip");
  assert(decoded!.a.flow === "buying", "flow round-trip");
  assert(decoded!.a.nation === "england_ni", "nation round-trip");
  assert(!decoded!.b, "no B by default");
}

// Round-trip shared ownership + compare B
{
  const a = {
    ...base,
    purchaseType: "shared_ownership" as const,
    sharePct: 40,
    sharedMethod: "stages" as const,
  };
  const b = createCompareVariant(a);
  assert(
    b.sharedMethod === "market_value_election",
    "SO variant should flip to MV election",
  );
  const token = encodeSharePayload({ v: 1, a, b });
  const decoded = decodeSharePayload(token);
  assert(!!decoded?.b, "compare payload should include B");
  assert(decoded!.a.sharedMethod === "stages", "A stages");
  assert(
    decoded!.b!.sharedMethod === "market_value_election",
    "B MV election",
  );
  assert(decoded!.a.purchaseType === "shared_ownership", "A shared");
}

// Staircasing variant + search parse
{
  const a = {
    ...base,
    flow: "staircasing" as const,
    currentShare: 40,
    targetShare: 50,
    stepSize: 10,
  };
  const b = createCompareVariant(a);
  assert(b.targetShare === 60, "stair variant 40+20 → 60");
  const search = buildShareSearch(a, b);
  const parsed = parseShareFromSearch(search);
  assert(!!parsed?.b, "search should parse B");
  assert(parsed!.a.targetShare === 50, "A target");
  assert(parsed!.b!.targetShare === 60, "B target");
}

// Totals: SO stages cheaper day-one tax than MV election for FTB mid MV
{
  const stages = {
    ...base,
    purchaseType: "shared_ownership" as const,
    sharePct: 50,
    sharedMethod: "stages" as const,
    price: 450_000,
    buyerType: "first_time" as const,
  };
  const election = { ...stages, sharedMethod: "market_value_election" as const };
  const tA = computeScenarioTotals(stages);
  const tB = computeScenarioTotals(election);
  assert(tA.tax === 0, "stages FTB tax £0");
  assert(tB.tax === 7_500, "MV election FTB tax £7,500");
  assert(tB.dayOne > tA.dayOne, "election day-one higher");
}

// Round-trip RtB + leasehold + HtB + MDR
{
  const a = {
    ...base,
    purchaseType: "right_to_buy" as const,
    discountedPrice: 250_000,
    tenure: "leasehold" as const,
    leaseYearsRemaining: 72,
    groundRentAnnual: 300,
    helpToBuyOn: true,
    helpToBuyResidual: 35_000,
    buyerType: "additional" as const,
    replacingMainResidence: true,
  };
  const b = createCompareVariant(a);
  assert(
    b.discountedPrice !== a.discountedPrice,
    "RtB variant should nudge discounted price",
  );
  const token = encodeSharePayload({ v: 1, a, b });
  const decoded = decodeSharePayload(token);
  assert(decoded!.a.purchaseType === "right_to_buy", "A RtB");
  assert(decoded!.a.tenure === "leasehold", "A leasehold");
  assert(decoded!.a.helpToBuyOn === true, "A HtB on");
  assert(decoded!.a.replacingMainResidence === true, "A MDR");
  assert(decoded!.a.discountedPrice === 250_000, "A discounted");
}

// Auction buffer in day-one totals
{
  const auction = {
    ...base,
    purchaseType: "auction" as const,
    auctionBuffer: 1_500,
    depositPct: 10,
  };
  const plain = { ...auction, purchaseType: "standard" as const, auctionBuffer: 0 };
  const tA = computeScenarioTotals(auction);
  const tB = computeScenarioTotals(plain);
  assert(
    tA.dayOne === tB.dayOne + 1_500,
    "Auction buffer should lift day-one by £1,500",
  );
}

// Bad token → null
assert(decodeSharePayload("not-valid!!!") === null, "bad token null");
assert(parseShareFromSearch("") === null, "empty search null");

console.log("All scenario encode/compare checks passed.");
