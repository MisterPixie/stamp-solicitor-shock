/**
 * Placeholder firm subscription pricing (GBP).
 * Override with env; create matching Stripe Prices in Dashboard.
 */
export const PRICING = {
  /** Monthly firm plan includes 1 seat */
  firmMonthlyGbp: Number(process.env.FIRM_MONTHLY_GBP ?? 79),
  /** Each additional seat beyond the included one */
  seatMonthlyGbp: Number(process.env.SEAT_MONTHLY_GBP ?? 29),
  includedSeats: 1,
} as const;

export function monthlyTotalGbp(seatCount: number): number {
  const seats = Math.max(1, Math.floor(seatCount));
  const extra = Math.max(0, seats - PRICING.includedSeats);
  return PRICING.firmMonthlyGbp + extra * PRICING.seatMonthlyGbp;
}

export function stripePriceIds() {
  return {
    firm: process.env.STRIPE_PRICE_FIRM_ID ?? "",
    seat: process.env.STRIPE_PRICE_SEAT_ID ?? "",
  };
}
