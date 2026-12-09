import type { Metadata } from "next";
import Link from "next/link";
import { serviceArea } from "@/config/serviceArea";
import { siteConfig } from "@/config/site";
import { LegalDocument, PLATFORM_FEE_PERCENT, type LegalSection } from "@/features/marketing";

export const metadata: Metadata = {
  title: "Terms of service",
  description: `The agreement between you and ${siteConfig.name} when you rent or share a car.`,
};

const name = siteConfig.name;

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    paragraphs: [
      `These terms are an agreement between you and ${name}, which runs the ${name} website and host portal (the "platform"). By creating an account or booking or listing a car, you accept them, together with our Policies and our Privacy policy.`,
      `${name} is a marketplace. The car is the host's; the rental agreement for a trip is between the renter and the host. ${name} provides the platform, verifies users, processes payments and handles support and disputes.`,
    ],
  },
  {
    id: "accounts",
    title: "Accounts",
    paragraphs: [
      "Renter and host accounts are separate, each with its own login. You must be at least 18, give accurate information and keep your login details to yourself. You are responsible for what happens under your account.",
    ],
    bullets: [
      "Renters must verify a valid driver's licence before booking and meet each car's minimum age and years of driving.",
      "Hosts must verify a mobile number, set up a payout account and only list cars they are allowed to share.",
      "One person, one account of each kind. Accounts can't be sold or transferred.",
    ],
  },
  {
    id: "renting",
    title: "Renting a car",
    paragraphs: [
      "When a booking is confirmed, you agree to the trip on the terms shown at checkout: the dates, the price, the car's rules, any delivery and any security deposit. You agree that only you will drive the car, that you will use it lawfully and with care, and that you will return it on time, in the same condition and with the same fuel or charge.",
      "You are responsible during the trip for fuel, tolls, parking, traffic and parking fines, and for damage you cause, as set out in our Policies.",
    ],
  },
  {
    id: "hosting",
    title: "Sharing a car",
    paragraphs: [
      `You confirm that you own the car or have the right to share it, that it is registered in ${serviceArea.country}, roadworthy and covered by valid compulsory motor insurance, and that your listing is accurate. You agree to our safety and quality standards and to honour the trips you accept.`,
      "You set your price, availability and rules. You may not ask renters to pay outside the platform or add charges the platform didn't show them.",
    ],
  },
  {
    id: "payments",
    title: "Payments and fees",
    paragraphs: [
      `Renters pay the price shown at checkout. Payments are processed by our payment provider; ${name} collects them on behalf of hosts. Hosts receive the trip price less our service fee, currently ${PLATFORM_FEE_PERCENT}%, after the release period described in our Policies.`,
      "Cancellations and refunds follow the cancellation policy in force when the trip was booked.",
    ],
  },
  {
    id: "damage",
    title: "Damage, claims and deposits",
    paragraphs: [
      "Damage to the car during a trip is handled through damage claims in the Resolution centre, as set out in our Policies. When you book, you authorise us to use your security deposit and, if a claim you accepted or that our team decided is not paid within 7 days, to charge the card you booked with.",
      "Our team's decision on a disputed claim is final within the platform. It doesn't affect your right to go to court.",
    ],
  },
  {
    id: "conduct",
    title: "Your conduct",
    paragraphs: ["You agree not to:"],
    bullets: [
      "Use the car for paid passenger transport, deliveries for hire, racing, off-road driving or anything illegal",
      "Let anyone other than the verified renter drive",
      "Harass, threaten or discriminate against anyone",
      "Post false listings or reviews, or misuse other people's data",
      "Interfere with the platform or try to get around its security",
    ],
  },
  {
    id: "suspension",
    title: "Suspension and closing your account",
    paragraphs: [
      "We may suspend or close an account, or remove a listing, if you break these terms or our Policies, if there is a safety risk, or if a damage claim is left unpaid. We tell you the reason and you can appeal.",
      "You can close your account at any time in your settings. Trips already booked, amounts owed and our legal obligations to keep certain records continue after closing.",
    ],
  },
  {
    id: "liability",
    title: "Liability",
    paragraphs: [
      `${name} is not a car rental company or an insurer and doesn't own the cars. Within the limits of the law, we are not liable for the condition of a car, for what hosts or renters do, or for indirect losses. Nothing in these terms limits liability that the law doesn't allow us to limit, or your rights as a consumer.`,
    ],
  },
  {
    id: "changes",
    title: "Changes and governing law",
    paragraphs: [
      "We may update these terms. If a change is significant we tell you before it applies, and trips already booked keep the terms they were booked under.",
      `These terms are governed by the law of ${serviceArea.country}. If we can't resolve a disagreement through support, the competent courts in Skopje decide, unless consumer law gives you the right to go to your local court.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of service"
      updated="9 December 2026"
      intro={
        <>
          Plain-language terms for renting and sharing cars on {name}. The day-to-day rules, such as cancellations and
          deposits, are in our{" "}
          <Link href="/policies" className="text-primary underline-offset-4 hover:underline">
            Policies
          </Link>
          .
        </>
      }
      sections={sections}
    />
  );
}
