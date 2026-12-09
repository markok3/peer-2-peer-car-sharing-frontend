import type { LucideIcon } from "lucide-react";

/** A card in a feature grid: an icon, a short title and a sentence or two. */
export type IconItem = {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Optional link under the text, such as a host portal page. */
  link?: { href: string; label: string };
};
