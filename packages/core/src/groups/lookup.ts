/** Looking groups up by name. */

import { GROUPS_BY_NAME, PREDEFINED_GROUPS } from "./predefined.js";
import type { AccountGroup, AccountNature } from "./types.js";

/** Builds the shared "no such group" message. @internal */
export function unknownGroupError(groupName: string): Error {
  return new Error(
    `Unknown account group "${groupName}": expected one of the ${PREDEFINED_GROUPS.length} predefined groups`,
  );
}

/** Looks up a predefined group by exact name; `undefined` if there is none. */
export function findGroup(name: string): AccountGroup | undefined {
  return GROUPS_BY_NAME.get(name);
}

/** Returns the nature of a group. @throws if the group is not predefined. */
export function natureOf(groupName: string): AccountNature {
  const group = findGroup(groupName);
  if (group === undefined) throw unknownGroupError(groupName);
  return group.nature;
}
