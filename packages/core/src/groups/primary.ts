/**
 * The 15 primary account groups.
 *
 * Nine are capital in nature and appear on the Balance Sheet; six are revenue
 * in nature and appear in the Profit & Loss account.
 */

import type { AccountGroup } from "./types.js";

/** The 15 primary groups, which have no parent. */
export const PRIMARY_GROUPS: readonly AccountGroup[] = [
  // Capital in nature: Balance Sheet.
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
  // Revenue in nature: Profit & Loss.
  { name: "Direct Expenses", parent: null, nature: "Expense" },
  { name: "Indirect Expenses", parent: null, nature: "Expense" },
  { name: "Purchase Accounts", parent: null, nature: "Expense" },
  { name: "Direct Incomes", parent: null, nature: "Income" },
  { name: "Indirect Incomes", parent: null, nature: "Income" },
  { name: "Sales Accounts", parent: null, nature: "Income" },
];
