import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { EARNINGS_RELEASE_DAYS, LegalDocument, PLATFORM_FEE_PERCENT, type LegalSection } from "@/features/marketing";

export const metadata: Metadata = {
  title: "Policies",
  description: `Cancellations, deposits, damage, reviews and the other rules every ${siteConfig.name} trip follows.`,
};

const sections: LegalSection[] = [
  {
    id: "booking",
    title: "Booking and requests",
    paragraphs: [
      "A booking is for whole calendar days, from the pick-up day to the return day. Hosts set how much notice they need and the shortest and longest trip they accept.",
      "Cars with instant booking are confirmed as soon as the payment hold succeeds. Other bookings are requests: the host has 24 hours to accept or decline, or until the pick-up day starts if that is sooner. A request nobody answers expires.",
      "Accepting a request declines any other requests for the same days.",
    ],
  },
  {
    id: "payments",
    title: "Payments",
    paragraphs: [
      "We calculate the price: the daily price times the days, plus any delivery fee. We hold it on your card when you book and charge it when the trip is confirmed. A declined or expired request releases the hold.",
      `Hosts receive the trip price less our ${PLATFORM_FEE_PERCENT}% fee. Their share is released ${EARNINGS_RELEASE_DAYS} days after the trip ends and then paid to their bank account.`,
    ],
  },
  {
    id: "cancellations",
    title: "Cancellations and refunds",
    paragraphs: ["Renters can cancel a confirmed trip from the trip page until pick-up."],
    bullets: [
      "Cancel at least 24 hours before pick-up: full refund.",
      "Cancel within an hour of booking, whenever the pick-up is: full refund.",
      "Cancel later than that: everything except the first day's price is refunded.",
      "The host cancels: full refund, always, and the renter is told why.",
    ],
  },
  {
    id: "early-returns",
    title: "Early returns",
    paragraphs: [
      "During a trip the renter can ask to return the car earlier. The host may accept or decline, and when accepting may refund some or all of the full days not used. The refund applies once the car is returned on the agreed day.",
    ],
  },
  {
    id: "deposits",
    title: "Security deposits",
    paragraphs: [
      "A host may ask for a security deposit from €50 to €3,000 for a car. The renter sees it before booking and holds it on a saved card from the day before pick-up; the trip can't start until it is held.",
      "The deposit is a hold, not a charge. It is released 24 hours after the return unless the host has filed a damage claim by then, in which case it is kept and can pay towards the claim.",
    ],
  },
  {
    id: "damage",
    title: "Damage and claims",
    paragraphs: [
      "Renters record the car's condition with photos at check-in and check-out and confirm the damage already in the car's register. New damage they report is added to the register.",
      "A host can file a damage claim from the trip within 72 hours after the return day ends, with photos and the repair cost. The renter has 48 hours to accept or dispute it. Disputed and unanswered claims are decided by our team on the evidence from both sides.",
      "An accepted or decided claim is paid from the deposit first, then by the renter within 7 days. After that we may charge the renter's card, as agreed at checkout, and the renter can't book until it is paid. If it is still unpaid after 30 days, we pay the host and keep collecting from the renter.",
    ],
  },
  {
    id: "rules",
    title: "Rules of the road",
    paragraphs: ["Each car has its own rules, shown on the car page. Breaking them can lead to a claim or to the account being restricted."],
    bullets: [
      "Only the verified renter drives, and they must meet the car's minimum age and years of driving.",
      "Stay within the kilometres a day the host includes, if there is a limit. Kilometres over the trip's allowance are charged at the host's fee per km after the trip, from the odometer photos; you can dispute the charge on the trip page within 14 days.",
      "No smoking or pets unless the host allows them.",
      "Return the car on time, as clean as you found it and with the same fuel or charge.",
      "Fuel, tolls, parking and traffic fines during the trip are the renter's.",
    ],
  },
  {
    id: "reviews",
    title: "Reviews",
    paragraphs: [
      "After a completed trip, the renter reviews the car and host and the host reviews the renter, within 14 days. Neither sees the other's review until both have written or the 14 days are over.",
      "Reviews must be honest and about the trip. Hosts can reply once to a published review of their car.",
    ],
  },
  {
    id: "accounts",
    title: "Account restrictions and appeals",
    paragraphs: [
      "We may suspend or close an account, or remove a car, for safety reasons, for breaking these policies or our Terms, or for a damage claim left unpaid. We tell you why.",
      "You can appeal from the notice on the site. Our team reviews the appeal and answers in Messages.",
    ],
  },
];

export default function PoliciesPage() {
  return (
    <LegalDocument
      title="Policies"
      updated="9 December 2026"
      intro={
        <>
          The rules every trip follows, for renters and hosts alike. They are part of our{" "}
          <Link href="/terms" className="text-primary underline-offset-4 hover:underline">
            Terms of service
          </Link>
          ; how we handle your data is in our{" "}
          <Link href="/privacy" className="text-primary underline-offset-4 hover:underline">
            Privacy policy
          </Link>
          .
        </>
      }
      sections={sections}
    />
  );
}
