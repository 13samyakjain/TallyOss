import { describe, expect, test } from "vitest";
import { addLedger, emptyBook, postVoucher, type Book } from "./book.js";
import { createLedger } from "./ledger.js";
import { add, multiplyRate, paise, parseAmount, rupees, subtract } from "./money.js";
import { trialBalance } from "./trial-balance.js";
import { createVoucher } from "./voucher.js";

function bookWithLedgers(): Book {
  const ledgers = [
    createLedger({ name: "Cash", group: "Cash-in-hand" }),
    createLedger({ name: "Customer A", group: "Sundry Debtors" }),
    createLedger({ name: "Sales", group: "Sales Accounts" }),
    createLedger({ name: "Owner Capital", group: "Capital Account" }),
    createLedger({ name: "GST Output", group: "Duties & Taxes" }),
  ];
  return ledgers.reduce(addLedger, emptyBook());
}

describe("trialBalance", () => {
  test("ties for a capital introduction, a credit sale and a part receipt", () => {
    // Arrange
    let book = bookWithLedgers();
    book = postVoucher(book, createVoucher({
      id: "J1", date: "2026-04-01", type: "Journal", narration: "Capital introduced",
      entries: [
        { ledger: "Cash", side: "Dr", amount: rupees(50000) },
        { ledger: "Owner Capital", side: "Cr", amount: rupees(50000) },
      ],
    }));
    book = postVoucher(book, createVoucher({
      id: "S1", date: "2026-04-05", type: "Sales",
      entries: [
        { ledger: "Customer A", side: "Dr", amount: rupees(20000) },
        { ledger: "Sales", side: "Cr", amount: rupees(20000) },
      ],
    }));
    book = postVoucher(book, createVoucher({
      id: "R1", date: "2026-04-10", type: "Receipt",
      entries: [
        { ledger: "Cash", side: "Dr", amount: rupees(12000) },
        { ledger: "Customer A", side: "Cr", amount: rupees(12000) },
      ],
    }));

    // Act
    const tb = trialBalance(book);

    // Assert
    expect(tb.balanced).toBe(true);
    expect(tb.totalDebit).toBe(tb.totalCredit);
    expect(tb.rows.map((r) => r.ledger)).toEqual(["Cash", "Customer A", "GST Output", "Owner Capital", "Sales"]);
    const row = (name: string) => tb.rows.find((r) => r.ledger === name);
    expect(row("Cash")).toMatchObject({ debit: rupees(62000), credit: 0 });
    expect(row("Customer A")).toMatchObject({ debit: rupees(8000), credit: 0 });
    expect(row("Owner Capital")).toMatchObject({ debit: 0, credit: rupees(50000) });
    expect(row("Sales")).toMatchObject({ debit: 0, credit: rupees(20000) });
    expect(row("GST Output")).toMatchObject({ debit: 0, credit: 0 });
  });

  test("ties exactly with awkward amounts and 18% tax from multiplyRate", () => {
    // Arrange
    const base = parseAmount("1234.56");
    const tax = multiplyRate(base, 18, 100);
    const invoiceTotal = add(base, tax);
    let book = bookWithLedgers();
    book = postVoucher(book, createVoucher({
      id: "S1", date: "2026-04-05", type: "Sales",
      entries: [
        { ledger: "Customer A", side: "Dr", amount: invoiceTotal },
        { ledger: "Sales", side: "Cr", amount: base },
        { ledger: "GST Output", side: "Cr", amount: tax },
      ],
    }));
    book = postVoucher(book, createVoucher({
      id: "R1", date: "2026-04-06", type: "Receipt",
      entries: [
        { ledger: "Cash", side: "Dr", amount: parseAmount("0.07") },
        { ledger: "Customer A", side: "Cr", amount: parseAmount("0.07") },
      ],
    }));

    // Act
    const tb = trialBalance(book);

    // Assert
    expect(tax).toBe(22222);
    expect(tb.balanced).toBe(true);
    expect(tb.totalDebit).toBe(add(invoiceTotal, paise(0)));
    const debtor = tb.rows.find((r) => r.ledger === "Customer A");
    expect(debtor?.debit).toBe(subtract(invoiceTotal, parseAmount("0.07")));
  });

  test("reports balanced false when opening balances do not tie", () => {
    const book = addLedger(emptyBook(), createLedger({ name: "Cash", group: "Cash-in-hand", openingBalance: paise(100), openingSide: "Dr" }));
    expect(trialBalance(book).balanced).toBe(false);
  });

  test("is balanced and empty for an empty book", () => {
    expect(trialBalance(emptyBook())).toEqual({ rows: [], totalDebit: 0, totalCredit: 0, balanced: true });
  });
});
