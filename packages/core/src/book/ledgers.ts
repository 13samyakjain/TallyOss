/** Adding ledgers to a book. */

import type { Ledger } from "../ledger/index.js";
import type { Book } from "./types.js";

/**
 * Returns a new book with the ledger added; the input book is not modified.
 * @throws if the ledger name is already used.
 */
export function addLedger(book: Book, ledger: Ledger): Book {
  if (book.ledgers.has(ledger.name)) {
    throw new Error(`Duplicate ledger name "${ledger.name}": expected a name not already in the book`);
  }
  const ledgers = new Map(book.ledgers);
  ledgers.set(ledger.name, ledger);
  return { ledgers, vouchers: book.vouchers };
}
