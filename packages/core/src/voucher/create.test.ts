import { describe, expect, test } from "vitest";
import { paise } from "../index.js";
import { createVoucher, type VoucherEntry, type VoucherInput } from "../index.js";

const cashDr: VoucherEntry = { ledger: "Cash", side: "Dr", amount: paise(10000) };
const capitalCr: VoucherEntry = { ledger: "Capital", side: "Cr", amount: paise(10000) };

function input(overrides: Partial<VoucherInput> = {}): VoucherInput {
  return { id: "V1", date: "2026-04-01", type: "Journal", entries: [cashDr, capitalCr], ...overrides };
}

describe("createVoucher immutability", () => {
  test("freezes the voucher, its entries array and each entry", () => {
    const v = createVoucher(input());
    expect(Object.isFrozen(v)).toBe(true);
    expect(Object.isFrozen(v.entries)).toBe(true);
    expect(v.entries.every((e) => Object.isFrozen(e))).toBe(true);
  });

  test("throws in strict mode when mutation is attempted", () => {
    const v = createVoucher(input());
    expect(() => {
      (v as { narration: string }).narration = "changed";
    }).toThrow(TypeError);
    expect(() => {
      (v.entries as VoucherEntry[]).push(cashDr);
    }).toThrow(TypeError);
    expect(() => {
      (v.entries[0] as { amount: number }).amount = 1;
    }).toThrow(TypeError);
  });

  test("is not affected by later mutation of the caller's input entries", () => {
    const entries = [{ ...cashDr }, { ...capitalCr }];
    const v = createVoucher(input({ entries }));
    entries[0] = { ledger: "Other", side: "Dr", amount: paise(1) };
    expect(v.entries[0]?.ledger).toBe("Cash");
  });
});
