import type { Metadata } from "next";
import { NotFoundContent } from "@/components/public/NotFoundContent";

export const metadata: Metadata = {
  title: "404 — Page not found",
  robots: { index: false, follow: true },
};

export default function FourZeroFourPage() {
  return <NotFoundContent />;
}
