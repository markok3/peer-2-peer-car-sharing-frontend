import type { Metadata } from "next";
import Link from "next/link";
import { serviceArea } from "@/config/serviceArea";
import { siteConfig } from "@/config/site";
import { LegalDocument, type LegalSection } from "@/features/marketing";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `What personal data ${siteConfig.name} collects, why, who it is shared with and your rights.`,
};

const name = siteConfig.name;

const sections: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    paragraphs: [
      `${name} is the controller of the personal data described here. We process it under the Law on Personal Data Protection of ${serviceArea.country}, which follows the EU's General Data Protection Regulation (GDPR).`,
    ],
  },
  {
    id: "what",
    title: "What we collect",
    paragraphs: ["We collect only what we need to run trips safely:"],
    bullets: [
      "Account details: your name, email address and login, and for hosts a mobile number and profile photo",
      "Driver's licence check: the result from our verification partner, and the licence's number and validity dates",
      "Trips: bookings, messages, check-in and check-out photos, odometer and fuel readings, reviews and support requests",
      "Locations: the pick-up spot of a listed car, delivery addresses, and the parking spot you share at the end of a delivered trip",
      "Payments: which card you used (brand and last four digits), payment and payout history. Full card numbers go only to our payment provider",
      "Technical data: the session cookie that keeps you logged in, and logs we keep to secure the platform",
    ],
  },
  {
    id: "why",
    title: "Why we use it",
    paragraphs: ["We use your data on these legal grounds:"],
    bullets: [
      "To provide the service you asked for (the contract): bookings, payments, payouts, messages and support",
      "To keep the platform safe (our legitimate interest): verifying drivers, preventing fraud, settling damage claims",
      "To meet legal duties: accounting records and requests from authorities",
      "With your consent: optional emails such as tips and offers, which you can turn off in your notification settings",
    ],
  },
  {
    id: "sharing",
    title: "Who we share it with",
    paragraphs: [
      "Hosts and renters see what they need for a trip: a host sees the renter's name and reviews; a renter sees the host's first name and photo, and the exact pick-up spot once the trip is confirmed.",
      "We use service providers who process data for us under contract: our payment provider (cards, payments and payouts), our ID verification partner (licence checks), our map provider (addresses and maps), and our email and text message providers. We don't sell personal data.",
    ],
  },
  {
    id: "retention",
    title: "How long we keep it",
    paragraphs: [
      "We keep account data while your account is open. After you close it, we keep what the law or a pending claim requires, such as payment records for accounting, and delete or anonymise the rest. History that another person relies on, such as their trip with you or a published review, stays with them.",
    ],
  },
  {
    id: "rights",
    title: "Your rights",
    paragraphs: ["You can ask us to:"],
    bullets: [
      "Show you the data we hold about you, and give you a copy",
      "Correct data that is wrong",
      "Delete data we no longer need, or stop or limit how we use it",
      "Stop sending you optional emails, at any time",
    ],
  },
  {
    id: "security",
    title: "Security",
    paragraphs: [
      "Logins go through our own identity service with optional two-step verification. Access tokens stay on our servers, payment details stay with our payment provider, and staff can see only what their work needs.",
    ],
  },
  {
    id: "contact",
    title: "Contact and complaints",
    paragraphs: [
      "To use your rights or ask about your data, send us a request from the help centre. We answer within one month.",
      `If you aren't happy with our answer, you can complain to the Agency for Personal Data Protection of ${serviceArea.country}.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy policy"
      updated="9 December 2026"
      intro={
        <>
          How {name} handles your personal data, in plain words. For the rules of using the platform, see our{" "}
          <Link href="/terms" className="text-primary underline-offset-4 hover:underline">
            Terms of service
          </Link>
          .
        </>
      }
      sections={sections}
    />
  );
}
