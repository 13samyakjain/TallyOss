/**
 * The Money type and the two internal guards every other money module uses.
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
 * precision. If that range ever becomes a constraint, `Money` can be migrated
 * to `bigint` without changing any public function name.
 */

/** An integer number of paise. Construct only via the functions in this module. */
export type Money = number & { readonly __money: unique symbol };

/** Paise in one rupee. */
export const PAISE_PER_RUPEE = 100;

/** Decimal places a rupee amount is written with. */
export const FRACTION_DIGITS = 2;

/**
 * Brands a value already known to be a safe integer as Money, normalising
 * negative zero to zero so that `-0` can never appear in a ledger.
 * @internal
 */
export function brand(n: number): Money {
  return (n === 0 ? 0 : n) as Money;
}

/**
 * Brands an arithmetic result, failing loudly if precision was lost.
 * @internal
 * @throws if the result is not a safe integer.
 */
export function checked(n: number, operation: string): Money {
  if (!Number.isSafeInteger(n)) {
    throw new Error(
      `Money overflow in ${operation}: result ${n} is not a safe integer (limit is +/-${Number.MAX_SAFE_INTEGER} paise)`,
    );
  }
  return brand(n);
}
