/** A numbered section of a legal page (Terms, Privacy): an anchor id, a heading, paragraphs and optional bullets. */
export type LegalSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};
