import { describe, expect, test } from "vitest";
import { paise } from "./money.js";
import {
  createVoucher,
  reverse,
  totalCredits,
  totalDebits,
  type VoucherEntry,
  type VoucherInput,
} from "./voucher.js";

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

describe("reverse", () => {
  const opts = { id: "V1-R", date: "2026-04-02" };

  test("produces a balanced voucher with every side flipped", () => {
    const original = createVoucher(input());
    const reversed = reverse(original, opts);
    expect(totalDebits(reversed)).toBe(totalCredits(reversed));
    expect(reversed.entries.map((e) => e.side)).toEqual(["Cr", "Dr"]);
    expect(reversed.entries.map((e) => e.ledger)).toEqual(["Cash", "Capital"]);
  });

  test("references the reversed voucher's id in the default narration", () => {
    expect(reverse(createVoucher(input()), opts).narration).toContain("V1");
  });

  test("uses a custom narration when given", () => {
    expect(reverse(createVoucher(input()), { ...opts, narration: "oops" }).narration).toBe("oops");
  });

  test("leaves the original voucher untouched", () => {
    const original = createVoucher(input());
    const snapshot = JSON.stringify(original);
    reverse(original, opts);
    expect(JSON.stringify(original)).toBe(snapshot);
  });

  test("reversing twice restores the original entry directions", () => {
    const original = createVoucher(input());
    const twice = reverse(reverse(original, opts), { id: "V1-RR", date: "2026-04-03" });
    expect(twice.entries).toEqual(original.entries);
  });
});
