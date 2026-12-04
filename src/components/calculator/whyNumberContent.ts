/**
 * Per cost-line “why this number” copy.
 * Explains how the figure is derived; official links come from `@/lib/tax/sources`.
 */

import type { Nation } from "@/lib/tax";
import {
  OFFICIAL_SOURCES,
  taxSourcesForNation,
  type OfficialSource,
} from "@/lib/tax/sources";

export type WhyDetail = {
  /** Plain-English derivation for this line’s amount. */
  body: string;
  sources: OfficialSource[];
};

type TaxOpts = {
  nation: Nation;
  shared?: boolean;
  staircasing?: boolean;
  nonResident?: boolean;
};

export function whyStamp(opts: TaxOpts): WhyDetail {
  const nationLabel =
    opts.nation === "scotland"
      ? "LBTT (+ ADS when additional)"
      : opts.nation === "wales"
        ? "LTT (main or higher rates)"
        : "SDLT (standard, higher, FTB, or non-resident surcharge as selected)";

  const path = opts.staircasing
    ? opts.nation === "scotland"
      ? "Scotland: each staircasing step is estimated on that step’s premium (no statutory 80% relief / MV election)."
      : opts.nation === "wales"
        ? "Wales: £0 while total share ≤80% (or after MV election); over 80% uses the linked LTT formula (GOV.WALES Schedule 15)."
        : "England: linked staircasing formula over 80% (or £0 under 80% / after a market-value election)."
    : opts.shared
      ? opts.nation === "scotland"
        ? "Scotland shared ownership: LBTT on the share premium only (no statutory market-value election)."
        : "Shared ownership: stages tax the share premium; market-value election taxes full MV once."
      : "Tax bands apply to the taxable consideration for your buyer type and nation.";

  return {
    body: `Calculated with our ${nationLabel} tables on the taxable consideration for this deal. ${path} Not a filing figure — confirm with your solicitor.`,
    sources: taxSourcesForNation(opts.nation, opts),
  };
}

export function whySolicitor(staircasing = false): WhyDetail {
  return {
    body: staircasing
      ? "Editable estimate for staircasing conveyancing (often lighter than a full purchase). Change the input to match a real quote."
      : "Editable conveyancing estimate from the inputs panel. Quotes often exclude searches and bank transfer fees — adjust to your quote.",
    sources: [OFFICIAL_SOURCES.buyingHome],
  };
}

export function whySearches(): WhyDetail {
  return {
    body: "Editable local-authority / searches buffer. Usually arranged through your solicitor; replace with the figure on their quote.",
    sources: [OFFICIAL_SOURCES.buyingHome],
  };
}

export function whySurvey(): WhyDetail {
  return {
    body: "Taken from your survey choice (Level 2 / Level 3 / skipped) and the editable cost field. Skipping leaves fabric risk with you.",
    sources: [OFFICIAL_SOURCES.buyingHome],
  };
}

export function whyMortgageFees(): WhyDetail {
  return {
    body: "Arrangement / valuation / broker fees from the inputs. If you ticked “roll into the loan”, day-one shows £0 for this line even though the fee still exists.",
    sources: [OFFICIAL_SOURCES.buyingHome],
  };
}

export function whyRemovals(): WhyDetail {
  return {
    body: "Editable moving buffer (van, packing, storage, cleaning). Not a statutory charge — set a floor that matches your plan.",
    sources: [OFFICIAL_SOURCES.buyingHome],
  };
}

export function whyFurniture(): WhyDetail {
  return {
    body: "Optional editable buffer for beds, white goods, and curtains. Off by default until you enable it.",
    sources: [OFFICIAL_SOURCES.buyingHome],
  };
}

export function whyDeposit(context: string): WhyDetail {
  return {
    body: `Deposit % applied to ${context}. Auctions often need ~10% on the day — adjust the % and price inputs if your deal differs.`,
    sources: [OFFICIAL_SOURCES.buyingHome],
  };
}

export function whyAuctionBuffer(): WhyDetail {
  return {
    body: "Editable day-one buffer for auction pace (survey gaps, buildings insurance from exchange, moving under pressure). Included in cash needed when auction mode is on.",
    sources: [OFFICIAL_SOURCES.buyingHome],
  };
}

export function whyHelpToBuy(): WhyDetail {
  return {
    body: "Outstanding Help to Buy (or similar) equity loan from your input — shown as a note only. Not a redemption, interest, or staircasing calculation.",
    sources: [OFFICIAL_SOURCES.buyingHome],
  };
}

export function whyPremium(): WhyDetail {
  return {
    body: "Extra share % × today’s full market value. This is the landlord/HA premium for the step — often funded by remortgage, still cash/equity you need lined up.",
    sources: [OFFICIAL_SOURCES.sdltShared],
  };
}

export function whyValuation(): WhyDetail {
  return {
    body: "Editable RICS-style valuation fee housing associations usually require before staircasing. Replace with your HA’s quote.",
    sources: [OFFICIAL_SOURCES.sdltShared],
  };
}

export function whyHaAdmin(): WhyDetail {
  return {
    body: "Editable landlord / HA admin fee for staircasing paperwork. Check your lease or HA schedule for the exact amount.",
    sources: [OFFICIAL_SOURCES.sdltShared],
  };
}
