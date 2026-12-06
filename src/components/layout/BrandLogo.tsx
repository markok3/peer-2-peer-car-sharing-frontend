import Link from "next/link";
import { CarFront } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Placeholder logo: brand-pink mark and the wordmark. */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 rounded-md", className)} aria-label={`${siteConfig.name} home`}>
      <span className="flex size-9 items-center justify-center rounded-md bg-brand text-brand-foreground">
        <CarFront className="size-5" />
      </span>
      <span className="text-h4 font-bold tracking-tight text-secondary dark:text-foreground">{siteConfig.name}</span>
    </Link>
  );
}
