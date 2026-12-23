// Milestone 1: turn one line of text into data.

/**
 * Split one CSV line into its fields.
 *   'a,b,c'            -> ['a', 'b', 'c']
 *   'a,,c'             -> ['a', '', 'c']
 *   '"Hopper, Grace",1' -> ['Hopper, Grace', '1']
 *   '"say ""hi""",2'   -> ['say "hi"', '2']
 * Throw an Error if a quote is opened and never closed.
 *
 * Hint: line.split(',') breaks on quoted commas. Walk the line one character
 * at a time and keep a boolean: "am I inside quotes right now?"
 *
 * shortcut: a quoted field cannot span several lines, upgrade if your data needs it.
 */
export function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes && char === '"' && line[i + 1] === '"') {
      current += '"';
      i++; // skip the second quote
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }  
  if (inQuotes) {
  throw new Error("The quote is not closed");
  }

  fields.push(current);
  return fields;
}

/**
 * Parse one JSONL line into a plain object.
 * Throw an Error if it is not valid JSON, or not an object
 * (42, "text", null and [1,2] are all valid JSON but not rows).
 */
export function parseJsonlLine(line) {

  const value = JSON.parse(line);

  if (typeof value !== 'object' || value === null || Array.isArray(value)){
    throw new Error('not valid data type');
  }
  return value
}
