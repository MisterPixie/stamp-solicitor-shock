/**
 * Official land-tax source links + rates dating.
 * Kept separate from band tables so UI trust copy can import without pulling rate maths.
 */

import type { Nation } from "./types";
import { RATES_AS_OF, RATES_CHECKED } from "./rates";

export type OfficialPublisher =
  | "GOV.UK"
  | "Revenue Scotland"
  | "GOV.WALES"
  | "HMRC";

export type OfficialSource = {
  label: string;
  href: string;
  publisher: OfficialPublisher;
};

/** Session metadata shown next to expanders and in the footer. */
export const RATES_META = {
  asOf: RATES_AS_OF,
  checked: RATES_CHECKED,
  timezone: "Europe/London",
} as const;

export const OFFICIAL_SOURCES = {
  sdltResidential: {
    label: "SDLT residential property rates",
    href: "https://www.gov.uk/stamp-duty-land-tax/residential-property-rates",
    publisher: "GOV.UK",
  },
  sdltHigher: {
    label: "SDLT higher rates (additional dwellings)",
    href: "https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property",
    publisher: "GOV.UK",
  },
  sdltShared: {
    label: "SDLT shared ownership property",
    href: "https://www.gov.uk/stamp-duty-land-tax/shared-ownership-property",
    publisher: "GOV.UK",
  },
  sdltNonResident: {
    label: "SDLT non-UK resident surcharge",
    href: "https://www.gov.uk/guidance/stamp-duty-land-tax-paying-more-as-a-non-uk-resident-buyer-of-residential-property",
    publisher: "GOV.UK",
  },
  sdltStaircasing: {
    label: "HMRC SDLTM29890 — staircasing",
    href: "https://www.gov.uk/hmrc-internal-manuals/stamp-duty-land-tax-manual/sdltm29890",
    publisher: "HMRC",
  },
  buyingHome: {
    label: "Buying a home — GOV.UK overview",
    href: "https://www.gov.uk/buy-sell-your-home",
    publisher: "GOV.UK",
  },
  lbttResidential: {
    label: "LBTT residential property rates",
    href: "https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property",
    publisher: "Revenue Scotland",
  },
  lbttAds: {
    label: "Additional Dwelling Supplement (ADS)",
    href: "https://revenue.scot/taxes/land-buildings-transaction-tax/additional-dwelling-supplement-ads",
    publisher: "Revenue Scotland",
  },
  lbttLinked: {
    label: "LBTT4014 — linked transactions",
    href: "https://revenue.scot/taxes/land-buildings-transaction-tax/lbtt-legislation-guidance/lbtt4001-paying-submitting-lbtt-return/lbtt4013-linked-transactions/lbtt4014-calculating-amount-tax-chargeable-linked",
    publisher: "Revenue Scotland",
  },
  lttRates: {
    label: "Land Transaction Tax rates and bands",
    href: "https://www.gov.wales/land-transaction-tax-rates-and-bands",
    publisher: "GOV.WALES",
  },
  lttShared: {
    label: "LTT social housing / shared ownership guidance",
    href: "https://www.gov.wales/land-transaction-tax-relief-certain-transactions-relating-social-housing-technical-guidance",
    publisher: "GOV.WALES",
  },
} as const satisfies Record<string, OfficialSource>;

/** Core official pages for the selected nation’s land tax. */
export function taxSourcesForNation(
  nation: Nation,
  opts?: { shared?: boolean; staircasing?: boolean; nonResident?: boolean },
): OfficialSource[] {
  if (nation === "scotland") {
    const list: OfficialSource[] = [
      OFFICIAL_SOURCES.lbttResidential,
      OFFICIAL_SOURCES.lbttAds,
    ];
    if (opts?.shared || opts?.staircasing) {
      list.push(OFFICIAL_SOURCES.lbttLinked);
    }
    return list;
  }
  if (nation === "wales") {
    const list: OfficialSource[] = [OFFICIAL_SOURCES.lttRates];
    if (opts?.shared || opts?.staircasing) {
      list.push(OFFICIAL_SOURCES.lttShared);
    }
    return list;
  }

  const list: OfficialSource[] = [
    OFFICIAL_SOURCES.sdltResidential,
    OFFICIAL_SOURCES.sdltHigher,
  ];
  if (opts?.shared || opts?.staircasing) {
    list.push(OFFICIAL_SOURCES.sdltShared);
  }
  if (opts?.staircasing) {
    list.push(OFFICIAL_SOURCES.sdltStaircasing);
  }
  if (opts?.nonResident) {
    list.push(OFFICIAL_SOURCES.sdltNonResident);
  }
  return list;
}

/** Flat list for the disclaimer footer. */
export function allPrimaryTaxSources(): OfficialSource[] {
  return [
    OFFICIAL_SOURCES.sdltResidential,
    OFFICIAL_SOURCES.sdltHigher,
    OFFICIAL_SOURCES.sdltShared,
    OFFICIAL_SOURCES.lbttResidential,
    OFFICIAL_SOURCES.lbttAds,
    OFFICIAL_SOURCES.lbttLinked,
    OFFICIAL_SOURCES.lttRates,
    OFFICIAL_SOURCES.lttShared,
  ];
}
