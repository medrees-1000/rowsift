// Milestone 3: collect statistics without keeping the rows in memory.
import { isEmpty } from './validate.js';

/** Return a Map: field name -> { nulls: 0, distinct: new Set(), capped: false } */
export function createProfile(fields) {
  const profile = new Map();
  for (const field of fields) {
    profile.set(field, { nulls: 0, distinct: new Set(), capped: false });
  }
  return profile;
}

/**
 * Add one row to the profile. For each field: count it as a null if empty,
 * otherwise remember the value in the Set.
 * A column of unique ids would grow the Set forever, so once it holds
 * maxDistinct values, stop adding. Set capped = true if a NEW value shows up.
 */
export function updateProfile(profile, row, maxDistinct = 10_000) {
  for (const [field, counter] of profile) {
    const value = row[field];
    if (isEmpty(value)) {
      counter.nulls++;
    } else if (counter.distinct.has(value)) {
      // already seen, nothing to do
    } else if (counter.distinct.size >= maxDistinct) {
      counter.capped = true;
    } else {
      counter.distinct.add(value);
    }
  }
}

/**
 * Turn the Map into plain JSON-friendly data:
 *   { age: { nullRate: 0.25, distinct: 3, capped: false }, ... }
 * nullRate = nulls / totalRows (0 when there are no rows).
 */
export function summarize(profile, totalRows) {
  const result = {};
  for (const [field, counter] of profile) {
    result[field] = {
      nullRate: totalRows === 0 ? 0 : counter.nulls / totalRows,
      distinct: counter.distinct.size,
      capped: counter.capped,
    };
  }
  return result;
}
