import { describe, expect, test } from "vitest";
import { formatAmount, paise, parseAmount } from "../index.js";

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
