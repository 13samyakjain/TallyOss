/** Trial balance: the check that total debits equal total credits across all ledgers. */

import { balanceOf, type Book } from "./book.js";
import { ZERO, abs, isNegative, isZero, sum, type Money } from "./money.js";

/** One ledger's net balance, shown in exactly one of the two columns. */
export interface TrialBalanceRow {
  readonly ledger: string;
  readonly group: string;
  readonly debit: Money;
  readonly credit: Money;
}

/** The full trial balance with column totals. */
export interface TrialBalance {
  readonly rows: readonly TrialBalanceRow[];
  readonly totalDebit: Money;
  readonly totalCredit: Money;
  readonly balanced: boolean;
}

/**
 * Builds the trial balance: one row per ledger sorted by name, each net
 * balance in the debit column (positive) or credit column (negative), the
 * other column ZERO. Accounting rule: because every posted voucher balances,
 * a book whose opening balances also balance must have equal totals; a
 * mismatch (`balanced === false`) means the opening balances do not tie.
 */
export function trialBalance(book: Book): TrialBalance {
  const rows = [...book.ledgers.values()]
    .map((ledger): TrialBalanceRow => {
      const net = balanceOf(book, ledger.name);
      return {
        ledger: ledger.name,
        group: ledger.group,
        debit: isNegative(net) || isZero(net) ? ZERO : net,
        credit: isNegative(net) ? abs(net) : ZERO,
      };
    })
    .sort((a, b) => (a.ledger < b.ledger ? -1 : a.ledger > b.ledger ? 1 : 0));

  const totalDebit = sum(rows.map((r) => r.debit));
  const totalCredit = sum(rows.map((r) => r.credit));
  return { rows, totalDebit, totalCredit, balanced: totalDebit === totalCredit };
}
