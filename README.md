# Cash Before Keys

UK home-buying **day-one cash** calculator: stamp / land tax + solicitor stack + buffers, before you celebrate an offer.

Built with **Next.js (App Router)** · Deployed on **Vercel** · Design patterns from **Mobbin** production apps (Starling fee stack, ANZ Plus results hero, Zillow payment calculator, Nutmeg forms, Lloyds serif/sans trust, Wise totals, Monzo segmented choices, Origin helper copy).

## Code layout (SOLID-ish)

- `src/lib/tax/` — tax domain: types, rates, regimes, purchase estimate, staircasing (barrel: `@/lib/tax`)
- `src/lib/purchase-pack/` — tenure / RtB / auction / HtB notes + defaults (kept out of the tax engine)
- `src/lib/scenario/` — share/compare: encode-decode URL payloads, scenario totals, A/B variants
- `src/lib/leads/` — lead validation + UTM attribution (API: `/api/leads` → marketplace)
- `src/lib/marketplace/` — anonymised leads, contact requests, approve/decline
- `src/lib/crypto/` — AES-256-GCM lead PII encryption + email blind index (server-only)
- `src/lib/auth/` — Auth.js magic-link (Resend) for buyers + partners
- `src/lib/email/` — Cash Before Keys branded HTML + plain-text Resend templates (magic link, contact request/decision, firm verification, GDPR deletion)
- `src/lib/billing/` — Stripe firm subscription + seats
- `src/lib/firm-verification/` — partner apply validation, free-mailer check, optional Companies House lookup, admin approve
- `src/db/` — Neon Postgres schema (Drizzle) + client
- `src/components/calculator/` — UI: inputs, buying/staircasing forms, results, compare panel, share controls, lead form
- `src/components/marketplace/` · `inbox/` · `partner/` · `admin/` — portal shells and actions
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
- Live day-one cash total + printable summary
- **Anonymised lead marketplace:** buyers list a deal (email required, phone optional); partners browse masked leads and request contact; buyers approve/decline via magic-link inbox (`/inbox`)
- **Lead PII at rest:** buyer name/email/phone/full postcode encrypted with AES-256-GCM (`PII_ENCRYPTION_KEY`); decrypted server-side only after approval
- **Partner verification:** firms apply at `/partner/apply` (legal name, CH and/or SRA/CLC number, work email, phone, regions, website). Status stays **pending** until Ryan approves at `/admin/firms`. Pending firms cannot browse leads, request contact, start billing, or invite seats.
- **Partner portal** (`/partner`): browse anonymised leads; request contact (unlimited while subscribed) — verified + subscribed firms only
- **Billing & seats** (`/partner/billing`): Stripe firm plan + seats; invite members by email (consumes a seat) after verification
- **Demo previews:** `/demo/partner`, `/demo/partner/apply`, `/demo/partner/pending`, `/demo/partner/billing`, `/demo/inbox` (sample data, no DB)
- **UTM attribution** still captured on submit for ops; open email-forward to partners is retired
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

