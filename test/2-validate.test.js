import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isEmpty, checkType, validateRow } from '../src/validate.js';

const todo = false; // change to false when you start this milestone

test('knows what empty means', { todo }, () => {
  for (const v of [undefined, null, '', '  ']) assert.equal(isEmpty(v), true);
  for (const v of [0, false, 'a']) assert.equal(isEmpty(v), false);
});

test('checks types', { todo }, () => {
  const good = { string: ['a'], integer: [36, '-2'], number: [3.5, '3.5'], boolean: [true, 'false'], date: ['2024-02-29'] };
  const bad = { string: [5], integer: ['3.5', 'abc', 3.5], number: ['abc', Infinity, true], boolean: ['maybe', 1], date: ['2024-02-30', '15/01/2024'] };
  for (const [type, values] of Object.entries(good)) for (const v of values) assert.equal(checkType(v, type), true, `${type} ${v}`);
  for (const [type, values] of Object.entries(bad)) for (const v of values) assert.equal(checkType(v, type), false, `${type} ${v}`);
  assert.throws(() => checkType('a', 'intger'), /unknown/i);
});

test('lists the problems in a row', { todo }, () => {
  const schema = { id: { type: 'integer', required: true }, age: { type: 'integer' } };
  assert.deepEqual(validateRow({ id: '1', age: '' }, schema), []);
  const errors = validateRow({ age: 'x' }, schema);
  assert.equal(errors.length, 2);
  assert.match(errors[0], /^id/);
  assert.match(errors[1], /^age/);
});
