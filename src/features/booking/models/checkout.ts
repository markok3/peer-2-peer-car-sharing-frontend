/** Checkout of a car for the chosen days (`start` is the pick-up day, `end` the return day). */
export const checkoutHref = (listingId: string, startDate: string, endDate: string) =>
  `/checkout/${encodeURIComponent(listingId)}?start=${startDate}&end=${endDate}`;
