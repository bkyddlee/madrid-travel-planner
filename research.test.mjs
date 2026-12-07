import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { researchRun } from './research.mjs';

function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(), 'trip-research-test-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  writeFileSync(join(directory, 'input.json'), JSON.stringify({
    runId: 'fictional', schedule: 'PRIVATE_CLASS_DETAILS', location: 'Madrid', groupSize: 2,
    preferences: { interests: 'walking' },
    windows: [{ start: '2026-12-04T15:00', end: '2026-12-06T20:00' }],
  }));
  return directory;
}
test('a sourced web result is saved as the proposal', async t => {
  const directory = fixture(t);
  const result = await researchRun(directory, {
    run: async prompt => {
      assert.match(prompt, /ballpark budget range/);
      assert.match(prompt, /live web search/);
      assert.doesNotMatch(prompt, /PRIVATE_CLASS_DETAILS/);
      return { text: '# Trip\nSource https://www.spain.info/en/', webSearches: 2 };
    },
  });
  assert.equal(result.webSearches, 2);
  assert.match(readFileSync(result.path, 'utf8'), /Source https/);
});
test('a response without a web search preserves the previous plan', async t => {
  const directory = fixture(t);
  writeFileSync(join(directory, 'proposal.md'), 'Previous valid plan');
  await assert.rejects(researchRun(directory, {
    run: async () => ({ text: 'https://example.com unverified', webSearches: 0 }),
  }), /backed by web searches/);
  assert.equal(readFileSync(join(directory, 'proposal.md'), 'utf8'), 'Previous valid plan');
});
test('provider failures preserve the previous plan and input', async t => {
  const directory = fixture(t);
  writeFileSync(join(directory, 'proposal.md'), 'Previous valid plan');
  await assert.rejects(researchRun(directory, { run: async () => { throw new Error('Offline'); } }), /Offline/);
  assert.equal(readFileSync(join(directory, 'proposal.md'), 'utf8'), 'Previous valid plan');
  assert.equal(JSON.parse(readFileSync(join(directory, 'input.json'), 'utf8')).runId, 'fictional');
});
test('a fully occupied schedule is rejected before calling the provider', async t => {
  const directory = fixture(t);
  const input = JSON.parse(readFileSync(join(directory, 'input.json'), 'utf8'));
  input.windows = [];
  writeFileSync(join(directory, 'input.json'), JSON.stringify(input));
  await assert.rejects(researchRun(directory, { run: async () => assert.fail('Provider should not be called') }), /No free travel window/);
});

test('two simultaneous requests cannot overwrite the same run', async t => {
  const directory = fixture(t);
  let finish;
  const first = researchRun(directory, { run: () => new Promise(resolve => { finish = resolve; }) });
  await assert.rejects(researchRun(directory), /already running/);
  finish({ text: 'Plan https://www.spain.info/en/', webSearches: 1 });
  await first;
});
