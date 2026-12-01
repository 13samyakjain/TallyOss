/** The shape of a voucher and its entries. */

import type { Money } from "../money/index.js";
import type { Side } from "../side.js";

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

/** Every valid {@link VoucherType}, for validation and error messages. */
export const VOUCHER_TYPES: readonly VoucherType[] = [
  "Contra",
  "Payment",
  "Receipt",
  "Journal",
  "Sales",
  "Purchase",
  "Debit Note",
  "Credit Note",
];

/** The fewest entries a double entry can have: one debit and one credit. */
export const MIN_ENTRIES = 2;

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

/** Input accepted by `createVoucher`; narration defaults to empty. */
export interface VoucherInput {
  readonly id: string;
  readonly date: string;
  readonly type: VoucherType;
  readonly narration?: string;
  readonly entries: readonly VoucherEntry[];
}

/** Options for `reverse`. */
export interface ReverseOptions {
  readonly id: string;
  readonly date: string;
  readonly narration?: string;
}
