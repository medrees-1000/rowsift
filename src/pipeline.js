// Milestone 4: connect everything with streams.
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { join } from 'node:path';
import { parseCsvLine, parseJsonlLine } from './parse.js';
import { validateRow } from './validate.js';
import { createProfile, updateProfile, summarize } from './profile.js';

/**
 * Read `input` (.csv or .jsonl) line by line and write into `outDir`:
 *   clean.jsonl      one good row per line
 *   quarantine.jsonl one { line, errors, raw } per bad row (line = line number in the file)
 *   report.json      { total, clean, quarantined, fields: <summarize()> }
 * Return the report object.
 *
 * Rules:
 *  - Never read the whole file at once (no readFile here).
 *  - For CSV the first line is the header. A row with the wrong number of
 *    fields is quarantined.
 *  - A line that fails to parse is quarantined; it must not crash the run.
 *  - Skip blank lines. Strip a BOM ('\uFEFF') from the first line.
 *  - Only rows that parsed count toward the field statistics, but every
 *    non-blank data line counts toward `total`.
 *
 * Hints:
 *  - for await (const line of createInterface({ input: stream, crlfDelay: Infinity }))
 *  - if write() returns false, await once(output, 'drain')  (this is backpressure)
 *  - end() each output and wait for it to finish before returning
 */
export async function processFile(input, schema, outDir) {
  throw new Error('TODO: processFile');
}
