import { describe, expect, test } from "vitest";
import { addLedger, balanceOf, emptyBook, postVoucher, type Book } from "../index.js";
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
