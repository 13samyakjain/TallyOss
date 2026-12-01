import { describe, expect, test } from "vitest";
import { addLedger, emptyBook, type Book } from "../index.js";
import { createLedger } from "../index.js";
import { paise } from "../index.js";
import { createVoucher } from "../index.js";

function sampleBook(): Book {
  let book = emptyBook();
  book = addLedger(book, createLedger({ name: "Cash", group: "Cash-in-hand", openingBalance: paise(1000), openingSide: "Dr" }));
  book = addLedger(book, createLedger({ name: "Capital", group: "Capital Account", openingBalance: paise(1000), openingSide: "Cr" }));
  return book;
}

function voucher(id: string, drLedger: string, crLedger: string, amount: number) {
  return createVoucher({
    id,
    date: "2026-04-01",
    type: "Journal",
    entries: [
      { ledger: drLedger, side: "Dr", amount: paise(amount) },
      { ledger: crLedger, side: "Cr", amount: paise(amount) },
    ],
  });
}

describe("addLedger", () => {
  test("returns a new book and leaves the original unchanged", () => {
    const before = emptyBook();
    const after = addLedger(before, createLedger({ name: "Cash", group: "Cash-in-hand" }));
    expect(after).not.toBe(before);
    expect(before.ledgers.size).toBe(0);
    expect(after.ledgers.size).toBe(1);
  });

  test("rejects a duplicate ledger name", () => {
    expect(() => addLedger(sampleBook(), createLedger({ name: "Cash", group: "Cash-in-hand" }))).toThrow(
      /Duplicate ledger name "Cash"/,
    );
  });
});
