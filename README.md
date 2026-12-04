# Stamp + Solicitor Shock

UK home-buying **day-one cash** calculator: stamp / land tax + solicitor stack + buffers, before you celebrate an offer.

Built with **Next.js (App Router)** · Deployed on **Vercel** · Design patterns from **Mobbin** production apps (Starling fee stack, ANZ Plus results hero, Zillow payment calculator, Nutmeg forms, Lloyds serif/sans trust, Wise totals, Monzo segmented choices, Origin helper copy).

## Features

- Purchase price / market value, nation (England & NI / Scotland / Wales), buyer type, deposit %
- Purchase type: **standard** or **shared ownership** (initial share % + stages vs market-value election)
- Optional England & NI **non-UK resident +2%** surcharge
- SDLT / LBTT / LTT estimates (incl. additional-property / ADS / higher rates)
- Editable solicitor, searches, survey (L2/L3), mortgage fees (optional roll-in), removals, furniture
- Live day-one cash total + shareable / printable summary + soft mailto CTA
- Mobile-first single page; estimates only (not tax or legal advice)

## Shared ownership assumptions (MVP)

- **Pay in stages:** tax on the initial share premium only. Rent NPV and later staircasing are not modelled.
- **Market value election:** tax on full market value once; further staircasing assumed settled for SDLT.
- England FTB relief eligibility for shared ownership uses **full market value ≤ £500k**, while stages tax is charged on the premium ([GOV.UK shared ownership](https://www.gov.uk/stamp-duty-land-tax/shared-ownership-property)).
- Deposit % applies to the **share price**, not the full market value.
- Scotland/Wales shared ownership uses the same stages vs full-MV pattern as an estimate — confirm with a solicitor.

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
