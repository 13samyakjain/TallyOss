import { describe, expect, test } from "vitest";
import { ancestorsOf, findGroup, isDebitNature, natureOf } from "../index.js";

describe("lookups", () => {
  test("findGroup returns undefined for unknown names", () => {
    expect(findGroup("Nope")).toBeUndefined();
  });

  test("natureOf throws on an unknown group and names it", () => {
    expect(() => natureOf("Nope")).toThrow(/Unknown account group "Nope"/);
  });

  test("natureOf resolves representative groups", () => {
    expect(natureOf("Sundry Debtors")).toBe("Asset");
    expect(natureOf("Sales Accounts")).toBe("Income");
    expect(natureOf("Duties & Taxes")).toBe("Liability");
    expect(natureOf("Indirect Expenses")).toBe("Expense");
  });

  test("isDebitNature is true only for Asset and Expense", () => {
    expect(isDebitNature("Asset")).toBe(true);
    expect(isDebitNature("Expense")).toBe(true);
    expect(isDebitNature("Liability")).toBe(false);
    expect(isDebitNature("Income")).toBe(false);
  });

  test("ancestorsOf returns the parent chain nearest first", () => {
    expect(ancestorsOf("Bank Accounts")).toEqual(["Current Assets"]);
    expect(ancestorsOf("Current Assets")).toEqual([]);
  });

  test("ancestorsOf throws on an unknown group", () => {
    expect(() => ancestorsOf("Nope")).toThrow(/Unknown account group "Nope"/);
  });
});
