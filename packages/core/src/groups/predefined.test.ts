import { describe, expect, test } from "vitest";
import { PREDEFINED_GROUPS, findGroup, natureOf } from "../index.js";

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
