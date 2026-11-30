/** Validating and creating ledger accounts. */

import { findGroup } from "../groups/index.js";
import { ZERO, isNegative } from "../money/index.js";
import { isSide } from "../side.js";
import type { Ledger, LedgerInput } from "./types.js";

/**
 * Validates and creates a frozen ledger. The name is trimmed.
 *
 * Accounting rule: the opening balance is a magnitude and its direction is
 * carried by `openingSide`, so a negative opening balance is rejected rather
 * than silently reinterpreted as the other side.
 *
 * @throws on an empty name, an unknown group, a negative opening balance, or
 * an opening side that is neither "Dr" nor "Cr".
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
  if (!isSide(openingSide)) {
    throw new Error(`Invalid opening side ${JSON.stringify(openingSide)} for ledger "${name}": expected "Dr" or "Cr"`);
  }

  return Object.freeze({ name, group: input.group, openingBalance, openingSide });
}
