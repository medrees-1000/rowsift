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
  await mkdir(outDir, { recursive: true });
  const clean = createWriteStream(join(outDir, 'clean.jsonl'));
  const quarantine = createWriteStream(join(outDir, 'quarantine.jsonl'));
  const profile = createProfile(Object.keys(schema));
  const isCsv = input.endsWith('.csv');

  // Write one JSON line; if the buffer is full, wait until it drains (backpressure).
  const write = async (stream, obj) => {
    if (!stream.write(JSON.stringify(obj) + '\n')) await once(stream, 'drain');
  };

  let header = null;
  let lineNo = 0;
  let total = 0;
  let cleanCount = 0;
  let badCount = 0;

  const lines = createInterface({ input: createReadStream(input), crlfDelay: Infinity });
  for await (let line of lines) {
    lineNo++;
    if (lineNo === 1) line = line.replace(/^\uFEFF/, '');
    if (line.trim() === '') continue;
    if (isCsv && !header) {
      header = parseCsvLine(line);
      continue;
    }

    total++;
    let row;
    let errors = [];
    try {
      if (isCsv) {
        const fields = parseCsvLine(line);
        if (fields.length !== header.length) {
          throw new Error(`expected ${header.length} fields, got ${fields.length}`);
        }
        row = Object.fromEntries(header.map((name, i) => [name, fields[i]]));
      } else {
        row = parseJsonlLine(line);
      }
    } catch (err) {
      errors = [err.message];
    }

    if (row) {
      updateProfile(profile, row);
      errors = validateRow(row, schema);
    }

    if (errors.length === 0) {
      cleanCount++;
      await write(clean, row);
    } else {
      badCount++;
      await write(quarantine, { line: lineNo, errors, raw: line });
    }
  }

  for (const stream of [clean, quarantine]) {
    stream.end();
    await once(stream, 'finish');
  }

  const report = {
    total,
    clean: cleanCount,
    quarantined: badCount,
    fields: summarize(profile, total),
  };
  await writeFile(join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  return report;
}
