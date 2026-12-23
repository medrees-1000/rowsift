import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { processFile } from '../src/pipeline.js';

const todo = false; // change to false when you start this milestone
const schema = JSON.parse(await readFile(new URL('../examples/schema.json', import.meta.url), 'utf8'));

async function run(input) {
  const dir = await mkdtemp(join(tmpdir(), 'rowsift-'));
  try {
    const report = await processFile(input, schema, dir);
    const lines = async (f) => (await readFile(join(dir, f), 'utf8')).split('\n').filter(Boolean).map(JSON.parse);
    return { report, clean: await lines('clean.jsonl'), bad: await lines('quarantine.jsonl') };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('splits the CSV example', { todo }, async () => {
  const { report, clean, bad } = await run('examples/users.csv');
  assert.deepEqual([report.total, report.clean, report.quarantined], [7, 4, 3]);
  assert.deepEqual(clean.map((r) => r.id), ['1', '2', '5', '7']);
  assert.deepEqual(bad.map((r) => r.line), [4, 5, 7]);
});

test('survives broken JSONL', { todo }, async () => {
  const { report, bad } = await run('examples/users.jsonl');
  assert.deepEqual([report.total, report.clean, report.quarantined], [5, 2, 3]);
  assert.deepEqual(bad.map((r) => r.line), [3, 4, 5]);
});

test('handles BOM, CRLF, blank lines and short rows', { todo }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'rowsift-in-'));
  const input = join(dir, 'x.csv');
  await writeFile(input, '\uFEFFid,name,age,active,joined\r\n1,A,,true,\r\n\r\n2,B\r\n');
  try {
    const { report } = await run(input);
    assert.deepEqual([report.total, report.clean, report.quarantined], [2, 1, 1]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
