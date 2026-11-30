import { describe, expect, test } from "vitest";
import { multiplyRate, paise } from "../index.js";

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
