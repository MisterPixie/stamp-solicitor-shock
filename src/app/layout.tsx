import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const sans = Manrope({
  variable: "--font-sans-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Stamp + Solicitor Shock — UK day-one cash calculator",
  description:
    "Estimate stamp duty / land tax, solicitor, survey and buffers — the cash UK buyers need on top of the mortgage.",
  openGraph: {
    title: "Stamp + Solicitor Shock",
    description:
      "UK home-buying cost calculator: SDLT / LBTT / LTT plus the day-one cash stack.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
