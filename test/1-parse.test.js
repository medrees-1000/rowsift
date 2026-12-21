import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsvLine, parseJsonlLine } from '../src/parse.js';

const todo = false; // change to false when you start this milestone

test('splits CSV fields', { todo }, () => {
  assert.deepEqual(parseCsvLine('a,b,c'), ['a', 'b', 'c']);
  assert.deepEqual(parseCsvLine('a,,'), ['a', '', '']);
});

test('handles quoted CSV fields', { todo }, () => {
  assert.deepEqual(parseCsvLine('"Hopper, Grace",1'), ['Hopper, Grace', '1']);
  assert.deepEqual(parseCsvLine('"say ""hi""",""'), ['say "hi"', '']);
  assert.throws(() => parseCsvLine('"open,1'), /quote/i);
});

test('parses JSONL objects only', { todo }, () => {
  assert.deepEqual(parseJsonlLine('{"a":1}'), { a: 1 });
  for (const bad of ['nope', '42', 'null', '[1]']) {
    assert.throws(() => parseJsonlLine(bad), (e) => !e.message.startsWith('TODO'));
  }
});
