// Milestone 2: decide whether a row is good.

/** A value counts as empty if it is missing, null, or a blank string. */
export function isEmpty(value) {
  return value == null ||
    (typeof value === "string" && value.trim() === "");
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
  const isText = typeof value === 'string';
  switch (type) {
    case 'string':
      return isText;
    case 'integer':
      return isText ? /^-?\d+$/.test(value) : Number.isInteger(value);
    case 'number':
      return isText
        ? value.trim() !== '' && Number.isFinite(Number(value))
        : Number.isFinite(value);
    case 'boolean':
      return typeof value === 'boolean' || value === 'true' || value === 'false';
    case 'date': {
      if (!isText || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const d = new Date(value + 'T00:00:00Z');
      // Feb 30 rolls over to Mar 1, so the date must survive a round trip unchanged.
      return !isNaN(d) && d.toISOString().slice(0, 10) === value;
    }
    default:
      throw new Error(`unknown type: ${type}`);
  }
}

/**
 * Check one row against the schema (see examples/schema.json).
 * Return a list of problems; an empty list means the row is clean.
 * Each problem is a string that names the field, e.g. 'age: expected integer'.
 * An empty optional field is fine. An empty required field is a problem.
 */
export function validateRow(row, schema) {
  const problems = [];
  for (const [field, rules] of Object.entries(schema)) {
    if (isEmpty(row[field])) {
      if (rules.required) problems.push(`${field}: required`);
    } else if (!checkType(row[field], rules.type)) {
      problems.push(`${field}: expected ${rules.type}`);
    }
  }
  return problems;
}
