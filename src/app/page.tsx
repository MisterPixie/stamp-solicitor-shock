import type { Metadata } from "next";
import Calculator from "@/components/Calculator";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} — UK day-one cash calculator`,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <main id="calculator">
      <Calculator />
    </main>
  );
}
