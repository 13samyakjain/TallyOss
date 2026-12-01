/** Posting vouchers to a book. */

import type { Voucher } from "../voucher/index.js";
import type { Book } from "./types.js";

/**
 * Returns a new book with the voucher appended; the input book is not modified.
 *
 * Accounting rule: posting is append-only. A voucher can only reference
 * ledgers that already exist, so an entry can never be stranded against an
 * account that was never opened.
 *
 * @throws if any referenced ledger is missing, or the voucher id was already posted.
 */
export function postVoucher(book: Book, voucher: Voucher): Book {
  if (book.vouchers.some((v) => v.id === voucher.id)) {
    throw new Error(`Duplicate voucher id "${voucher.id}": expected an id not already posted`);
  }
  const referenced = [...new Set(voucher.entries.map((e) => e.ledger))];
  const missing = referenced.filter((name) => !book.ledgers.has(name));
  if (missing.length > 0) {
    throw new Error(
      `Voucher "${voucher.id}" references unknown ledger(s): ${missing.map((m) => `"${m}"`).join(", ")}; add them to the book first`,
    );
  }
  return { ledgers: book.ledgers, vouchers: [...book.vouchers, voucher] };
}
