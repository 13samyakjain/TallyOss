/**
 * Side: whether an amount sits on the debit or the credit side of an account.
 *
 * This is its own module because both ledgers and vouchers depend on it, and
 * neither should have to import the other to get it.
 */

/** Which side of an account an amount sits on. */
export type Side = "Dr" | "Cr";

/** Returns the opposite side. Used when building reversing entries. */
export function flipSide(side: Side): Side {
  return side === "Dr" ? "Cr" : "Dr";
}

/** True when the side is a debit. */
export function isDebitSide(side: Side): boolean {
  return side === "Dr";
}

/** Narrows an unknown value to a {@link Side}. */
export function isSide(value: unknown): value is Side {
  return value === "Dr" || value === "Cr";
}
