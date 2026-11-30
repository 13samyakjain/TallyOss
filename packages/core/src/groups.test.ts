import { describe, expect, test } from "vitest";
import { PREDEFINED_GROUPS, ancestorsOf, findGroup, isDebitNature, natureOf } from "./groups.js";

describe("PREDEFINED_GROUPS", () => {
  test("contains exactly 28 groups", () => {
    expect(PREDEFINED_GROUPS).toHaveLength(28);
  });

  test("has exactly 15 primary groups", () => {
    expect(PREDEFINED_GROUPS.filter((g) => g.parent === null)).toHaveLength(15);
  });

  test("has no duplicate names", () => {
    const names = PREDEFINED_GROUPS.map((g) => g.name);
    expect(new Set(names).size).toBe(names.length);
  });

  test("every sub-group's parent exists", () => {
    for (const group of PREDEFINED_GROUPS) {
      if (group.parent === null) continue;
      expect(findGroup(group.parent), `${group.name} -> ${group.parent}`).toBeDefined();
    }
  });

  test("every sub-group inherits its parent's nature", () => {
    for (const group of PREDEFINED_GROUPS) {
      if (group.parent === null) continue;
      expect(group.nature, group.name).toBe(natureOf(group.parent));
    }
  });
});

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
