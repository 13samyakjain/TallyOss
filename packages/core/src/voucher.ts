/**
 * Vouchers: the immutable record of one balanced double-entry transaction.
 *
 * Accounting rules enforced here:
 * - A voucher has at least two entries (one debit and one credit side).
 * - Amounts are strictly positive; direction is carried by `side`, never by sign.
 * - Total debits must equal total credits (the double-entry invariant).
 * - A posted voucher is deeply frozen: books are corrected by posting a
 *   reversing voucher, never by editing history, which preserves the audit trail.
 */

import type { Side } from "./ledger.js";
import { ZERO, add, formatAmount, type Money } from "./money.js";

/** The eight standard voucher types. */
export type VoucherType =
  | "Contra"
  | "Payment"
  | "Receipt"
  | "Journal"
  | "Sales"
  | "Purchase"
  | "Debit Note"
  | "Credit Note";

const VOUCHER_TYPES: readonly VoucherType[] = [
  "Contra",
  "Payment",
  "Receipt",
  "Journal",
  "Sales",
  "Purchase",
  "Debit Note",
  "Credit Note",
];

const MIN_ENTRIES = 2;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** One debit or credit line of a voucher. */
export interface VoucherEntry {
  readonly ledger: string;
  readonly side: Side;
  readonly amount: Money;
}

/** A posted, balanced, deeply frozen transaction. */
export interface Voucher {
  readonly id: string;
  readonly date: string;
  readonly type: VoucherType;
  readonly narration: string;
  readonly entries: readonly VoucherEntry[];
}

/** Input accepted by {@link createVoucher}; narration defaults to empty. */
export interface VoucherInput {
  readonly id: string;
  readonly date: string;
  readonly type: VoucherType;
  readonly narration?: string;
  readonly entries: readonly VoucherEntry[];
}

/** Options for {@link reverse}. */
export interface ReverseOptions {
  readonly id: string;
  readonly date: string;
  readonly narration?: string;
}

function assertValidDate(date: string, voucherId: string): void {
  const match = DATE_PATTERN.exec(date);
  if (match === null) {
    throw new Error(`Invalid date ${JSON.stringify(date)} on voucher "${voucherId}": expected format YYYY-MM-DD`);
  }
  const [, year = "", month = "", day = ""] = match;
  const probe = new Date(Date.UTC(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10)));
  const isRealDate =
    probe.getUTCFullYear() === parseInt(year, 10) &&
    probe.getUTCMonth() === parseInt(month, 10) - 1 &&
    probe.getUTCDate() === parseInt(day, 10);
  if (!isRealDate) {
    throw new Error(`Invalid date ${JSON.stringify(date)} on voucher "${voucherId}": not a real calendar date`);
  }
}

function assertValidEntry(entry: VoucherEntry, index: number, voucherId: string): void {
  const where = `entry #${index + 1} of voucher "${voucherId}"`;
  if (entry.ledger.trim() === "") {
    throw new Error(`Invalid ledger name ${JSON.stringify(entry.ledger)} in ${where}: expected a non-empty name`);
  }
  if (entry.side !== "Dr" && entry.side !== "Cr") {
    throw new Error(`Invalid side ${JSON.stringify(entry.side)} in ${where}: expected "Dr" or "Cr"`);
  }
  if (!Number.isSafeInteger(entry.amount) || entry.amount <= 0) {
    throw new Error(
      `Invalid amount ${String(entry.amount)} paise in ${where} (ledger "${entry.ledger}"): expected a positive integer; direction is set by side, not sign`,
    );
  }
}

function totalFor(entries: readonly VoucherEntry[], side: Side): Money {
  return entries.filter((e) => e.side === side).reduce<Money>((total, e) => add(total, e.amount), ZERO);
}

/** Sum of all debit entries of a voucher. */
export function totalDebits(v: Voucher): Money {
  return totalFor(v.entries, "Dr");
}

/** Sum of all credit entries of a voucher. */
export function totalCredits(v: Voucher): Money {
  return totalFor(v.entries, "Cr");
}

/**
 * Validates a voucher and returns a deeply frozen copy.
 * @throws a specific error for each broken rule: id, type, entry count, entry
 * shape, amount sign, date, and debit/credit balance (with both totals shown).
 */
export function createVoucher(input: VoucherInput): Voucher {
  if (input.id.trim() === "") {
    throw new Error(`Invalid voucher id ${JSON.stringify(input.id)}: expected a non-empty id`);
  }
  if (!VOUCHER_TYPES.includes(input.type)) {
    throw new Error(`Invalid voucher type ${JSON.stringify(input.type)} on voucher "${input.id}": expected one of ${VOUCHER_TYPES.join(", ")}`);
  }
  if (input.entries.length < MIN_ENTRIES) {
    throw new Error(
      `Voucher "${input.id}" has ${input.entries.length} entries: expected at least ${MIN_ENTRIES} (a debit and a credit)`,
    );
  }
  input.entries.forEach((entry, index) => assertValidEntry(entry, index, input.id));
  assertValidDate(input.date, input.id);

  const debits = totalFor(input.entries, "Dr");
  const credits = totalFor(input.entries, "Cr");
  if (debits !== credits) {
    throw new Error(
      `Voucher "${input.id}" is unbalanced: total debits ${formatAmount(debits)} (${debits} paise) != total credits ${formatAmount(credits)} (${credits} paise)`,
    );
  }

  const entries = input.entries.map((e) => Object.freeze({ ledger: e.ledger, side: e.side, amount: e.amount }));
  return Object.freeze({
    id: input.id,
    date: input.date,
    type: input.type,
    narration: input.narration ?? "",
    entries: Object.freeze(entries),
  });
}

/**
 * Builds a reversing voucher: same ledgers and amounts with every side flipped.
 * Accounting rule: posted vouchers are never edited; a mistake is cancelled by
 * a reversal that is itself a new, balanced voucher. The original is untouched.
 */
export function reverse(v: Voucher, opts: ReverseOptions): Voucher {
  return createVoucher({
    id: opts.id,
    date: opts.date,
    type: v.type,
    narration: opts.narration ?? `Reversal of voucher ${v.id}`,
    entries: v.entries.map((e) => ({ ledger: e.ledger, side: e.side === "Dr" ? "Cr" : "Dr", amount: e.amount })),
  });
}
