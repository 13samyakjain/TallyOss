import { describe, expect, test } from "vitest";
import { createLedger, signedOpeningBalance } from "../index.js";
import { paise } from "../index.js";

describe("signedOpeningBalance", () => {
  test("is positive for a debit opening balance", () => {
    const ledger = createLedger({ name: "Cash", group: "Cash-in-hand", openingBalance: paise(500), openingSide: "Dr" });
    expect(signedOpeningBalance(ledger)).toBe(500);
  });

  test("is negative for a credit opening balance", () => {
    const ledger = createLedger({ name: "Capital", group: "Capital Account", openingBalance: paise(500), openingSide: "Cr" });
    expect(signedOpeningBalance(ledger)).toBe(-500);
  });
});
