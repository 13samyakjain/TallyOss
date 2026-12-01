import { describe, expect, test } from "vitest";
import { paise } from "../index.js";
import {
  createVoucher,
  reverse,
  totalCredits,
  totalDebits,
  type VoucherEntry,
  type VoucherInput,
} from "../index.js";

const cashDr: VoucherEntry = { ledger: "Cash", side: "Dr", amount: paise(10000) };
const capitalCr: VoucherEntry = { ledger: "Capital", side: "Cr", amount: paise(10000) };

function input(overrides: Partial<VoucherInput> = {}): VoucherInput {
  return { id: "V1", date: "2026-04-01", type: "Journal", entries: [cashDr, capitalCr], ...overrides };
}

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
