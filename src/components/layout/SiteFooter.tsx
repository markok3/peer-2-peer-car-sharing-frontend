import Link from "next/link";
import { Globe } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { searchPathFor, serviceArea } from "@/config/serviceArea";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "./BrandLogo";

const columns = [
  {
    title: siteConfig.name,
    links: [
      { label: "About", href: "/about" },
      { label: "Team", href: "/team" },
      { label: "Policies", href: "/policies" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Book a car", href: "/search" },
      { label: "Trust & safety", href: "/trust-and-safety" },
      { label: "Get help", href: "/help" },
      { label: "How it works", href: "/how-it-works" },
    ],
  },
  {
    title: "Hosting",
    links: [
      { label: "List your car", href: "/list-your-car" },
      { label: "Calculator", href: "/earnings-calculator" },
      { label: "Host tools", href: "/host-tools" },
      { label: "Insurance & protection", href: "/insurance-and-protection" },
    ],
  },
  {
    title: "Locations",
    links: [
      ...serviceArea.cities
        .filter((city) => city.featured)
        .slice(0, 4)
        .map((city) => ({ label: city.name, href: searchPathFor(city.name) })),
      { label: `All of ${serviceArea.country}`, href: "/locations" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t bg-card">
      <div className="mx-auto max-w-page px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.2fr_repeat(4,1fr)]">
          <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
            <BrandLogo />
            <p className="max-w-xs text-body-sm text-muted-foreground">
              Book cars from local hosts, or share your own car and earn when you are not driving it.
            </p>
          </div>
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <h3 className="text-label text-foreground">{column.title}</h3>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-body-sm text-muted-foreground hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Separator className="my-8" />
        <div className="flex flex-col gap-3 text-body-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {siteConfig.name}. Car sharing in {serviceArea.country}.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-1.5">
              <Globe className="size-4" /> English (EUR)
            </span>
            <Link href="/terms" className="hover:text-foreground">Terms</Link>
            <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
