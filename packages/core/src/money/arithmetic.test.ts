import { describe, expect, test } from "vitest";
import { ZERO, abs, add, compare, isNegative, isZero, negate, paise, subtract, sum } from "../index.js";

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
