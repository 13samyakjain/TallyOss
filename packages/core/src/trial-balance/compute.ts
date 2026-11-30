/** Assembling the trial balance from a book. */

import type { Book } from "../book/index.js";
import { sum } from "../money/index.js";
import { rowFor } from "./row.js";
import type { TrialBalance } from "./types.js";

function byLedgerName(a: { ledger: string }, b: { ledger: string }): number {
  if (a.ledger < b.ledger) return -1;
  if (a.ledger > b.ledger) return 1;
  return 0;
}

/**
 * Builds the trial balance: one row per ledger sorted by name, with column totals.
 *
 * Accounting rule: because every posted voucher balances, a book whose opening
 * balances also balance must have equal column totals. A mismatch
 * (`balanced === false`) therefore means the opening balances do not tie, not
 * that a voucher is wrong.
 */
export function trialBalance(book: Book): TrialBalance {
  const rows = [...book.ledgers.values()].map((ledger) => rowFor(book, ledger)).sort(byLedgerName);
  const totalDebit = sum(rows.map((r) => r.debit));
  const totalCredit = sum(rows.map((r) => r.credit));
  return { rows, totalDebit, totalCredit, balanced: totalDebit === totalCredit };
}
