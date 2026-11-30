import { describe, expect, test } from "vitest";
import { add, paise, parseAmount } from "../index.js";

describe("parseAmount", () => {
  test("adds 0.1 and 0.2 to exactly 0.3 because amounts are integer paise", () => {
    // Arrange
    const a = parseAmount("0.1");
    const b = parseAmount("0.2");

    // Act
    const total = add(a, b);

    // Assert
    expect(total).toBe(parseAmount("0.3"));
    expect(total).toBe(30);
  });

  test.each([
    ["1234.56", 123456],
    ["-0.07", -7],
    ["1,23,456.78", 12345678],
    ["12", 1200],
    ["0.5", 50],
    ["-0.00", 0],
  ])("parses %s as %i paise", (input, expected) => {
    expect(parseAmount(input)).toBe(expected);
  });

  test.each(["1.234", "", "   ", "abc", "1.2.3", "1.", ".5", "--1", "1e5"])(
    "rejects malformed input %j",
    (input) => {
      expect(() => parseAmount(input)).toThrow(/Invalid amount/);
    },
  );

  test("rejects amounts beyond the safe integer range", () => {
    expect(() => parseAmount("999999999999999999999.00")).toThrow(/overflow/);
  });
});
