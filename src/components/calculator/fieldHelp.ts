/** Short plain-English blurbs for field info tips. */
export const FIELD_HELP = {
  mode: "Buying = first purchase or remortgage-to-buy. Staircasing = you already own a share and are buying more.",
  marketValue:
    "What the whole home is worth today. Shared ownership stamp and deposit use this figure (or your share of it).",
  fullMarketValue:
    "The 100% market value of the home — not just the share you’re buying. Used for tax method choice and share price.",
  location:
    "Stamp / land tax rules differ in England & NI (SDLT), Scotland (LBTT), and Wales (LTT).",
  buyerType:
    "First-time = never owned before (relief may apply). Next home = replacing your main home. Additional = second home or buy-to-let rates.",
  purchaseType:
    "How you’re buying: standard freehold/leasehold, shared ownership, Right to Buy / Acquire, or auction. Each changes deposit, tax notes, or fee defaults.",
  tenure:
    "Freehold = you own the building and land. Leasehold = you own the property for a fixed term and usually pay ground rent / service charge.",
  leaseYears:
    "Years left on the lease. Short leases (often under ~80 years) can be harder to mortgage and cost more to extend — this is a note, not a valuation.",
  groundRent:
    "Annual ground rent on the lease. Escalating or high ground rent can affect lenders — confirm the lease terms with your solicitor.",
  discountedPrice:
    "The price you actually pay after the Right to Buy / Right to Acquire discount. Stamp / land tax is estimated on this figure.",
  helpToBuy:
    "Remaining Help to Buy (or similar) equity loan. Shown as a cash note only — not a full redemption, interest, or staircasing calc.",
  auctionBuffer:
    "Extra day-one cash for auction pace: survey gaps, buildings insurance from exchange, and moving under pressure.",
  replacingMainResidence:
    "If you’re replacing your only or main home, higher rates may not apply (or can be reclaimed). Time limits apply — confirm with your solicitor.",
  initialShare:
    "The percentage you buy on day one. Deposit and (if paying stamp in stages) tax are based on this share’s price.",
  sharedMethod:
    "England & Wales: stages = tax the share premium now (staircasing later may add more); market-value election = tax full value once, usually £0 later. Scotland: LBTT is always on the share premium — no statutory election.",
  nonUkResident:
    "England & NI only. Non-UK residents usually pay an extra 2% SDLT surcharge on the taxable amount.",
  deposit:
    "Cash you put down on completion. Shown as £ and % of purchase price (or share / discounted price where relevant). Auctions often need ~10% on the day.",
  solicitor:
    "Legal fees to transfer the title and deal with the lender. Quotes often exclude searches and bank transfer fees.",
  searches:
    "Local authority and other checks (planning, drains, environment). Usually arranged through your solicitor.",
  survey:
    "Level 2 is a standard HomeBuyer report. Level 3 is a fuller building survey. Skipping means you accept more risk on the fabric.",
  mortgageFees:
    "Arrangement, valuation, and broker fees. Tick “roll into the loan” if they’ll be added to the mortgage instead of paid upfront.",
  removals:
    "A buffer for van hire, packing, storage, and cleaning — even if friends help.",
  furniture:
    "Optional buffer for beds, white goods, curtains, and the other bits first-time buyers often underestimate.",
  stairMarketValue:
    "Today’s full market value of the home. Your next share premium is this value × the extra % you’re buying.",
  stairBuyer:
    "Whether this is still your main home or an additional property. First-time buyer relief does not apply to staircasing (HMRC).",
  currentShare: "The percentage you already own under the shared-ownership lease.",
  targetShare:
    "The percentage you’ll own after this step. The gap is what you’re buying now.",
  landlord:
    "Optional name for your housing association or landlord — handy when you send the summary to a conveyancer.",
  priorElection:
    "England & Wales only: if you elected (or paid) on full market value at grant, further staircasing is usually £0 more tax. Scotland has no statutory market-value election.",
  finalStair:
    "Tick when this step takes you to 100% ownership (or freehold). Some tax rules treat the final step differently.",
  priorPaid:
    "Total you’ve already paid for shares (not rent). Used in the England/Wales over-80% linked formula.",
  stairValuation:
    "Housing associations usually need a RICS valuation before you can buy more shares.",
  stairHaAdmin:
    "Landlord / HA admin fee for the staircasing paperwork — check your lease for the exact amount.",
  stairSolicitor:
    "Conveyancing for a staircasing step is often lighter than a full purchase, but still not free.",
  projection:
    "Rough path from after this step to 100%, assuming today’s market value and the same fee stack each time. Not a quote.",
  premium:
    "Cash for the extra shares you’re buying on this step (market value × extra %). Often funded by remortgage.",
  stamp:
    "What HMRC (or Revenue Scotland / WRA) takes on this deal. Changes with price, location, and buyer situation.",
  dayOne:
    "Deposit plus fees due upfront, minus anything rolled into the mortgage — the number that usually shocks people.",
  stairCash:
    "Premium for the extra share + tax + staircasing fees. Even if remortgaged, it’s equity/cash you need lined up.",
} as const;

export type FieldHelpKey = keyof typeof FIELD_HELP;
