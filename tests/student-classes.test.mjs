import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('student registration offers the current Secondary 2 classes', async () => {
  const source = await readFile(
    new URL('../src/components/StudentBadgeModal.tsx', import.meta.url),
    'utf8'
  );
  const match = source.match(/const CLASS_PRESETS = \[(.*?)\];/);

  assert.ok(match, 'student class presets are defined');
  assert.deepEqual(
    [...match[1].matchAll(/'([^']+)'/g)].map(([, className]) => className),
    ['2H', '2K', '2U', '2G', '2A', '2C']
  );
});
