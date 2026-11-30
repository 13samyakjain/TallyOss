/** Ledger accounts: a named account that belongs to one account group. */

import { findGroup } from "./groups.js";
import { ZERO, isNegative, negate, type Money } from "./money.js";

/** Which side of the account an amount sits on: debit or credit. */
export type Side = "Dr" | "Cr";

/** A ledger account with its opening balance. */
export interface Ledger {
  readonly name: string;
  readonly group: string;
  readonly openingBalance: Money;
  readonly openingSide: Side;
}

/** Input accepted by {@link createLedger}; opening balance defaults to zero Dr. */
export interface LedgerInput {
  readonly name: string;
  readonly group: string;
  readonly openingBalance?: Money;
  readonly openingSide?: Side;
}

/**
 * Validates and creates a frozen ledger. The name is trimmed.
 * Accounting rule: the opening balance is a magnitude and its direction is
 * carried by `openingSide`, so a negative opening balance is rejected.
 * @throws on an empty name, an unknown group, or a negative opening balance.
 */
export function createLedger(input: LedgerInput): Ledger {
  const name = input.name.trim();
  if (name === "") {
    throw new Error(`Invalid ledger name ${JSON.stringify(input.name)}: expected a non-empty name`);
  }
  if (findGroup(input.group) === undefined) {
    throw new Error(`Invalid group "${input.group}" for ledger "${name}": expected a predefined account group`);
  }
  const openingBalance = input.openingBalance ?? ZERO;
  if (isNegative(openingBalance)) {
    throw new Error(
      `Invalid opening balance ${openingBalance} paise for ledger "${name}": expected zero or positive (use openingSide for direction)`,
    );
  }
  const openingSide = input.openingSide ?? "Dr";
  if (openingSide !== "Dr" && openingSide !== "Cr") {
    throw new Error(`Invalid opening side ${JSON.stringify(openingSide)} for ledger "${name}": expected "Dr" or "Cr"`);
  }
  return Object.freeze({ name, group: input.group, openingBalance, openingSide });
}

/** Opening balance as a signed amount: positive for debit, negative for credit. */
export function signedOpeningBalance(l: Ledger): Money {
  return l.openingSide === "Dr" ? l.openingBalance : negate(l.openingBalance);
}
