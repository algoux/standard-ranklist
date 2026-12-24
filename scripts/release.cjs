'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const name = '@algoux/standard-ranklist';
const allowed = [
  'LICENSE',
  'README.md',
  'index.d.ts',
  'package.json',
  'schema.json',
  'specs/README.md',
  'specs/data-types.md',
  'specs/markers.md',
  'specs/ranklist.md',
  'specs/series.md',
  'specs/sorting.md',
];

function releaseNotes(changelog, version) {
  const lines = changelog.replace(/\r\n?/g, '\n').split('\n');
  let start, end, fence;
  for (const [index, line] of lines.entries()) {
    if (fence) {
      if (fence.test(line)) fence = null;
      continue;
    }
    const code = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (code) {
      fence = new RegExp('^ {0,3}' + code[1][0] + '{' + code[1].length + ',}\\s*$');
      continue;
    }
    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (!heading) continue;
    if (start !== undefined && end === undefined) end = index;
    if (heading[1] === version) {
      assert.equal(start, undefined, 'Duplicate changelog section for ' + version);
      start = index + 1;
    }
  }
  assert.notEqual(start, undefined, 'Missing changelog section for ' + version);
  const notes = lines.slice(start, end).join('\n').trim();
  assert(notes, 'Empty changelog section for ' + version);
  return notes + '\n';
}

function checkVersion(tag, pkg, schema, demo, types) {
  assert.match(tag, /^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/, 'Expected vMAJOR.MINOR.PATCH');
  const version = tag.slice(1);
  assert.equal(pkg.name, name);
  assert.equal(pkg.version, version, 'Tag and package.json versions differ');
  assert.equal(pkg.repository.url, 'https://github.com/algoux/standard-ranklist');
  assert.equal(pkg.publishConfig.registry, 'https://registry.npmjs.org/');
  assert.equal(schema.$id, 'https://unpkg.com/' + name + '@' + version + '/schema.json');
  assert.equal(demo.version, version);
  assert.equal(types.match(/^export type Version = ['"]([^'"]+)['"];/m)?.[1], version);
  return version;
}

function checkPackage(info, version) {
  assert.equal(info.name, name);
  assert.equal(info.version, version);
  assert.deepEqual(info.files.map((file) => file.path).sort(), allowed, 'Unexpected npm package contents');
}

function main([command, tag, directory]) {
  const pkg = JSON.parse(read('package.json'));
  const version = checkVersion(
    tag,
    pkg,
    JSON.parse(read('schema.json')),
    JSON.parse(read('demo.json')),
    read('index.d.ts')
  );
  const notes = releaseNotes(read('CHANGELOG.md'), version);
  const out = path.resolve(directory);
  const noteFile = path.join(out, 'notes.md');

  if (command === 'prepare') {
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(noteFile, notes, { flag: 'wx' });
    return;
  }
  assert.equal(command, 'pack');
  assert.equal(fs.readFileSync(noteFile, 'utf8'), notes, 'Release notes changed during checks');
  const packed = execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', out], {
    cwd: root,
    encoding: 'utf8',
  });
  const [info] = JSON.parse(packed);
  checkPackage(info, version);
  fs.renameSync(path.join(out, info.filename), path.join(out, 'package.tgz'));
  console.log(info.name, info.version, info.integrity);
}

if (require.main === module) main(process.argv.slice(2));
module.exports = { checkPackage, checkVersion, releaseNotes };
