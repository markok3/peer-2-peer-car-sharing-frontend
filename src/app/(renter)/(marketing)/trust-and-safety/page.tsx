import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Camera,
  ClipboardList,
  EyeOff,
  Headset,
  LockKeyhole,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  Star,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import {
  CallToAction,
  ChecklistCard,
  IconCardGrid,
  MarketingHero,
  MarketingPage,
  MarketingSection,
  type IconItem,
} from "@/features/marketing";

export const metadata: Metadata = {
  title: "Trust & safety",
  description: `How ${siteConfig.name} keeps renters, hosts and their cars safe before, during and after every trip.`,
};

const before: IconItem[] = [
  {
    icon: BadgeCheck,
    title: "Checked driver's licences",
    description: "Renters can't book until our verification partner has checked their licence against a selfie. Expired licences are refused.",
  },
  {
    icon: Phone,
    title: "Verified hosts",
    description: "Every host verifies a mobile number with a text code, adds a profile photo and agrees to our safety and quality standards.",
  },
  {
    icon: LockKeyhole,
    title: "Secure payments",
    description: "Cards are handled by our payment provider with 3-D Secure. Hosts never see your card, and you never pay a host outside the app.",
  },
  {
    icon: EyeOff,
    title: "Private until booked",
    description: "Car pages show only the approximate area. The exact pick-up spot appears on the trip once it is confirmed.",
  },
  {
    icon: Star,
    title: "Two-way reviews",
    description: "Renters review cars and hosts, hosts review renters, and neither sees the other's review until both are in.",
  },
  {
    icon: MessageCircle,
    title: "Messages in one place",
    description: "Keep every conversation in the app, so our team can see what was agreed if there is ever a disagreement.",
  },
];

const during: IconItem[] = [
  {
    icon: Camera,
    title: "Check-in photos",
    description: "Renters photograph the car, the dashboard and the fuel before they drive, and confirm the damage the car already has.",
  },
  {
    icon: Wallet,
    title: "Security deposits",
    description: "Hosts can ask for a deposit, held on the renter's card during the trip and let go 24 hours after the return.",
  },
  {
    icon: Headset,
    title: "Support on every trip",
    description: "\"Get help with this trip\" on the trip page sends our team a request with the trip attached, and answers arrive in Messages.",
  },
];

const after: IconItem[] = [
  {
    icon: ClipboardList,
    title: "Check-out photos",
    description: "The same photos at the return, so both sides know how the car came back.",
  },
  {
    icon: Scale,
    title: "Resolution centre",
    description: "Damage claims have one home with both sides' photos and what to do next. Our team decides the ones the two of you can't agree on.",
  },
  {
    icon: ShieldCheck,
    title: "Hosts are paid",
    description: "If a renter doesn't pay an agreed claim within 30 days, we pay the host and collect from the renter ourselves.",
  },
];

const standards = [
  "Book and pay only through the app; never hand over cash or card details in chat",
  "Drive only if you are the verified renter on the trip, and lend the car to nobody else",
  "Follow the car's rules: distance included, smoking, pets",
  "Return the car on time, as clean as you found it, with the same fuel",
  "Hosts keep their cars roadworthy, insured and as described",
  "Treat each other with respect: no discrimination, threats or harassment",
];

export default function TrustAndSafetyPage() {
  return (
    <MarketingPage
      hero={
        <MarketingHero
          eyebrow="Trust & safety"
          title="Safety is built into every trip"
          description="From the licence check to the last photo, every step is designed so renters and hosts can trust each other, and know we are there when something goes wrong."
          image="https://images.unsplash.com/photo-1494697536454-6f39e2cc972d?auto=format&fit=crop&w=2000&q=80"
        />
      }
    >
      <MarketingSection id="before" eyebrow="Before the trip" title="Everyone is who they say they are">
        <IconCardGrid items={before} />
      </MarketingSection>

      <MarketingSection id="during" eyebrow="During the trip" title="The car's condition is on record">
        <IconCardGrid items={during} />
      </MarketingSection>

      <MarketingSection id="after" eyebrow="After the trip" title="Fair outcomes when something goes wrong">
        <IconCardGrid items={after} />
      </MarketingSection>

      <section aria-label="Community standards" className="grid gap-6 lg:grid-cols-2">
        <ChecklistCard
          title="Our community standards"
          description="Accounts that break them can be suspended or closed. You can always appeal."
          items={standards}
        />
        <ChecklistCard
          title="If there is an emergency"
          items={[
            "Call 112 for police, ambulance or fire",
            "Make sure everyone is safe and, if you can, take photos of the scene",
            "Tell your host and open \"Get help with this trip\" so we can follow up",
            "Don't agree a private settlement for damage: report it in the app",
          ]}
        />
      </section>

      <CallToAction title="Questions about safety?" description="Read the answers in the help centre or send our team a message.">
        <Button asChild size="lg">
          <Link href="/help">Visit the help centre</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/insurance-and-protection">Insurance &amp; protection</Link>
        </Button>
      </CallToAction>
    </MarketingPage>
  );
}
