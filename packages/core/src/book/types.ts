/** The shape of a book of accounts. */

import type { Ledger } from "../ledger/index.js";
import type { Voucher } from "../voucher/index.js";

/** The set of ledgers (by unique name) and the vouchers posted against them. */
export interface Book {
  readonly ledgers: ReadonlyMap<string, Ledger>;
  readonly vouchers: readonly Voucher[];
}
