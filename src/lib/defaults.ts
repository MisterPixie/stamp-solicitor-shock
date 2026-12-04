export const DEFAULTS = {
  purchasePrice: 350_000,
  depositPct: 10,
  solicitor: 1_800,
  searches: 400,
  surveyLevel2: 500,
  surveyLevel3: 1_000,
  mortgageFees: 999,
  removals: 800,
  furniture: 2_000,
  /** Staircasing — lighter conveyancing + common extras */
  stairCurrentShare: 40,
  stairTargetShare: 60,
  stairSolicitor: 950,
  stairValuation: 400,
  stairHaAdmin: 250,
  stairMortgageFees: 999,
  stairStepSize: 10,
} as const;

export const COPY = {
  stamp:
    "What HMRC (or Revenue Scotland / WRA) takes on this purchase. Changes with price, where the home is, and whether it’s additional property.",
  solicitor:
    "Legal work to transfer the title. Often quoted low, then searches and bank transfer fees appear.",
  searches:
    "Checks for planning, roads, drainage, environmental issues. Usually bundled by your solicitor.",
  survey:
    "Level 2 (HomeBuyer) vs Level 3 (Building Survey). Skip this and you gamble on damp, roof, and electrics.",
  mortgage:
    "Arrangement, valuation, and broker fees if any. Some are added to the loan; some are due upfront.",
  removals:
    "Van, packing, storage, cleaning. Set a floor even if mates help for pizza.",
  furniture:
    "Curtains, fridge, beds. Optional; many first-buys underestimate it.",
  auctionBuffer:
    "Extra cash for auction pace — survey gaps, buildings insurance from exchange, and packing under pressure.",
  helpToBuy:
    "Equity loan still owed (Homes England or equivalent). A cash note only — not a full redemption or interest calc.",
  dayOne:
    "Deposit + the stack above − anything rolled into the mortgage. This is the number that shocks people.",
  stairCash:
    "Premium for the extra share + tax + staircasing fees. Often funded by remortgage — this is still cash/equity you need lined up.",
  stairValuation:
    "Housing associations usually need a RICS valuation before you buy more shares.",
  stairHaAdmin:
    "Landlord / HA admin fee for the staircasing paperwork — check your lease.",
  stairSolicitor:
    "Staircasing conveyancing is often lighter than a full purchase, but still not free.",
  cta: "Want real quotes, not averages?",
  leadIntro:
    "Request a conveyancer or broker quote. We’ll pass your details (and optional deal summary) to a matching partner when one is configured for your source — otherwise to our team. This is an introduction only, not a formal instruction.",
  leadConsent:
    "I’m happy to be contacted about a quote. I understand this isn’t legal, tax, or mortgage advice, and that a partner (or our team) may email or call me.",
  leadFcaDisclosure:
    "We introduce you to conveyancers or mortgage brokers. We do not give mortgage advice or arrange mortgages. Mortgage advice is regulated by the Financial Conduct Authority (FCA) and can only be given by an authorised firm. Submitting this form does not create a solicitor–client or broker relationship. If a partner pays a referral fee for an introduction, we’ll disclose that when we know of the arrangement.",
  leadDisclaimer:
    "Estimates only — not tax or legal advice. Don’t share passwords or payment card details here. Partners may contact you by email or phone about a quote.",
  footer:
    "Estimates only, not tax or legal advice. Rates change; confirm with your solicitor.",
} as const;
