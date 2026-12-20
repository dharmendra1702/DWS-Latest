// Display-only minimum. Existing quotes, transaction records and Vault prices are untouched.
export const BUSINESS_MINIMUM = 19999;

export function packageTerms(row) {
  const name = row.name?.trim() || "Website";
  const startingAt = name.toLowerCase() === "business";
  const price = Math.max(startingAt ? BUSINESS_MINIMUM : 0, Number(row.price) || 0);
  const amount = "₹" + price.toLocaleString("en-IN");
  const label = row.service_label?.trim() || name + " Package";
  // Keep custom wording while refreshing embedded rupee amounts from the package.
  const cost = (startingAt ? "from " : "") + amount;
  const embedded = /(?:(?:starting )?from\s*)?₹\s*[\d,]+(?:\.\d+)?/i;
  const service = embedded.test(label) ? label.replace(embedded, cost)
    : row.service_label?.trim() && !startingAt ? label : label + " — " + cost;
  return { price, startingAt, service };
}
