/** Summing the debit and credit sides of a voucher. */

import { ZERO, add, type Money } from "../money/index.js";
import type { Side } from "../side.js";
import type { Voucher, VoucherEntry } from "./types.js";

/** Sums the entries on one side. @internal */
export function totalForSide(entries: readonly VoucherEntry[], side: Side): Money {
  return entries.filter((e) => e.side === side).reduce<Money>((total, e) => add(total, e.amount), ZERO);
}

/** Sum of all debit entries of a voucher. */
export function totalDebits(v: Voucher): Money {
  return totalForSide(v.entries, "Dr");
}

/** Sum of all credit entries of a voucher. */
export function totalCredits(v: Voucher): Money {
  return totalForSide(v.entries, "Cr");
}
