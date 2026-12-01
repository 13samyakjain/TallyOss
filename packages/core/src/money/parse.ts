/**
 * Parsing rupee strings into Money.
 *
 * The integer and fractional digit groups are parsed separately with
 * `parseInt` on pure digit strings. The value as a whole is never handed to a
 * float parser, so there is no point at which it could be rounded.
 */

import { negate } from "./arithmetic.js";
import { FRACTION_DIGITS, PAISE_PER_RUPEE, checked, type Money } from "./types.js";

const AMOUNT_PATTERN = /^(-?)(\d+)(?:\.(\d+))?$/;

/**
 * Parses a decimal rupee string such as "1234.56", "-0.07", "1,23,456.78" or "12".
 *
 * Commas are stripped without checking their position, so "1,2,3" parses as 123.
 * The parser is lenient on separator placement and strict on everything else.
 *
 * @throws on empty, malformed, or more-than-two-fractional-digit input.
 */
export function parseAmount(input: string): Money {
  const text = input.trim().replace(/,/g, "");
  if (text === "") {
    throw new Error(`Invalid amount ${JSON.stringify(input)}: expected a decimal like "1234.56", got empty input`);
  }
  const match = AMOUNT_PATTERN.exec(text);
  if (match === null) {
    throw new Error(`Invalid amount ${JSON.stringify(input)}: expected digits with an optional ".dd" fraction`);
  }
  const [, sign = "", integerDigits = "", fractionDigits = ""] = match;
  if (fractionDigits.length > FRACTION_DIGITS) {
    throw new Error(
      `Invalid amount ${JSON.stringify(input)}: at most ${FRACTION_DIGITS} decimal places allowed, got ${fractionDigits.length}`,
    );
  }
  const wholeRupees = parseInt(integerDigits, 10);
  const fractionPaise = parseInt(fractionDigits.padEnd(FRACTION_DIGITS, "0"), 10);
  const magnitude = checked(wholeRupees * PAISE_PER_RUPEE + fractionPaise, "parseAmount");
  return sign === "-" ? negate(magnitude) : magnitude;
}
