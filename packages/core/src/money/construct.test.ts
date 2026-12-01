import { describe, expect, test } from "vitest";
import { paise, rupees } from "../index.js";

describe("constructors", () => {
  test("paise rejects non-integers and unsafe integers", () => {
    expect(() => paise(1.5)).toThrow(/Invalid paise/);
    expect(() => paise(Number.NaN)).toThrow(/Invalid paise/);
    expect(() => paise(Number.MAX_SAFE_INTEGER + 1)).toThrow(/Invalid paise/);
  });

  test("rupees converts whole rupees and rejects fractions", () => {
    expect(rupees(5)).toBe(500);
    expect(() => rupees(1.5)).toThrow(/Invalid rupees/);
  });
});
