/** Constructing Money from numbers. */

import { PAISE_PER_RUPEE, brand, checked, type Money } from "./types.js";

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
