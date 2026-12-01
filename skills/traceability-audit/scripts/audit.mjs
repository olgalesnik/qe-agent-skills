#!/usr/bin/env node
// Traceability audit: requirements -> test cases -> automated tests.
// Read-only. No dependencies. Works on a folder that holds:
//   requirements/*.md   front matter: id, title, priority (critical|high|medium|low), area
//   test-cases/*.md     front matter: id, title, verifies: [REQ-...], type (automated|manual), automation (path)
//   test/**/*.js        automated tests whose names start with the test case ID ("TC-CHAT-001: ...")
//
// Usage:
//   node audit.mjs --root demo [--out reports] [--baseline demo/known-gaps.json] [--gate]
// Exit codes: 0 = no new gaps (or no --gate), 1 = --gate and new gaps found, 2 = bad usage.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const RULES = {
  'missing-field': { severity: 'high', text: 'A required front-matter field is missing' },
  'no-test-case': { severity: 'critical', text: 'Requirement has no test case' },
  'critical-not-automated': { severity: 'high', text: 'Critical requirement has no automated test case' },
  'unknown-requirement': { severity: 'high', text: 'Test case verifies a requirement that does not exist' },
  'automation-missing': { severity: 'high', text: 'Test case says it is automated, but no test in code carries its ID' },
  'no-steps': { severity: 'medium', text: 'Manual test case has no steps table' },
};
const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'];
const REQUIRED = {
  requirement: ['id', 'title', 'priority'],
  testCase: ['id', 'title', 'verifies', 'type'],
};

/** Parse the small YAML subset used in front matter: `key: value` and `key: [a, b]`. */
export function parseFrontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const [, key, raw] = kv;
    const value = raw.trim();
    data[key] = value.startsWith('[') && value.endsWith(']')
      ? value.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean)
      : value;
  }
  return { data, body: m[2] };
}

const readMarkdown = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((f) => ({ file: path.join(dir, f), ...parseFrontMatter(fs.readFileSync(path.join(dir, f), 'utf8')) }));

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(p) : /\.(c|m)?[jt]s$/.test(e.name) ? [p] : [];
  });
}

