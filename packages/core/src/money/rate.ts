/**
 * Applying a rate to Money: percentages, tax rates, and apportionment.
 *
 * Kept separate from plain arithmetic because this is the only money
 * operation that has to divide, and therefore the only one that has to make a
 * rounding decision.
 */

import { checked, type Money } from "./types.js";

/**
 * Computes `m * numerator / denominator` using integer arithmetic only,
 * rounding half away from zero (so 2.5 -> 3 and -2.5 -> -3). Use for tax and
 * percentage maths: 18% of 123456 paise is `multiplyRate(m, 18, 100)` = 22222.
 *
 * @throws if numerator or denominator are not safe integers, the denominator
 * is zero, or an intermediate product is not a safe integer.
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
