import { describe, expect, test } from "vitest";
import { addLedger, balanceOf, emptyBook, postVoucher, type Book } from "./book.js";
import { createLedger } from "./ledger.js";
import { paise } from "./money.js";
import { createVoucher } from "./voucher.js";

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

describe("balanceOf", () => {
  test("includes opening balances on both sides", () => {
    const book = sampleBook();
    expect(balanceOf(book, "Cash")).toBe(1000);
    expect(balanceOf(book, "Capital")).toBe(-1000);
  });

  test("accumulates correctly across several vouchers", () => {
    let book = sampleBook();
    book = postVoucher(book, voucher("V1", "Cash", "Capital", 500));
    book = postVoucher(book, voucher("V2", "Capital", "Cash", 200));
    book = postVoucher(book, voucher("V3", "Cash", "Capital", 50));
    expect(balanceOf(book, "Cash")).toBe(1000 + 500 - 200 + 50);
    expect(balanceOf(book, "Capital")).toBe(-(1000 + 500 - 200 + 50));
  });

  test("throws for an unknown ledger", () => {
    expect(() => balanceOf(sampleBook(), "Ghost")).toThrow(/Unknown ledger "Ghost"/);
  });
});
