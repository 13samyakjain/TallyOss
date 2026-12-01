/**
 * Formatting Money as a rupee string.
 *
 * Indian digit grouping puts the last three digits together and then groups in
 * pairs, so 12345678 paise is "1,23,456.78" and not "123,456.78".
 */

import { FRACTION_DIGITS, PAISE_PER_RUPEE, type Money } from "./types.js";

const FIRST_GROUP_SIZE = 3;
const INDIAN_GROUP_SIZE = 2;

/** Groups a digit string Indian style: last 3 digits, then pairs (1,23,456). */
function groupIndian(digits: string): string {
  if (digits.length <= FIRST_GROUP_SIZE) return digits;
  const head = digits.slice(0, -FIRST_GROUP_SIZE);
  const tail = digits.slice(-FIRST_GROUP_SIZE);
  const pairs: string[] = [];
  for (let end = head.length; end > 0; end -= INDIAN_GROUP_SIZE) {
    pairs.unshift(head.slice(Math.max(0, end - INDIAN_GROUP_SIZE), end));
  }
  return `${pairs.join(",")},${tail}`;
}

/**
 * Formats paise as a rupee string with Indian digit grouping and exactly two
 * decimals: 12345678 -> "1,23,456.78", 100 -> "1.00", -5000 -> "-50.00".
 */
export function formatAmount(m: Money): string {
  const magnitude = Math.abs(m);
  const wholeRupees = Math.floor(magnitude / PAISE_PER_RUPEE);
  const fraction = magnitude - wholeRupees * PAISE_PER_RUPEE;
  const sign = m < 0 ? "-" : "";
  return `${sign}${groupIndian(String(wholeRupees))}.${String(fraction).padStart(FRACTION_DIGITS, "0")}`;
}
