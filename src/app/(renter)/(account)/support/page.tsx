import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SupportCasesView } from "@/features/support";

export const metadata: Metadata = {
  title: "Support",
};

/** The renter's support requests. Needs a renter login (proxy.ts). */
export default function SupportPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
        <SupportCasesView side="renter" />
      </main>
      <SiteFooter />
    </>
  );
}
