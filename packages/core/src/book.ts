/**
 * Book: an in-memory, immutable aggregate of ledgers and posted vouchers.
 * Every operation returns a new Book; inputs are never mutated.
 */

import { signedOpeningBalance, type Ledger } from "./ledger.js";
import { add, subtract, type Money } from "./money.js";
import type { Voucher } from "./voucher.js";

/** The set of ledgers (by unique name) and the vouchers posted against them. */
export interface Book {
  readonly ledgers: ReadonlyMap<string, Ledger>;
  readonly vouchers: readonly Voucher[];
}

/** A book with no ledgers and no vouchers. */
export function emptyBook(): Book {
  return { ledgers: new Map(), vouchers: [] };
}

/** Returns a new book with the ledger added. @throws if the name is already used. */
export function addLedger(book: Book, ledger: Ledger): Book {
  if (book.ledgers.has(ledger.name)) {
    throw new Error(`Duplicate ledger name "${ledger.name}": expected a name not already in the book`);
  }
  const ledgers = new Map(book.ledgers);
  ledgers.set(ledger.name, ledger);
  return { ledgers, vouchers: book.vouchers };
}

/**
 * Returns a new book with the voucher appended.
 * @throws if any referenced ledger is missing, or the voucher id was already posted.
 */
export function postVoucher(book: Book, voucher: Voucher): Book {
  if (book.vouchers.some((v) => v.id === voucher.id)) {
    throw new Error(`Duplicate voucher id "${voucher.id}": expected an id not already posted`);
  }
  const missing = [...new Set(voucher.entries.map((e) => e.ledger))].filter((name) => !book.ledgers.has(name));
  if (missing.length > 0) {
    throw new Error(
      `Voucher "${voucher.id}" references unknown ledger(s): ${missing.map((m) => `"${m}"`).join(", ")}; add them to the book first`,
    );
  }
  return { ledgers: book.ledgers, vouchers: [...book.vouchers, voucher] };
}

/**
 * Signed balance of a ledger including its opening balance:
 * positive = debit balance, negative = credit balance.
 * @throws if the ledger is not in the book.
 */
export function balanceOf(book: Book, ledgerName: string): Money {
  const ledger = book.ledgers.get(ledgerName);
  if (ledger === undefined) {
    throw new Error(`Unknown ledger "${ledgerName}": expected a ledger that was added to the book`);
  }
  let balance = signedOpeningBalance(ledger);
  for (const voucher of book.vouchers) {
    for (const entry of voucher.entries) {
      if (entry.ledger !== ledgerName) continue;
      balance = entry.side === "Dr" ? add(balance, entry.amount) : subtract(balance, entry.amount);
    }
  }
  return balance;
}
