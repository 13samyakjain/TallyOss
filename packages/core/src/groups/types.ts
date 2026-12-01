/** The shape of a chart-of-accounts group. */

/** The four natures an account group can have. */
export type AccountNature = "Asset" | "Liability" | "Income" | "Expense";

/** A named group of ledgers. Primary groups have `parent: null`. */
export interface AccountGroup {
  readonly name: string;
  readonly parent: string | null;
  readonly nature: AccountNature;
}
