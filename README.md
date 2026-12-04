# Stamp + Solicitor Shock

UK home-buying **day-one cash** calculator: stamp / land tax + solicitor stack + buffers, before you celebrate an offer.

Built with **Next.js (App Router)** · Deployed on **Vercel** · Design patterns from **Mobbin** production apps (Starling fee stack, ANZ Plus results hero, Zillow payment calculator, Nutmeg forms, Lloyds serif/sans trust, Wise totals, Monzo segmented choices, Origin helper copy).

## Code layout (SOLID-ish)

- `src/lib/tax/` — tax domain: types, rates, regimes, purchase estimate, staircasing (barrel: `@/lib/tax`)
- `src/lib/purchase-pack/` — tenure / RtB / auction / HtB notes + defaults (kept out of the tax engine)
- `src/lib/scenario/` — share/compare: encode-decode URL payloads, scenario totals, A/B variants
- `src/components/calculator/` — UI: inputs, buying/staircasing forms, results, compare panel, share controls
- `src/components/Calculator.tsx` — public re-export for the page

## Features

- Purchase price / market value, nation (England & NI / Scotland / Wales), buyer type, deposit %
- Purchase-type pack: **standard**, **shared ownership**, **Right to Buy**, **Right to Acquire**, **auction**
- Tenure notes: freehold / leasehold (remaining term + ground rent as cost notes, not a lease engine)
- RtB / RtA: tax on **discounted** consideration (eligibility / caps not validated)
- Help to Buy equity loan residual as a cash **note** (not a full redemption calc)
- Auction: ~10% deposit nudge, faster solicitor default, editable auction buffer in day-one
- Additional dwellings: **replacing main residence** relief toggle (estimate at main / next-home rates)
- Optional England & NI **non-UK resident +2%** surcharge
- SDLT / LBTT / LTT estimates (incl. additional-property / ADS / higher rates)
- Editable solicitor, searches, survey (L2/L3), mortgage fees (optional roll-in), removals, furniture
- Live day-one cash total + printable summary + soft mailto CTA
- **Scenario compare:** side-by-side A/B deals (e.g. SO stages vs MV election, or two staircase steps)
- **Shareable URL:** inputs encoded in `?s=` (no account) — Copy link restores the same scenario
- Mobile-first single page; estimates only (not tax or legal advice)

## Purchase-type pack assumptions (MVP)

- **Leasehold notes:** remaining term + annual ground rent are informational only — no lease extension / marriage-value model.
- **Right to Buy / Right to Acquire:** stamp / land tax estimated on the discounted price paid; full market value is shown for context. Discount eligibility, caps, and cost floors are not checked.
- **Help to Buy residual:** outstanding equity loan shown as a muted stack note — not added to day-one purchase cash and not a redemption / interest engine.
- **Auction:** deposit defaults toward 10% and solicitor toward a faster-conveyancing figure when you switch into auction; buffer is included in day-one cash.
- **Replacing main residence:** when buyer type is Additional, the toggle estimates tax at next-home / main rates. Reclaim windows and formal claims are out of scope.

## Shared ownership assumptions (MVP)

- **Pay in stages:** tax on the initial share premium only. Rent NPV and later staircasing are not modelled.
- **Market value election:** tax on full market value once; further staircasing assumed settled for SDLT.
- England FTB relief eligibility for shared ownership uses **full market value ≤ £500k**, while stages tax is charged on the premium ([GOV.UK shared ownership](https://www.gov.uk/stamp-duty-land-tax/shared-ownership-property)).
- Deposit % applies to the **share price**, not the full market value.
- Scotland/Wales shared ownership uses the same stages vs full-MV pattern as an estimate — confirm with a solicitor.

## Staircasing assumptions (MVP)

Mode toggle: **Buying** | **Staircasing** (for owners already holding a share).

- Inputs: current %, target %, current market value, optional landlord/HA, prior MV election, optional override of premiums already paid.
- **England & NI:** if stages path and target ≤ 80% → £0 further SDLT. If target &gt; 80% → GOV.UK linked formula: SDLT on total paid to date × (this premium ÷ total). Prior MV election → £0. FTB relief does **not** apply to staircasing ([GOV.UK](https://www.gov.uk/stamp-duty-land-tax/shared-ownership-property), [HMRC SDLTM29890](https://www.gov.uk/hmrc-internal-manuals/stamp-duty-land-tax-manual/sdltm29890)).
- Prior paid default = current MV × current share % (assumes MV unchanged) — override if you know actual premiums paid.
- **Scotland / Wales:** tax estimated on this step’s premium only — confirm with a solicitor.
- Fee stack defaults: lighter solicitor, valuation, HA admin, mortgage fees (editable).
- Cost-to-100% projection: equal step sizes, flat MV, same fees each step. Rent NPV and historic tax out of scope.

## Land-tax rates (sourced for this build)

**Checked:** 3 December 2026 (Europe/London).

| Nation | Regime | Source |
| --- | --- | --- |
| England & NI | SDLT residential from **1 Apr 2025**; FTB 0% to £300k / 5% to £500k; higher rates +5pp (5/7/10/15/17%) | [GOV.UK SDLT rates](https://www.gov.uk/stamp-duty-land-tax/residential-property-rates), [higher rates](https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property) |
| Scotland | LBTT bands (nil £145k; FTB nil £175k); **ADS 8%** of price from **5 Dec 2024** | [Revenue Scotland residential](https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property), [ADS](https://revenue.scot/taxes/land-buildings-transaction-tax/additional-dwelling-supplement-ads) |
| Wales | LTT main from **10 Oct 2022**; higher rates from **11 Dec 2024** | [GOV.WALES LTT rates](https://www.gov.wales/land-transaction-tax-rates-and-bands) |

Sanity examples encoded in `src/lib/tax.ts` (e.g. England £295k next-home SDLT £4,750; FTB £500k £10,000; additional £300k £20,000 per GOV.UK).

## Local

```bash
npm install
npm run dev
```

## Deploy

Push to GitHub and link the repo on Vercel (Next.js auto-detected), or `vercel --prod`.
