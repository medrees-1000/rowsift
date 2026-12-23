import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProfile, updateProfile, summarize } from '../src/profile.js';

const todo = false; // change to false when you start this milestone

test('counts nulls and distinct values, with a cap', { todo }, () => {
  const profile = createProfile(['a']);
  for (const a of ['x', 'x', '', 'y', 'z']) updateProfile(profile, { a }, 2);
  assert.deepEqual(summarize(profile, 5), { a: { nullRate: 0.2, distinct: 2, capped: true } });
});

test('handles zero rows', { todo }, () => {
  assert.deepEqual(summarize(createProfile(['a']), 0), { a: { nullRate: 0, distinct: 0, capped: false } });
});
