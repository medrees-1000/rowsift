#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { parseArgs } from 'node:util';
import { processFile } from '../src/pipeline.js';

const usage = 'Usage: rowsift <file.csv|file.jsonl> --schema schema.json [--out dir]';

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { schema: { type: 'string' }, out: { type: 'string', default: 'out' } },
  });
  const [input] = positionals;
  if (!input || !values.schema) throw new Error(usage);
  if (!['.csv', '.jsonl'].includes(extname(input).toLowerCase())) throw new Error(usage);
  // Writing would truncate the input while we are still reading it.
  const outputs = ['clean.jsonl', 'quarantine.jsonl', 'report.json'].map((f) => resolve(values.out, f));
  if (outputs.includes(resolve(input))) throw new Error('--out would overwrite the input file');

  const schema = JSON.parse(await readFile(values.schema, 'utf8'));
  const report = await processFile(input, schema, values.out);
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
