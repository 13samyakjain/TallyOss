/**
 * Voucher validation rules.
 *
 * Each rule is asserted separately so that a rejection names exactly which
 * accounting invariant was broken, and where.
 */

import { formatAmount } from "../money/index.js";
import { isSide } from "../side.js";
import { totalForSide } from "./totals.js";
import { MIN_ENTRIES, VOUCHER_TYPES, type VoucherInput } from "./types.js";

/** @throws if the voucher id is blank. */
export function assertValidId(input: VoucherInput): void {
  if (input.id.trim() === "") {
    throw new Error(`Invalid voucher id ${JSON.stringify(input.id)}: expected a non-empty id`);
  }
}

/** @throws if the voucher type is not one of the eight standard types. */
export function assertValidType(input: VoucherInput): void {
  if (!VOUCHER_TYPES.includes(input.type)) {
    throw new Error(
      `Invalid voucher type ${JSON.stringify(input.type)} on voucher "${input.id}": expected one of ${VOUCHER_TYPES.join(", ")}`,
    );
  }
}

/** @throws if there are fewer than two entries. */
export function assertEnoughEntries(input: VoucherInput): void {
  if (input.entries.length < MIN_ENTRIES) {
    throw new Error(
      `Voucher "${input.id}" has ${input.entries.length} entries: expected at least ${MIN_ENTRIES} (a debit and a credit)`,
    );
  }
}

/**
 * @throws if any entry has a blank ledger, an invalid side, or a non-positive
 * amount. Direction is carried by `side`, so a negative amount is a mistake
 * rather than a shorthand for the other side.
 */
export function assertValidEntries(input: VoucherInput): void {
  input.entries.forEach((entry, index) => {
    const where = `entry #${index + 1} of voucher "${input.id}"`;
    if (entry.ledger.trim() === "") {
      throw new Error(`Invalid ledger name ${JSON.stringify(entry.ledger)} in ${where}: expected a non-empty name`);
    }
    if (!isSide(entry.side)) {
      throw new Error(`Invalid side ${JSON.stringify(entry.side)} in ${where}: expected "Dr" or "Cr"`);
    }
    if (!Number.isSafeInteger(entry.amount) || entry.amount <= 0) {
      throw new Error(
        `Invalid amount ${String(entry.amount)} paise in ${where} (ledger "${entry.ledger}"): expected a positive integer; direction is set by side, not sign`,
      );
    }
  });
}

/**
 * The double-entry invariant: total debits must equal total credits.
 * @throws with both totals in the message, since "unbalanced" alone is not
 * enough to find the offending entry.
 */
export function assertBalanced(input: VoucherInput): void {
  const debits = totalForSide(input.entries, "Dr");
  const credits = totalForSide(input.entries, "Cr");
  if (debits !== credits) {
    throw new Error(
      `Voucher "${input.id}" is unbalanced: total debits ${formatAmount(debits)} (${debits} paise) != total credits ${formatAmount(credits)} (${credits} paise)`,
    );
  }
}
