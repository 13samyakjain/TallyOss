/** Turning a ledger's opening balance into a signed amount. */

import { negate, type Money } from "../money/index.js";
import { isDebitSide } from "../side.js";
import type { Ledger } from "./types.js";

/** Opening balance as a signed amount: positive for debit, negative for credit. */
export function signedOpeningBalance(ledger: Ledger): Money {
  return isDebitSide(ledger.openingSide) ? ledger.openingBalance : negate(ledger.openingBalance);
}
