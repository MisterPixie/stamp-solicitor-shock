import type {
  BuyerType,
  Nation,
  PurchaseType,
  SharedTaxMethod,
} from "@/lib/tax";
import type { Tenure } from "@/lib/purchase-pack";
import type { FlowMode, SurveyType } from "@/components/calculator/types";
import { createDefaultScenario } from "./defaults";
import type { ScenarioState, SharePayload } from "./types";

const QUERY_KEY = "s";

const NATION_TO: Record<Nation, string> = {
  england_ni: "e",
  scotland: "s",
  wales: "w",
};
const NATION_FROM: Record<string, Nation> = {
  e: "england_ni",
  s: "scotland",
  w: "wales",
};

const BUYER_TO: Record<BuyerType, string> = {
  first_time: "f",
  next_home: "n",
  additional: "a",
};
const BUYER_FROM: Record<string, BuyerType> = {
  f: "first_time",
  n: "next_home",
  a: "additional",
};

const PT_TO: Record<PurchaseType, string> = {
  standard: "st",
  shared_ownership: "so",
  right_to_buy: "rb",
  right_to_acquire: "ra",
  auction: "aq",
};
const PT_FROM: Record<string, PurchaseType> = {
  st: "standard",
  so: "shared_ownership",
  rb: "right_to_buy",
  ra: "right_to_acquire",
  aq: "auction",
};

type Wire = Record<string, string | number | boolean>;

function toWire(state: ScenarioState): Wire {
  const d = createDefaultScenario();
  const w: Wire = {
    f: state.flow === "staircasing" ? "s" : "b",
    p: state.price,
    n: NATION_TO[state.nation],
    bt: BUYER_TO[state.buyerType],
  };

  if (state.purchaseType !== "standard") {
    w.pt = PT_TO[state.purchaseType];
  }
  if (state.purchaseType === "shared_ownership") {
    if (state.sharePct !== d.sharePct) w.sp = state.sharePct;
    if (state.sharedMethod === "market_value_election") w.sm = "mv";
  }
  if (
    state.purchaseType === "right_to_buy" ||
    state.purchaseType === "right_to_acquire"
  ) {
    if (state.discountedPrice !== d.discountedPrice) {
      w.disc = state.discountedPrice;
    }
  }
  if (state.tenure === "leasehold") {
    w.ten = "l";
    if (state.leaseYearsRemaining !== d.leaseYearsRemaining) {
      w.ly = state.leaseYearsRemaining;
    }
    if (state.groundRentAnnual !== d.groundRentAnnual) {
      w.gr = state.groundRentAnnual;
    }
  }
  if (state.helpToBuyOn) {
    w.htb = true;
    if (state.helpToBuyResidual !== d.helpToBuyResidual) {
      w.htbr = state.helpToBuyResidual;
    }
  }
  if (state.purchaseType === "auction" && state.auctionBuffer !== d.auctionBuffer) {
    w.ab = state.auctionBuffer;
  }
  if (state.replacingMainResidence) w.rmr = true;
  if (state.nonUkResident) w.uk = true;
  if (state.depositPct !== d.depositPct) w.dp = state.depositPct;
  if (state.solicitor !== d.solicitor) w.sol = state.solicitor;
  if (state.searches !== d.searches) w.se = state.searches;
  if (state.surveyType !== d.surveyType) w.sv = state.surveyType;
  if (state.mortgageFees !== d.mortgageFees) w.mf = state.mortgageFees;
  if (state.rollMortgage) w.rm = true;
  if (state.removals !== d.removals) w.rem = state.removals;
  if (state.furnitureOn) w.fo = true;
  if (state.furniture !== d.furniture) w.fur = state.furniture;
  if (state.currentShare !== d.currentShare) w.cs = state.currentShare;
  if (state.targetShare !== d.targetShare) w.ts = state.targetShare;
  if (state.priorElection) w.pe = true;
  if (state.priorPaidOverride) w.ppo = true;
  if (state.priorPaid) w.pp = state.priorPaid;
  if (state.landlord) w.land = state.landlord;
  if (state.stairSolicitor !== d.stairSolicitor) w.ss = state.stairSolicitor;
  if (state.stairValuation !== d.stairValuation) w.sval = state.stairValuation;
  if (state.stairHaAdmin !== d.stairHaAdmin) w.ha = state.stairHaAdmin;
  if (state.stairMortgage !== d.stairMortgage) w.smf = state.stairMortgage;
  if (state.rollStairMortgage) w.rsm = true;
  if (!state.showProjection) w.proj = false;
  if (state.stepSize !== d.stepSize) w.step = state.stepSize;

  return w;
}

