const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { checkPackage, checkVersion, releaseNotes } = require('./release.cjs');

const pkg = require('../package.json');
const demo = require('../demo.json');
const schema = require('../schema.json');
const types = fs.readFileSync(path.join(__dirname, '../index.d.ts'), 'utf8');
const tag = 'v' + pkg.version;

test('accepts a stable tag only when it matches all version declarations', () => {
  assert.equal(checkVersion(tag, pkg, schema, demo, types), pkg.version);
  for (const invalid of [pkg.version, 'v0.04.0', 'v1.2.3-beta.4', 'v0.4', 'v999.0.0', 'v1.0.0/other']) {
    assert.throws(() => checkVersion(invalid, pkg, schema, demo, types));
  }
  assert.throws(() => checkVersion(tag, { ...pkg, name: 'other' }, schema, demo, types));
  assert.throws(() => checkVersion(tag, pkg, { $id: 'wrong' }, demo, types));
  assert.throws(() => checkVersion(tag, pkg, schema, { version: 'wrong' }, types));
  assert.throws(() => checkVersion(tag, pkg, schema, demo, ''));
});

test('uses only the exact changelog section, keeping nested headings and fenced examples', () => {
  const notes = '### Changes\n\n- Added feature\n\n~~~md\n## Example\n~~~';
  const changelog = [
    '# CHANGELOG',
    '## 0.4.01',
    'ignored',
    '## 0.4.0',
    '',
    notes,
    '',
    '## 0.3.14',
    'older',
  ].join('\r\n');
  assert.equal(releaseNotes(changelog, '0.4.0'), notes + '\n');
  assert.equal(releaseNotes(changelog, '0.3.14'), 'older\n');
});

test('rejects missing, empty and duplicate changelog entries', () => {
  for (const text of [
    '## 0.4.01\nwrong version',
    '## 0.4.0\n\n## 0.3.14\nolder',
    '## 0.4.0\na\n## 0.4.0\nb',
  ]) {
    assert.throws(() => releaseNotes(text, '0.4.0'));
  }
});

test('rejects missing or unexpected package contents', () => {
  const paths = [
    'LICENSE',
    'README.md',
    'package.json',
    'schema.json',
    'index.d.ts',
    ...fs
      .readdirSync(path.join(__dirname, '../specs'))
      .filter((f) => f.endsWith('.md'))
      .map((f) => 'specs/' + f),
  ];
  const pack = (entries) =>
    checkPackage(
      { name: pkg.name, version: pkg.version, files: entries.map((path) => ({ path })) },
      pkg.version
    );
  pack(paths);
  assert.throws(() => pack(paths.slice(1)));
  assert.throws(() => pack([...paths, 'unexpected.txt']));
});
