/** The complete predefined chart of accounts, and the index used to look it up. */

import { PRIMARY_GROUPS } from "./primary.js";
import { SUB_GROUPS } from "./sub-groups.js";
import type { AccountGroup } from "./types.js";

/** All 28 predefined groups: the 15 primary groups followed by the 13 sub-groups. */
export const PREDEFINED_GROUPS: readonly AccountGroup[] = Object.freeze(
  [...PRIMARY_GROUPS, ...SUB_GROUPS].map((g) => Object.freeze(g)),
);

/** Name-to-group index over {@link PREDEFINED_GROUPS}. @internal */
export const GROUPS_BY_NAME: ReadonlyMap<string, AccountGroup> = new Map(
  PREDEFINED_GROUPS.map((g) => [g.name, g]),
);
