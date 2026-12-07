import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckoutView } from "@/features/booking";
import { getBookableCar } from "@/features/listing";

export const metadata: Metadata = {
  title: "Checkout",
};

/** Reads the car and the dates (per request), so it renders inside the page's <Suspense>. */
async function CheckoutForCar({ params, searchParams }: PageProps<"/checkout/[carId]">) {
  const [{ carId }, query] = await Promise.all([params, searchParams]);
  const car = await getBookableCar(carId);
  if (!car) notFound();
  const start = typeof query.start === "string" ? query.start : "";
  const end = typeof query.end === "string" ? query.end : "";
  return <CheckoutView car={car} startDate={start} endDate={end} />;
}

/** Checkout of a car for the days chosen on its page: book instantly or send a request. */
export default function CheckoutPage(props: PageProps<"/checkout/[carId]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-page px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
          <CheckoutForCar {...props} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
