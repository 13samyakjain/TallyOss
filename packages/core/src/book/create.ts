/** Creating an empty book. */

import type { Book } from "./types.js";

/** A book with no ledgers and no vouchers. */
export function emptyBook(): Book {
  return { ledgers: new Map(), vouchers: [] };
}
