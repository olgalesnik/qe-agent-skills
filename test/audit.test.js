// Unit tests for the traceability audit script, on small throwaway fixtures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { audit, compareBaseline, parseFrontMatter, toMarkdown } from '../skills/traceability-audit/scripts/audit.mjs';

function fixture(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  }
  return root;
}
const req = (id, priority = 'high') => `---\nid: ${id}\ntitle: ${id} title\npriority: ${priority}\n---\nText\n`;
const tc = (id, verifies, type = 'automated', body = '| # | Action | Expected |\n| --- | --- | --- |\n| 1 | a | b |\n') =>
  `---\nid: ${id}\ntitle: ${id} title\nverifies: [${verifies.join(', ')}]\ntype: ${type}\n---\n${body}`;
const rules = (result) => result.gaps.map((g) => g.key).sort();

test('front matter: scalars and lists, Windows line endings', () => {
  const { data, body } = parseFrontMatter('---\r\nid: X-1\r\nverifies: [A-1, B-2]\r\n---\r\nBody');
  assert.deepEqual(data, { id: 'X-1', verifies: ['A-1', 'B-2'] });
  assert.equal(body, 'Body');
});

test('a fully traced project has no gaps', () => {
  const root = fixture({
    'requirements/R-1.md': req('R-1', 'critical'),
    'test-cases/T-1.md': tc('T-1', ['R-1']),
    'test/a.test.js': "test('T-1: works', () => {});",
  });
  const result = audit(root);
  assert.deepEqual(result.gaps, []);
  assert.deepEqual(result.coverage, { covered: 1, automated: 1, total: 1 });
});

test('each rule fires on its own problem', () => {
  const root = fixture({
    'requirements/R-1.md': req('R-1'),                         // no test case
    'requirements/R-2.md': req('R-2', 'critical'),             // only a manual test
    'requirements/R-3.md': '---\nid: R-3\ntitle: t\n---\n',    // missing priority
    'test-cases/T-2.md': tc('T-2', ['R-2'], 'manual'),
    'test-cases/T-3.md': tc('T-3', ['R-3', 'R-99']),           // unknown requirement, automation missing
    'test-cases/T-4.md': tc('T-4', ['R-3'], 'manual', 'no table here'),
  });
  assert.deepEqual(rules(audit(root)), [
    'automation-missing:T-3',
    'critical-not-automated:R-2',
    'missing-field:R-3',
    'no-steps:T-4',
    'no-test-case:R-1',
    'unknown-requirement:T-3',
  ]);
});

test('a test name only counts when it starts with the ID', () => {
  const root = fixture({
    'requirements/R-1.md': req('R-1'),
    'test-cases/T-1.md': tc('T-1', ['R-1']),
    'test/a.test.js': "test('covers T-1 somewhere', () => {}); // T-1: in a comment",
  });
  assert.deepEqual(rules(audit(root)), ['automation-missing:T-1']);
});

test('baseline: only new gaps fail, fixed entries are reported', () => {
  const gaps = [{ key: 'a:1' }, { key: 'b:2' }];
  const cmp = compareBaseline(gaps, ['a:1', 'c:3']);
  assert.deepEqual(cmp.fresh.map((g) => g.key), ['b:2']);
  assert.deepEqual(cmp.known.map((g) => g.key), ['a:1']);
  assert.deepEqual(cmp.fixed, ['c:3']);
});

test('the demo ships with exactly the gaps in its baseline', () => {
  const result = audit('demo');
  const baseline = JSON.parse(fs.readFileSync('demo/known-gaps.json', 'utf8')).accepted;
  const cmp = compareBaseline(result.gaps, baseline);
  assert.equal(cmp.fresh.length, 0, toMarkdown(result, cmp));
});
