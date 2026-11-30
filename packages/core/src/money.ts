/**
 * Money: integer paise, never floating point.
 *
 * WHY FLOATS ARE BANNED
 * ---------------------
 * IEEE-754 doubles cannot represent most decimal fractions exactly:
 * `0.1 + 0.2 !== 0.3`. In a ledger every voucher must balance to the paisa,
 * and every error is carried forward into balances. A one-paisa float error
 * per voucher compounds until the trial balance no longer ties, and then
 * nobody can say which entry is wrong. So every amount in this library is a
 * whole number of paise (1 rupee = 100 paise) held in a branded `number`.
 *
 * SAFE RANGE
 * ----------
 * Values are limited to `Number.MAX_SAFE_INTEGER` paise (about 90 trillion
 * rupees), far beyond any realistic book. Every operation checks that its
 * result is still a safe integer and throws rather than silently losing
 * precision. If that range ever becomes a constraint, the `Money` type can be
 * migrated to `bigint` without changing the public function names.
 */

/** An integer number of paise. Construct only via the functions in this module. */
export type Money = number & { readonly __money: unique symbol };

const PAISE_PER_RUPEE = 100;
const FRACTION_DIGITS = 2;
const INDIAN_GROUP_SIZE = 2;
const FIRST_GROUP_SIZE = 3;
const AMOUNT_PATTERN = /^(-?)(\d+)(?:\.(\d+))?$/;

/** Brands a verified safe integer as Money, normalising negative zero to zero. */
function brand(n: number): Money {
  return (n === 0 ? 0 : n) as Money;
}

/** Ensures an arithmetic result is still a safe integer. */
function checked(n: number, operation: string): Money {
  if (!Number.isSafeInteger(n)) {
    throw new Error(
      `Money overflow in ${operation}: result ${n} is not a safe integer (limit is +/-${Number.MAX_SAFE_INTEGER} paise)`,
    );
  }
  return brand(n);
}

/** Zero paise. */
export const ZERO: Money = brand(0);

/**
 * Creates Money from a count of paise.
 * @throws if `n` is not a safe integer.
 */
export function paise(n: number): Money {
  if (!Number.isSafeInteger(n)) {
    throw new Error(`Invalid paise value ${String(n)}: expected a safe integer number of paise`);
  }
  return brand(n);
}

/**
 * Creates Money from whole rupees (1 rupee = 100 paise).
 * @throws if `n` is not an integer, or the result is not a safe integer.
 */
export function rupees(n: number): Money {
  if (!Number.isInteger(n)) {
    throw new Error(`Invalid rupees value ${String(n)}: expected a whole number (use parseAmount for decimals)`);
  }
  return checked(n * PAISE_PER_RUPEE, "rupees");
}

/**
 * Parses a decimal rupee string such as "1234.56", "-0.07", "1,23,456.78" or "12".
 * Works on the integer and fractional digit strings separately; the whole value
 * is never passed through a float parser.
 * @throws on empty, malformed, or more-than-2-fractional-digit input.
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
 * Formats paise as a rupee string with Indian digit grouping and exactly 2
 * decimals: 12345678 -> "1,23,456.78", 100 -> "1.00", -5000 -> "-50.00".
 */
export function formatAmount(m: Money): string {
  const magnitude = Math.abs(m);
  const wholeRupees = Math.floor(magnitude / PAISE_PER_RUPEE);
  const fraction = magnitude - wholeRupees * PAISE_PER_RUPEE;
  const sign = m < 0 ? "-" : "";
  return `${sign}${groupIndian(String(wholeRupees))}.${String(fraction).padStart(FRACTION_DIGITS, "0")}`;
}

/** Returns a + b. @throws if the result is not a safe integer. */
export function add(a: Money, b: Money): Money {
  return checked(a + b, "add");
}

/** Returns a - b. @throws if the result is not a safe integer. */
export function subtract(a: Money, b: Money): Money {
  return checked(a - b, "subtract");
}

/** Returns -a. */
export function negate(a: Money): Money {
  return brand(-a);
}

/** Sums a list of amounts (ZERO for an empty list). */
export function sum(items: readonly Money[]): Money {
  return items.reduce<Money>((total, item) => add(total, item), ZERO);
}

/** True when the amount is exactly zero. */
export function isZero(m: Money): boolean {
  return m === 0;
}

/** True when the amount is below zero. */
export function isNegative(m: Money): boolean {
  return m < 0;
}

/** Absolute value. */
export function abs(m: Money): Money {
  return brand(Math.abs(m));
}

/** Three-way comparison: -1 if a < b, 0 if equal, 1 if a > b. */
export function compare(a: Money, b: Money): -1 | 0 | 1 {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * Computes `m * numerator / denominator` using integer arithmetic only,
 * rounding half away from zero (so 2.5 -> 3 and -2.5 -> -3). Use for tax and
 * percentage maths: 18% of 123456 paise is `multiplyRate(m, 18, 100)` = 22222.
 * @throws if numerator/denominator are not safe integers, the denominator is
 * zero, or an intermediate product is not a safe integer.
 */
export function multiplyRate(m: Money, numerator: number, denominator: number): Money {
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator)) {
    throw new Error(
      `Invalid rate ${String(numerator)}/${String(denominator)}: numerator and denominator must be safe integers`,
    );
  }
  if (denominator === 0) {
    throw new Error(`Invalid rate ${numerator}/0: denominator must not be zero`);
  }
  const product = m * numerator;
  if (!Number.isSafeInteger(product)) {
    throw new Error(`Money overflow in multiplyRate: ${m} * ${numerator} is not a safe integer`);
  }
  const negativeResult = product < 0 !== denominator < 0;
  const dividend = Math.abs(product);
  const divisor = Math.abs(denominator);
  const remainder = dividend % divisor;
  const quotient = (dividend - remainder) / divisor;
  // remainder >= divisor - remainder  <=>  2 * remainder >= divisor, without overflow.
  const roundedMagnitude = remainder >= divisor - remainder ? quotient + 1 : quotient;
  return checked(negativeResult ? -roundedMagnitude : roundedMagnitude, "multiplyRate");
}
