/** The shape of a trial balance. */

import type { Money } from "../money/index.js";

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
