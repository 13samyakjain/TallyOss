import { describe, expect, test } from "vitest";
import { paise } from "../index.js";
import { createVoucher, totalCredits, totalDebits, type VoucherEntry, type VoucherInput } from "../index.js";

const cashDr: VoucherEntry = { ledger: "Cash", side: "Dr", amount: paise(10000) };
const capitalCr: VoucherEntry = { ledger: "Capital", side: "Cr", amount: paise(10000) };

function input(overrides: Partial<VoucherInput> = {}): VoucherInput {
  return { id: "V1", date: "2026-04-01", type: "Journal", entries: [cashDr, capitalCr], ...overrides };
}

describe("createVoucher validation", () => {
  test("creates a balanced voucher with an empty default narration", () => {
    const v = createVoucher(input());
    expect(v.narration).toBe("");
    expect(totalDebits(v)).toBe(10000);
    expect(totalCredits(v)).toBe(10000);
  });

  test("rejects an unbalanced voucher and shows both totals", () => {
    const entries = [cashDr, { ...capitalCr, amount: paise(9000) }];
    expect(() => createVoucher(input({ entries }))).toThrow(/total debits 100\.00.*total credits 90\.00/);
  });

  test("rejects a single-entry voucher", () => {
    expect(() => createVoucher(input({ entries: [cashDr] }))).toThrow(/has 1 entries: expected at least 2/);
  });

  test("rejects a zero amount", () => {
    const entries = [{ ...cashDr, amount: paise(0) }, { ...capitalCr, amount: paise(0) }];
    expect(() => createVoucher(input({ entries }))).toThrow(/Invalid amount 0 paise/);
  });

  test("rejects a negative amount", () => {
    const entries = [{ ...cashDr, amount: paise(-100) }, { ...capitalCr, amount: paise(-100) }];
    expect(() => createVoucher(input({ entries }))).toThrow(/Invalid amount -100 paise/);
  });

  test("rejects an impossible calendar date", () => {
    expect(() => createVoucher(input({ date: "2026-02-30" }))).toThrow(/not a real calendar date/);
  });

  test("rejects a badly formatted date", () => {
    expect(() => createVoucher(input({ date: "01/04/2026" }))).toThrow(/expected format YYYY-MM-DD/);
  });

  test("accepts 29 February only in a leap year", () => {
    expect(createVoucher(input({ date: "2028-02-29" })).date).toBe("2028-02-29");
    expect(() => createVoucher(input({ date: "2026-02-29" }))).toThrow(/not a real calendar date/);
  });

  test("rejects an empty ledger name", () => {
    const entries = [{ ...cashDr, ledger: "  " }, capitalCr];
    expect(() => createVoucher(input({ entries }))).toThrow(/Invalid ledger name/);
  });

  test("rejects an empty id", () => {
    expect(() => createVoucher(input({ id: " " }))).toThrow(/Invalid voucher id/);
  });
});
