/** Which natures normally carry a debit balance. */

import type { AccountNature } from "./types.js";

/**
 * True for natures whose normal balance is a debit (Asset and Expense).
 *
 * Accounting rule: debits increase assets and expenses; credits increase
 * liabilities, income and capital.
 */
export function isDebitNature(nature: AccountNature): boolean {
  return nature === "Asset" || nature === "Expense";
}
