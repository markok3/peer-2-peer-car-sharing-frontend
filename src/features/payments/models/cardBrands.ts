const BRANDS: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  maestro: "Maestro",
  amex: "American Express",
  discover: "Discover",
  diners: "Diners Club",
  jcb: "JCB",
  unionpay: "UnionPay",
};

/** "Visa" for "visa"; unknown brands are just "Card". */
export function brandName(brand: string): string {
  return BRANDS[brand.toLowerCase()] ?? "Card";
}
