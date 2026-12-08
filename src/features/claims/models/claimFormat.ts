export const formatClaimMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(amount);

export const formatClaimDay = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

export const formatClaimMoment = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso),
  );

/** Lists of claims: the host's (all, or one car's), the renter's, or one trip's. */
export type ClaimListKey = `mine` | `mine:${string}` | `about-me` | `trip:${string}`;
