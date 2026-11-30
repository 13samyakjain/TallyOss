/**
 * Chart-of-accounts structure: the 28 predefined account groups used by
 * conventional Indian accounting software (15 primary, 13 sub-groups).
 */

/** The four natures an account group can have. */
export type AccountNature = "Asset" | "Liability" | "Income" | "Expense";

/** A named group of ledgers. Primary groups have `parent: null`. */
export interface AccountGroup {
  readonly name: string;
  readonly parent: string | null;
  readonly nature: AccountNature;
}

const PRIMARY_GROUPS: readonly AccountGroup[] = [
  { name: "Capital Account", parent: null, nature: "Liability" },
  { name: "Current Assets", parent: null, nature: "Asset" },
  { name: "Current Liabilities", parent: null, nature: "Liability" },
  { name: "Fixed Assets", parent: null, nature: "Asset" },
  { name: "Investments", parent: null, nature: "Asset" },
  { name: "Loans (Liability)", parent: null, nature: "Liability" },
  { name: "Misc. Expenses (ASSET)", parent: null, nature: "Asset" },
  // Suspense A/c and Branch/Divisions are both Balance Sheet groups that can
  // legitimately carry either a debit or a credit balance: a branch may owe the
  // head office or be owed by it, and a suspense account holds entries whose
  // side is not yet determined. Conventional accounting software presents them
  // on the liability side by default, which is what we do here, but treating
  // their nature as fixed is a simplification. If a report ever needs to place
  // these by their actual balance rather than by declared nature, this is the
  // assumption to revisit.
  { name: "Suspense A/c", parent: null, nature: "Liability" },
  { name: "Branch/Divisions", parent: null, nature: "Liability" },
  { name: "Direct Expenses", parent: null, nature: "Expense" },
  { name: "Indirect Expenses", parent: null, nature: "Expense" },
  { name: "Purchase Accounts", parent: null, nature: "Expense" },
  { name: "Direct Incomes", parent: null, nature: "Income" },
  { name: "Indirect Incomes", parent: null, nature: "Income" },
  { name: "Sales Accounts", parent: null, nature: "Income" },
];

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

/** All 28 predefined groups: the 15 primary groups followed by the 13 sub-groups. */
export const PREDEFINED_GROUPS: readonly AccountGroup[] = Object.freeze([
  ...PRIMARY_GROUPS,
  ...SUB_GROUP_PARENTS.map(([name, parent]) => buildSubGroup(name, parent)),
].map((g) => Object.freeze(g)));

const GROUPS_BY_NAME: ReadonlyMap<string, AccountGroup> = new Map(
  PREDEFINED_GROUPS.map((g) => [g.name, g]),
);

/** Looks up a predefined group by exact name; `undefined` if there is none. */
export function findGroup(name: string): AccountGroup | undefined {
  return GROUPS_BY_NAME.get(name);
}

/** Returns the nature of a group. @throws if the group is not predefined. */
export function natureOf(groupName: string): AccountNature {
  const group = findGroup(groupName);
  if (group === undefined) {
    throw new Error(`Unknown account group "${groupName}": expected one of the ${PREDEFINED_GROUPS.length} predefined groups`);
  }
  return group.nature;
}

/**
 * True for natures whose normal balance is a debit (Asset and Expense).
 * Accounting rule: debits increase assets and expenses; credits increase
 * liabilities, income and capital.
 */
export function isDebitNature(nature: AccountNature): boolean {
  return nature === "Asset" || nature === "Expense";
}

/**
 * Lists a group's ancestors, nearest parent first, ending at the primary group.
 * Primary groups have none. @throws if the group is not predefined.
 */
export function ancestorsOf(groupName: string): readonly string[] {
  const ancestors: string[] = [];
  let current = findGroup(groupName);
  if (current === undefined) {
    throw new Error(`Unknown account group "${groupName}": expected one of the ${PREDEFINED_GROUPS.length} predefined groups`);
  }
  while (current.parent !== null) {
    ancestors.push(current.parent);
    current = findGroup(current.parent);
    if (current === undefined) break;
  }
  return ancestors;
}
