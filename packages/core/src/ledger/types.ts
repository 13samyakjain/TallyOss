/** The shape of a ledger account. */

import type { Money } from "../money/index.js";
import type { Side } from "../side.js";

/** A ledger account with its opening balance. */
export interface Ledger {
  readonly name: string;
  readonly group: string;
  readonly openingBalance: Money;
  readonly openingSide: Side;
}

/** Input accepted by `createLedger`; opening balance defaults to zero Dr. */
export interface LedgerInput {
  readonly name: string;
  readonly group: string;
  readonly openingBalance?: Money;
  readonly openingSide?: Side;
}
