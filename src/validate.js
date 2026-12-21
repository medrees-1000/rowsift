// Milestone 2: decide whether a row is good.

/** A value counts as empty if it is missing, null, or a blank string. */
export function isEmpty(value) {
  throw new Error('TODO: isEmpty');
}

/**
 * Does a non-empty value match the type?
 * CSV gives you strings ('36'), JSONL gives you real types (36). Accept both.
 *   string  : any string
 *   integer : 36, '36', '-2'      not '3.5', 'abc'
 *   number  : 3.5, '3.5'          not 'abc', Infinity
 *   boolean : true, 'false'       not 'maybe', 1
 *   date    : 'YYYY-MM-DD' that exists on the calendar ('2024-02-30' does not)
 * Throw an Error for an unknown type name, so schema typos are loud.
 *
 * Hint: new Date('2024-02-30') silently rolls over to March. How could you notice?
 */
export function checkType(value, type) {
  throw new Error('TODO: checkType');
}

/**
 * Check one row against the schema (see examples/schema.json).
 * Return a list of problems; an empty list means the row is clean.
 * Each problem is a string that names the field, e.g. 'age: expected integer'.
 * An empty optional field is fine. An empty required field is a problem.
 */
export function validateRow(row, schema) {
  throw new Error('TODO: validateRow');
}
