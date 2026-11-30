/** Walking the group tree upwards. */

import { findGroup, unknownGroupError } from "./lookup.js";

/**
 * Lists a group's ancestors, nearest parent first, ending at the primary group.
 * Primary groups have none.
 * @throws if the group is not predefined.
 */
export function ancestorsOf(groupName: string): readonly string[] {
  let current = findGroup(groupName);
  if (current === undefined) throw unknownGroupError(groupName);

  const ancestors: string[] = [];
  while (current.parent !== null) {
    ancestors.push(current.parent);
    current = findGroup(current.parent);
    if (current === undefined) break;
  }
  return ancestors;
}
