/** Chart-of-accounts structure: the 28 predefined groups (15 primary, 13 sub). */

export type { AccountGroup, AccountNature } from "./types.js";
export { PRIMARY_GROUPS } from "./primary.js";
export { SUB_GROUPS } from "./sub-groups.js";
export { PREDEFINED_GROUPS } from "./predefined.js";
export { findGroup, natureOf } from "./lookup.js";
export { isDebitNature } from "./nature.js";
export { ancestorsOf } from "./hierarchy.js";
