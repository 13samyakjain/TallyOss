import { describe, expect, test } from "vitest";
import { addLedger, emptyBook, postVoucher, type Book } from "../index.js";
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

describe("postVoucher", () => {
  test("returns a new book and leaves the input book's vouchers unchanged", () => {
    const before = sampleBook();
    const after = postVoucher(before, voucher("V1", "Cash", "Capital", 500));
    expect(after).not.toBe(before);
    expect(before.vouchers).toHaveLength(0);
    expect(after.vouchers).toHaveLength(1);
  });

  test("rejects a voucher that references an unknown ledger", () => {
    expect(() => postVoucher(sampleBook(), voucher("V1", "Cash", "Ghost", 500))).toThrow(/unknown ledger.*"Ghost"/);
  });

  test("rejects a duplicate voucher id", () => {
    const book = postVoucher(sampleBook(), voucher("V1", "Cash", "Capital", 500));
    expect(() => postVoucher(book, voucher("V1", "Cash", "Capital", 100))).toThrow(/Duplicate voucher id "V1"/);
  });
});
