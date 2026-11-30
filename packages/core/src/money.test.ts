import { describe, expect, test } from "vitest";
import {
  ZERO,
  abs,
  add,
  compare,
  formatAmount,
  isNegative,
  isZero,
  multiplyRate,
  negate,
  paise,
  parseAmount,
  rupees,
  subtract,
  sum,
} from "./money.js";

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

describe("formatAmount", () => {
  test.each(["0.00", "1.00", "0.07", "999.99", "-50.00", "1,23,456.78", "12,34,56,789.00"])(
    "round-trips %s through parseAmount and formatAmount",
    (text) => {
      expect(formatAmount(parseAmount(text))).toBe(text);
    },
  );

  test.each([
    [123456, "1,234.56"], // 4 digits: thousand
    [12345600, "1,23,456.00"], // 6 digits: lakh
    [1234560, "12,345.60"], // 5 digits
    [123456700, "12,34,567.00"], // 7 digits
    [1234567800, "1,23,45,678.00"], // 8 digits: crore
    [12345678900, "12,34,56,789.00"], // 9 digits
  ])("groups %i paise the Indian way as %s", (value, expected) => {
    expect(formatAmount(paise(value))).toBe(expected);
  });

  test("formats the spec examples", () => {
    expect(formatAmount(paise(12345678))).toBe("1,23,456.78");
    expect(formatAmount(paise(100))).toBe("1.00");
    expect(formatAmount(paise(-5000))).toBe("-50.00");
  });

  test("formats negative values with grouping and a leading minus", () => {
    expect(formatAmount(paise(-12345678))).toBe("-1,23,456.78");
  });
});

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

describe("arithmetic", () => {
  test("add, subtract, negate, abs and sum behave as integers", () => {
    expect(add(paise(5), paise(7))).toBe(12);
    expect(subtract(paise(5), paise(7))).toBe(-2);
    expect(negate(paise(5))).toBe(-5);
    expect(abs(paise(-5))).toBe(5);
    expect(sum([paise(1), paise(2), paise(3)])).toBe(6);
    expect(sum([])).toBe(ZERO);
  });

  test("negating zero yields positive zero", () => {
    expect(Object.is(negate(ZERO), 0)).toBe(true);
  });

  test("predicates and compare", () => {
    expect(isZero(ZERO)).toBe(true);
    expect(isNegative(paise(-1))).toBe(true);
    expect(isNegative(paise(1))).toBe(false);
    expect(compare(paise(1), paise(2))).toBe(-1);
    expect(compare(paise(2), paise(2))).toBe(0);
    expect(compare(paise(3), paise(2))).toBe(1);
  });

  test("add throws instead of losing precision past the safe range", () => {
    expect(() => add(paise(Number.MAX_SAFE_INTEGER), paise(1))).toThrow(/overflow/);
  });
});

describe("multiplyRate", () => {
  test("computes 18% of 123456 paise as 22222", () => {
    expect(multiplyRate(paise(123456), 18, 100)).toBe(22222);
  });

  test.each([
    [5, 50, 100, 3], // 2.5 -> 3
    [-5, 50, 100, -3], // -2.5 -> -3
    [15, 10, 100, 2], // 1.5 -> 2
    [-15, 10, 100, -2], // -1.5 -> -2
    [1, 50, 100, 1], // 0.5 -> 1
    [-1, 50, 100, -1], // -0.5 -> -1
    [49, 1, 100, 0], // 0.49 -> 0
    [-49, 1, 100, 0], // -0.49 -> 0
  ])("rounds %i * %i / %i half away from zero to %i", (m, num, den, expected) => {
    expect(multiplyRate(paise(m), num, den)).toBe(expected);
  });

  test("throws on a zero denominator", () => {
    expect(() => multiplyRate(paise(100), 1, 0)).toThrow(/denominator/);
  });

  test("throws on non-integer rates and overflowing products", () => {
    expect(() => multiplyRate(paise(100), 1.5, 100)).toThrow(/safe integers/);
    expect(() => multiplyRate(paise(Number.MAX_SAFE_INTEGER), 2, 1)).toThrow(/overflow/);
  });
});
