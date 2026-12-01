/**
 * The 13 predefined sub-groups.
 *
 * A sub-group never declares its own nature: it inherits the nature of its
 * parent, so the two can never drift apart.
 */

import { PRIMARY_GROUPS } from "./primary.js";
import type { AccountGroup } from "./types.js";

/** [sub-group name, parent name]; nature is inherited from the parent. */
const SUB_GROUP_PARENTS: readonly (readonly [string, string])[] = [
  ["Bank Accounts", "Current Assets"],
  ["Cash-in-hand", "Current Assets"],
  ["Deposits (Asset)", "Current Assets"],
  ["Loans & Advances (Asset)", "Current Assets"],
  ["Stock-in-hand", "Current Assets"],
  ["Sundry Debtors", "Current Assets"],
  ["Duties & Taxes", "Current Liabilities"],
  ["Provisions", "Current Liabilities"],
  ["Sundry Creditors", "Current Liabilities"],
  ["Reserves & Surplus", "Capital Account"],
  ["Bank OD A/c", "Loans (Liability)"],
  ["Secured Loans", "Loans (Liability)"],
  ["Unsecured Loans", "Loans (Liability)"],
];

function buildSubGroup(name: string, parentName: string): AccountGroup {
  const parent = PRIMARY_GROUPS.find((g) => g.name === parentName);
  if (parent === undefined) {
    throw new Error(`Sub-group "${name}" refers to unknown primary group "${parentName}"`);
  }
  return { name, parent: parentName, nature: parent.nature };
}

/** The 13 sub-groups, each with its nature resolved from its parent. */
export const SUB_GROUPS: readonly AccountGroup[] = SUB_GROUP_PARENTS.map(([name, parent]) =>
  buildSubGroup(name, parent),
);
