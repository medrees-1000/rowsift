// Milestone 3: collect statistics without keeping the rows in memory.
import { isEmpty } from './validate.js';

/** Return a Map: field name -> { nulls: 0, distinct: new Set(), capped: false } */
export function createProfile(fields) {
  throw new Error('TODO: createProfile');
}

/**
 * Add one row to the profile. For each field: count it as a null if empty,
 * otherwise remember the value in the Set.
 * A column of unique ids would grow the Set forever, so once it holds
 * maxDistinct values, stop adding. Set capped = true if a NEW value shows up.
 */
export function updateProfile(profile, row, maxDistinct = 10_000) {
  throw new Error('TODO: updateProfile');
}

/**
 * Turn the Map into plain JSON-friendly data:
 *   { age: { nullRate: 0.25, distinct: 3, capped: false }, ... }
 * nullRate = nulls / totalRows (0 when there are no rows).
 */
export function summarize(profile, totalRows) {
  throw new Error('TODO: summarize');
}