function num(v: unknown, fallback: number): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function bool(v: unknown, fallback: boolean): boolean {
  if (typeof v === "boolean") return v;
  if (v === 1 || v === "1" || v === "true") return true;
  if (v === 0 || v === "0" || v === "false") return false;
  return fallback;
}

function fromWire(raw: unknown): ScenarioState {
  const d = createDefaultScenario();
  if (!raw || typeof raw !== "object") return d;
  const w = raw as Wire;

  const flow: FlowMode = w.f === "s" ? "staircasing" : "buying";
  const nation: Nation = NATION_FROM[String(w.n)] ?? d.nation;
  const buyerType: BuyerType = BUYER_FROM[String(w.bt)] ?? d.buyerType;
  const ptRaw = w.pt === undefined ? "st" : String(w.pt);
  // Back-compat: older shares omitted pt for standard; "so" was the only non-default.
  const purchaseType: PurchaseType = PT_FROM[ptRaw] ?? d.purchaseType;
  const sharedMethod: SharedTaxMethod =
    w.sm === "mv" ? "market_value_election" : "stages";
  const surveyRaw = String(w.sv ?? d.surveyType);
  const surveyType: SurveyType =
    surveyRaw === "level3" || surveyRaw === "none" || surveyRaw === "level2"
      ? surveyRaw
      : "level2";
  const tenure: Tenure = w.ten === "l" ? "leasehold" : "freehold";

  return {
    flow,
    price: num(w.p, d.price),
    nation,
    buyerType,
    purchaseType,
    sharePct: num(w.sp, d.sharePct),
    sharedMethod,
    nonUkResident: bool(w.uk, false),
    depositPct: num(w.dp, d.depositPct),
    solicitor: num(w.sol, d.solicitor),
    searches: num(w.se, d.searches),
    surveyType,
    mortgageFees: num(w.mf, d.mortgageFees),
    rollMortgage: bool(w.rm, false),
    removals: num(w.rem, d.removals),
    furnitureOn: bool(w.fo, false),
    furniture: num(w.fur, d.furniture),
    tenure,
    leaseYearsRemaining: num(w.ly, d.leaseYearsRemaining),
    groundRentAnnual: num(w.gr, d.groundRentAnnual),
    discountedPrice: num(w.disc, d.discountedPrice),
    helpToBuyOn: bool(w.htb, false),
    helpToBuyResidual: num(w.htbr, d.helpToBuyResidual),
    auctionBuffer: num(w.ab, d.auctionBuffer),
    replacingMainResidence: bool(w.rmr, false),
    currentShare: num(w.cs, d.currentShare),
    targetShare: num(w.ts, d.targetShare),
    priorElection: bool(w.pe, false),
    priorPaidOverride: bool(w.ppo, false),
    priorPaid: num(w.pp, 0),
    landlord: typeof w.land === "string" ? w.land : "",
    stairSolicitor: num(w.ss, d.stairSolicitor),
    stairValuation: num(w.sval, d.stairValuation),
    stairHaAdmin: num(w.ha, d.stairHaAdmin),
    stairMortgage: num(w.smf, d.stairMortgage),
    rollStairMortgage: bool(w.rsm, false),
    showProjection: bool(w.proj, true),
    stepSize: num(w.step, d.stepSize),
  };
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 =
    typeof btoa === "function"
      ? btoa(bin)
      : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(s: string): Uint8Array {
  const padded = s.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const b64 = padded + pad;
  if (typeof atob === "function") {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(b64, "base64"));
}

export function encodeSharePayload(payload: SharePayload): string {
  const body = {
    v: 1 as const,
    a: toWire(payload.a),
    ...(payload.b ? { b: toWire(payload.b) } : {}),
  };
  const json = JSON.stringify(body);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeSharePayload(token: string): SharePayload | null {
  try {
    const bytes = base64UrlToBytes(token);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as {
      v?: number;
      a?: unknown;
      b?: unknown;
    };
    if (parsed.v !== 1 || !parsed.a) return null;
    return {
      v: 1,
      a: fromWire(parsed.a),
      ...(parsed.b ? { b: fromWire(parsed.b) } : {}),
    };
  } catch {
    return null;
  }
}

export function buildShareSearch(
  a: ScenarioState,
  b?: ScenarioState | null,
): string {
  const token = encodeSharePayload({
    v: 1,
    a,
    ...(b ? { b } : {}),
  });
  return `?${QUERY_KEY}=${token}`;
}

export function parseShareFromSearch(search: string): SharePayload | null {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const token = params.get(QUERY_KEY);
  if (!token) return null;
  return decodeSharePayload(token);
}

export function buildShareUrl(
  origin: string,
  a: ScenarioState,
  b?: ScenarioState | null,
): string {
  const base = origin.replace(/\/$/, "");
  return `${base}/${buildShareSearch(a, b)}`;
}

export { QUERY_KEY };
