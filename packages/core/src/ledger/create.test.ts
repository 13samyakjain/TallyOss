import { describe, expect, test } from "vitest";
import { createLedger } from "../index.js";
import { ZERO, paise } from "../index.js";

describe("createLedger", () => {
  test("creates a frozen ledger with a trimmed name and zero Dr defaults", () => {
    // Arrange / Act
    const ledger = createLedger({ name: "  Cash  ", group: "Cash-in-hand" });

    // Assert
    expect(ledger).toEqual({ name: "Cash", group: "Cash-in-hand", openingBalance: ZERO, openingSide: "Dr" });
    expect(Object.isFrozen(ledger)).toBe(true);
  });

  test("rejects an empty or whitespace-only name", () => {
    expect(() => createLedger({ name: "   ", group: "Cash-in-hand" })).toThrow(/non-empty name/);
  });

  test("rejects an unknown group and names it", () => {
    expect(() => createLedger({ name: "X", group: "Nope" })).toThrow(/Invalid group "Nope"/);
  });

  test("rejects a negative opening balance", () => {
    expect(() => createLedger({ name: "X", group: "Cash-in-hand", openingBalance: paise(-1) })).toThrow(
      /opening balance -1/,
    );
  });
});