- **England & Wales — pay in stages:** tax on the initial share premium only. Rent NPV and later staircasing are not modelled in the grant estimate.
- **England & Wales — market value election:** tax on full market value once; further staircasing assumed settled ([GOV.UK](https://www.gov.uk/stamp-duty-land-tax/shared-ownership-property), [GOV.WALES Schedule 15 social-housing guidance](https://www.gov.wales/land-transaction-tax-relief-certain-transactions-relating-social-housing-technical-guidance)).
- England FTB relief eligibility for shared ownership uses **full market value ≤ £500k**, while stages tax is charged on the premium.
- Deposit % applies to the **share price**, not the full market value.
- **Scotland:** LBTT on the **share premium only**. LBTT(S)A 2013 has no dedicated shared-ownership schedule / statutory MV election ([Revenue Scotland residential](https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property)). Shared equity (e.g. LIFT) is different and not modelled.

## Staircasing assumptions (MVP)

Mode toggle: **Buying** | **Staircasing** (for owners already holding a share).

- Inputs: current %, target %, current market value, optional landlord/HA, prior MV election (England/Wales), optional override of premiums already paid.
- **England & NI:** if stages path and target ≤ 80% → £0 further SDLT. If target &gt; 80% → GOV.UK linked formula: SDLT on total paid to date × (this premium ÷ total). Prior MV election → £0. FTB relief does **not** apply to staircasing ([GOV.UK](https://www.gov.uk/stamp-duty-land-tax/shared-ownership-property), [HMRC SDLTM29890](https://www.gov.uk/hmrc-internal-manuals/stamp-duty-land-tax-manual/sdltm29890)).
- **Wales:** same 80% relief + linked formula / MV-election settlement as England ([GOV.WALES](https://www.gov.wales/land-transaction-tax-relief-certain-transactions-relating-social-housing-technical-guidance)).
- **Scotland:** each step estimated on that step’s premium (no statutory 80% relief / MV election). Linked-arrangement edge cases: confirm with a solicitor ([Revenue Scotland LBTT4014](https://revenue.scot/taxes/land-buildings-transaction-tax/lbtt-legislation-guidance/lbtt4001-paying-submitting-lbtt-return/lbtt4013-linked-transactions/lbtt4014-calculating-amount-tax-chargeable-linked)).
- Prior paid default = current MV × current share % (assumes MV unchanged) — override if you know actual premiums paid.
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

### Demo marketplace UI (no Neon / Auth / Stripe)

Sample-data previews so you can see the marketplace without env vars:

| Path | What you see |
| --- | --- |
| `/` | Calculator + anonymised lead CTA |
| `/demo/inbox` | Buyer contact-request inbox (approve / decline) |
| `/demo/account/data` | Buyer DSAR preview (download / request deletion UI) |
| `/demo/partner` | Partner anonymised leads browse |
| `/demo/partner/apply` | Firm verification application form |
| `/demo/partner/pending` | Pending verification gate UI |
| `/demo/partner/billing` | Billing, seats, and invite members |
| `/gdpr` | UK GDPR & data rights policy (draft) |
| `/account/data` | Authenticated buyer: download Excel ZIP / request erasure |

`noindex` on the demo routes. Actions that hit APIs will fail until real env is wired.

## Lead marketplace (env)

See `.env.example` for the full list. On Vercel (Production + Preview):

| Vars | Purpose |
| --- | --- |
| `DATABASE_URL` (+ optional `DATABASE_URL_UNPOOLED`) | Neon Postgres (pooled for app) |
| `AUTH_SECRET` · `AUTH_URL` | Auth.js |
| `NEXT_PUBLIC_APP_URL` | Public site URL (intent: `https://cashbeforekeys.co.uk`) |
| `AUTH_RESEND_KEY` · `EMAIL_FROM` | Magic-link + notification email |
| `PII_ENCRYPTION_KEY` · optional `PII_ENCRYPTION_KEY_PREVIOUS` | AES-256-GCM for lead name/email/phone/postcode (`openssl rand -base64 32`) |
| `LEAD_NOTIFY_EMAIL` / `LEAD_TO_EMAIL` | Optional ops ping (attribution included; no partner PII) |
| `LEGAL_ENTITY_NAME` · `LEGAL_ADDRESS` · `LEGAL_CONTACT_EMAIL` | Operator details on legal pages + footer (contact falls back to `LEAD_NOTIFY_EMAIL`) |
| `LEGAL_COMPANY_NUMBER` | Optional company number once incorporated |
| `STRIPE_SECRET_KEY` · `STRIPE_WEBHOOK_SECRET` · `STRIPE_PRICE_FIRM_ID` · `STRIPE_PRICE_SEAT_ID` | Firm plan + seats |
| `FIRM_MONTHLY_GBP` · `SEAT_MONTHLY_GBP` | Placeholder display prices (default 79 / 29) |
| `PARTNER_ADMIN_EMAILS` and/or `PARTNER_ADMIN_SECRET` | Ryan approve path for `/admin/firms` |
| `PARTNER_ADMIN_NOTIFY_EMAIL` | Optional ping on new firm applications |
| `COMPANIES_HOUSE_API_KEY` | Optional live CH lookup (omit to only store the number) |
| `CRON_SECRET` | Authorizes `/api/cron/purge-pii` (Vercel Cron Bearer); see `vercel.json` |

### Ryan — approve the first firms

1. Set `PARTNER_ADMIN_SECRET` (and/or `PARTNER_ADMIN_EMAILS=you@…`) on Vercel.
2. Run migrations through `0004_purge_rate_limits` (`npm run db:migrate` or `db:push`).
3. Open `/admin/firms`, unlock with the secret (or sign in with an allowlisted email).
4. Click **Approve** on a pending firm — they get an email and can then subscribe / invite seats / browse leads.
5. Optional: set `COMPANIES_HOUSE_API_KEY` later for live company-name hints on apply; without it we only store the CH number.
6. Set `CRON_SECRET` so Vercel Cron can call `/api/cron/purge-pii` (see `vercel.json`).

### Ryan — Vercel setup notes

1. **Neon:** Vercel → Project → Storage → create/connect Neon. Copy `DATABASE_URL` (and unpooled if offered).
2. **Migrate:** `npm run db:push` (or `db:migrate`) against that URL.
3. **Auth:** set `AUTH_SECRET` (`openssl rand -base64 32`), `AUTH_URL=https://cashbeforekeys.co.uk`.
4. **PII encryption:** generate `PII_ENCRYPTION_KEY` with `openssl rand -base64 32` and set it on Production + Preview (server-only; never `NEXT_PUBLIC_`). Required before lead submit works.
5. **Resend:** verify sending domain; set `AUTH_RESEND_KEY` + `EMAIL_FROM`.
6. **Stripe:** create Product “Firm plan” (£79/mo) and “Extra seat” (£29/mo); paste Price IDs. Webhook → `/api/stripe/webhook` for `checkout.session.completed` + `customer.subscription.*`.
7. **Partner admin:** set `PARTNER_ADMIN_SECRET` and/or `PARTNER_ADMIN_EMAILS` so you can approve firms at `/admin/firms`.
8. **Seed a partner (dev only):** `SEED_FIRM_EMAIL=… SEED_FORCE_ACTIVE=1 npm run db:seed` seeds an **already approved** firm for local testing.

Privacy rule: partners never see buyer email/phone until the buyer approves that firm in `/inbox`. Contact fields are encrypted at rest; plaintext is decrypted only on the server for approval emails, approved partner views, and the buyer’s own DSAR Excel ZIP export (`/account/data` → `my-data-YYYY-MM-DD.zip` with separate spreadsheets). Erasure marks leads for purge and emails confirmation; `vercel.json` cron `/api/cron/purge-pii` (needs `CRON_SECRET`) scrubs encrypted contact fields after the schedule window. Daily abuse soft-caps apply to partner apply, lead listing, magic-link sends, and firm contact requests. Billing/legal retention exceptions are documented on `/gdpr`.

Legacy `LEAD_PARTNERS_JSON` / Formspree open-forward paths are no longer the primary delivery — marketplace approve/decline replaces them.

## SEO guides

| Path | Calculator deep link |
| --- | --- |
| [`/uk-stamp-duty-buying-costs`](https://cashbeforekeys.co.uk/uk-stamp-duty-buying-costs) | Home calculator |
| [`/uk-shared-ownership-stamp-duty-costs`](https://cashbeforekeys.co.uk/uk-shared-ownership-stamp-duty-costs) | Shared-ownership buying mode (`?s=` payload) |
| [`/uk-staircasing-costs`](https://cashbeforekeys.co.uk/uk-staircasing-costs) | Staircasing mode (`?s=` payload) |

Sitemap: [`/sitemap.xml`](https://cashbeforekeys.co.uk/sitemap.xml)

## Deploy

Push to GitHub and link the repo on Vercel (Next.js auto-detected), or `vercel --prod`.

Live: https://cashbeforekeys.co.uk
