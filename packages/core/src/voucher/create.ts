/** Creating a validated, immutable voucher. */

import { assertValidDate } from "./date.js";
import {
  assertBalanced,
  assertEnoughEntries,
  assertValidEntries,
  assertValidId,
  assertValidType,
} from "./validate.js";
import type { Voucher, VoucherInput } from "./types.js";

/**
 * Validates a voucher and returns a deeply frozen copy.
 *
 * Accounting rule: a posted voucher is never edited. Freezing the voucher, its
 * entry array and every entry means history cannot be rewritten by accident,
 * which is what makes the audit trail worth anything.
 *
 * @throws a specific error for each broken rule: id, type, entry count, entry
 * shape, amount sign, date, and debit/credit balance.
 */
export function createVoucher(input: VoucherInput): Voucher {
  assertValidId(input);
  assertValidType(input);
  assertEnoughEntries(input);
  assertValidEntries(input);
  assertValidDate(input.date, input.id);
  assertBalanced(input);

  const entries = input.entries.map((e) =>
    Object.freeze({ ledger: e.ledger, side: e.side, amount: e.amount }),
  );
  return Object.freeze({
    id: input.id,
    date: input.date,
    type: input.type,
    narration: input.narration ?? "",
    entries: Object.freeze(entries),
  });
}