/** Test case IDs that appear at the start of a test name in the code: test('TC-X-001: ...'). */
export function automatedIds(testDir) {
  const ids = new Set();
  for (const file of listFiles(testDir)) {
    const src = fs.readFileSync(file, 'utf8');
    for (const m of src.matchAll(/\b(?:test|it)\s*\(\s*['"`]([A-Z][A-Z0-9]*-[A-Z0-9-]*\d)\b/g)) ids.add(m[1]);
  }
  return ids;
}

/** Run every rule. Returns { requirements, testCases, gaps, coverage }. */
export function audit(root) {
  const requirements = readMarkdown(path.join(root, 'requirements'));
  const testCases = readMarkdown(path.join(root, 'test-cases'));
  const inCode = automatedIds(path.join(root, 'test'));
  const gaps = [];
  const add = (rule, id, detail, file) => gaps.push({ key: `${rule}:${id}`, rule, severity: RULES[rule].severity, id, detail, file });

  for (const r of requirements) {
    for (const f of REQUIRED.requirement) if (!r.data[f]) add('missing-field', r.data.id || path.basename(r.file), `requirement is missing "${f}"`, r.file);
  }
  for (const t of testCases) {
    for (const f of REQUIRED.testCase) if (!t.data[f] || (Array.isArray(t.data[f]) && !t.data[f].length)) add('missing-field', t.data.id || path.basename(t.file), `test case is missing "${f}"`, t.file);
  }

  const reqIds = new Set(requirements.map((r) => r.data.id).filter(Boolean));
  const casesFor = new Map([...reqIds].map((id) => [id, []]));
  for (const t of testCases) {
    for (const reqId of [].concat(t.data.verifies || [])) {
      if (casesFor.has(reqId)) casesFor.get(reqId).push(t);
      else add('unknown-requirement', t.data.id, `verifies ${reqId}, which has no requirement file`, t.file);
    }
    if (t.data.type === 'automated' && !inCode.has(t.data.id)) {
      add('automation-missing', t.data.id, `no test named "${t.data.id}: ..." under test/`, t.file);
    }
    if (t.data.type === 'manual' && !/^\|.*\|\s*$/m.test(t.body)) add('no-steps', t.data.id, 'add a steps table', t.file);
  }

  for (const r of requirements) {
    const id = r.data.id;
    if (!id) continue;
    const cases = casesFor.get(id);
    if (!cases.length) add('no-test-case', id, r.data.title || '', r.file);
    else if (r.data.priority === 'critical' && !cases.some((t) => t.data.type === 'automated' && inCode.has(t.data.id))) {
      add('critical-not-automated', id, 'add at least one automated test case with a matching test in code', r.file);
    }
  }

  gaps.sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity) || a.key.localeCompare(b.key));
  const covered = requirements.filter((r) => casesFor.get(r.data.id)?.length).length;
  const automated = requirements.filter((r) => casesFor.get(r.data.id)?.some((t) => t.data.type === 'automated' && inCode.has(t.data.id))).length;
  return {
    requirements: requirements.length,
    testCases: testCases.length,
    gaps,
    coverage: { covered, automated, total: requirements.length },
  };
}

/** Split gaps into new ones and ones already accepted in the baseline; list baseline entries that are now fixed. */
export function compareBaseline(gaps, baselineKeys = []) {
  const accepted = new Set(baselineKeys);
  const current = new Set(gaps.map((g) => g.key));
  return {
    fresh: gaps.filter((g) => !accepted.has(g.key)),
    known: gaps.filter((g) => accepted.has(g.key)),
    fixed: [...accepted].filter((k) => !current.has(k)),
  };
}

const pct = (n, d) => (d ? `${Math.round((n / d) * 100)}%` : 'n/a');

export function toMarkdown(result, cmp) {
  const { coverage: c } = result;
  const lines = [
    '# Traceability audit',
    '',
    `${result.requirements} requirements, ${result.testCases} test cases.`,
    `Requirements with a test case: ${c.covered} of ${c.total} (${pct(c.covered, c.total)}).`,
    `Requirements with an automated test in code: ${c.automated} of ${c.total} (${pct(c.automated, c.total)}).`,
    `Gaps: ${result.gaps.length} (${cmp.fresh.length} new, ${cmp.known.length} accepted in baseline).`,
    '',
  ];
  if (result.gaps.length) {
    lines.push('| Severity | ID | Gap | Detail | Status |', '| --- | --- | --- | --- | --- |');
    const known = new Set(cmp.known.map((g) => g.key));
    for (const g of result.gaps) {
      lines.push(`| ${g.severity} | ${g.id} | ${RULES[g.rule].text} | ${g.detail} | ${known.has(g.key) ? 'baseline' : 'NEW'} |`);
    }
  } else {
    lines.push('No gaps found.');
  }
  if (cmp.fixed.length) lines.push('', `Fixed since the baseline (remove these from the baseline file): ${cmp.fixed.join(', ')}`);
  return lines.join('\n') + '\n';
}

function parseArgs(argv) {
  const args = { root: '.', out: null, baseline: null, gate: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--gate') args.gate = true;
    else if (['--root', '--out', '--baseline'].includes(a) && argv[i + 1]) args[a.slice(2)] = argv[++i];
    else if (a === '--help' || a === '-h') args.help = true;
    else throw new Error(`unknown argument: ${a}`);
  }
  return args;
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  if (args.help) {
    console.log('node audit.mjs --root <folder> [--out <folder>] [--baseline <file>] [--gate]');
    return;
  }
  if (!fs.existsSync(path.join(args.root, 'requirements'))) {
    console.error(`no requirements/ folder under ${path.resolve(args.root)}`);
    process.exit(2);
  }
  const result = audit(args.root);
  const baseline = args.baseline && fs.existsSync(args.baseline) ? JSON.parse(fs.readFileSync(args.baseline, 'utf8')).accepted || [] : [];
  const cmp = compareBaseline(result.gaps, baseline);
  const md = toMarkdown(result, cmp);
  console.log(md);
  if (args.out) {
    fs.mkdirSync(args.out, { recursive: true });
    fs.writeFileSync(path.join(args.out, 'traceability.md'), md);
    fs.writeFileSync(path.join(args.out, 'traceability.json'), JSON.stringify({ ...result, newGaps: cmp.fresh.map((g) => g.key), fixedSinceBaseline: cmp.fixed }, null, 2));
  }
  if (args.gate && cmp.fresh.length) {
    console.error(`Gate failed: ${cmp.fresh.length} new gap(s).`);
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main();
