/** Addition, negation, comparison and predicates over Money. */

import { ZERO } from "./construct.js";
import { brand, checked, type Money } from "./types.js";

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
