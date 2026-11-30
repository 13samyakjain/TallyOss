/** Turning one ledger into one trial balance row. */

import { balanceOf, type Book } from "../book/index.js";
import { ZERO, abs, isNegative } from "../money/index.js";
import type { Ledger } from "../ledger/index.js";
import type { TrialBalanceRow } from "./types.js";

/**
 * Builds the row for one ledger, placing its net balance in the debit column
 * when positive and the credit column when negative. The unused column is ZERO
 * rather than absent, so the two columns always sum independently.
 */
export function rowFor(book: Book, ledger: Ledger): TrialBalanceRow {
  const net = balanceOf(book, ledger.name);
  const isCredit = isNegative(net);
  return {
    ledger: ledger.name,
    group: ledger.group,
    debit: isCredit ? ZERO : net,
    credit: isCredit ? abs(net) : ZERO,
  };
}
