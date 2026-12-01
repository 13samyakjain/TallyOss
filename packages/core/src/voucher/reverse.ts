/** Reversing a posted voucher. */

import { flipSide } from "../side.js";
import { createVoucher } from "./create.js";
import type { ReverseOptions, Voucher } from "./types.js";

/**
 * Builds a reversing voucher: same ledgers and amounts with every side flipped.
 *
 * Accounting rule: posted vouchers are never edited, so a mistake is cancelled
 * by a reversal that is itself a new, balanced voucher. The original is left
 * untouched, and the default narration points back at it.
 */
export function reverse(v: Voucher, opts: ReverseOptions): Voucher {
  return createVoucher({
    id: opts.id,
    date: opts.date,
    type: v.type,
    narration: opts.narration ?? `Reversal of voucher ${v.id}`,
    entries: v.entries.map((e) => ({ ledger: e.ledger, side: flipSide(e.side), amount: e.amount })),
  });
}
