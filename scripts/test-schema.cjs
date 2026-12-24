const assert = require('assert').strict;
const path = require('path');
const { execFileSync } = require('child_process');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const schema = require('../schema.json');
const { definitions } = schema;
const demo = require('../demo.json');

execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '--noEmit'], {
  cwd: path.resolve(__dirname, '..'),
  stdio: 'inherit',
});
require('ts-node').register({ transpileOnly: true });
const { ranklist } = require('../demo.ts');
assert.deepEqual(ranklist, demo);
assert.equal(demo.version, require('../package.json').version);
const [team] = demo.rows;
const solved = team.statuses.filter(({ result }) => result === 'AC' || result === 'FB');
assert.equal(team.score.value, solved.length);
const penalty = solved.reduce((total, { time: [minutes, unit], tries }) => {
  assert.equal(unit, 'min');
  return total + minutes + (tries - 1) * 20;
}, 0);
assert.deepEqual(team.score.time, [penalty, 'min']);

const ajv = addFormats(new Ajv({ strict: false, allErrors: true }));
const validate = ajv.compile(schema);
assert(validate(demo), ajv.errorsText(validate.errors));
const duration = ajv.getSchema(schema.$id + '#/definitions/TimeDuration');
const [tuple] = definitions.TimeDuration.oneOf;
assert.equal(tuple.minItems, 2);
assert.equal(tuple.maxItems, 2);
assert.deepEqual(definitions.TimeUnit.enum, ['ns', 'us', 'ms', 's', 'm', 'min', 'h', 'd']);
const examples = definitions.TimeDuration.examples;
assert(examples.includes('0:00:00.123400'));
for (const value of examples) assert(duration(value), JSON.stringify(value));
for (const unit of definitions.TimeUnit.enum) assert(duration([1, unit]), unit);
for (let digits = 1; digits <= 9; digits++) {
  assert(duration('-25:00:00.' + '1'.padEnd(digits, '0')));
}
for (const value of ['00:00', '1:2:03', '0:00:60', '1:60:00', '1:22:33.', '1:22:33.1234567890', [1, 'hr']]) {
  assert(!duration(value), JSON.stringify(value));
}
const criteria = definitions.SorterICPC.properties.config.properties.sortCriteria;
// Default-inserting validators must leave this field absent on legacy documents.
assert(!Object.hasOwn(criteria, 'default'));
assert.deepEqual(criteria.items.enum, ['scoreValue.desc', 'scoreTime.asc', 'lastAccepted.asc']);
assert(criteria.description.includes("['scoreValue.desc', 'scoreTime.asc']"));
assert(criteria.description.includes("['scoreValue.desc', 'scoreTime.asc', 'lastAccepted.asc']"));
assert.equal(criteria.minItems, 1);
assert.equal(criteria.uniqueItems, true);
assert(!definitions.SorterICPC.properties.config.required?.includes('sortCriteria'));
const config = definitions.SorterICPC.properties.config.properties;
assert.equal(config.rankingTimePrecision.$ref, '#/definitions/TimeUnit');
assert.deepEqual(config.rankingTimeRounding.enum, ['floor', 'ceil', 'round']);
assert.equal(config.rankingTimeRounding.default, 'floor');
assert(!Object.hasOwn(config.rankingTimePrecision, 'default'));

const withDefaults = addFormats(new Ajv({ strict: false, allErrors: true, useDefaults: true })).compile(schema);
for (const version of ['0.3.14', '0.4.0', '0.4.1']) {
  for (const algorithm of ['ICPC', 'score']) {
    const doc = JSON.parse(JSON.stringify(demo));
    doc.version = version;
    doc.sorter.algorithm = algorithm;
    assert(withDefaults(doc), JSON.stringify(withDefaults.errors));
    assert(!Object.hasOwn(doc.sorter.config, 'sortCriteria'));
    assert(!Object.hasOwn(doc.series[0].rule.options, 'includeOfficialOnly'));
    if (algorithm === 'score') assert.deepEqual(doc.sorter.config, {});
  }
}

const validateRule = ajv.getSchema(schema.$id + '#/definitions/RankSeriesRulePreset');
assert(validateRule({ preset: 'Normal' }));
assert(validateRule({ preset: 'UniqByUserField', options: { field: 'organization' } }));
assert(!validateRule({ preset: 'UniqByUserField', options: {} }));
assert(!validateRule({ preset: 'ICPC', options: { includeOfficialOnly: true } }));
assert(!validateRule({ preset: 'unknown' }));
const validateSorter = ajv.getSchema(schema.$id + '#/definitions/Sorter');
assert(!validateSorter({ algorithm: 'unknown', config: {} }));
for (const sortCriteria of [['scoreTime.asc'], criteria.items.enum.slice(0, 2), criteria.items.enum]) {
  assert(validateSorter({ algorithm: 'ICPC', config: { sortCriteria } }));
}
for (const sortCriteria of [[], ['scoreTime.desc'], ['scoreTime.asc', 'scoreTime.asc']]) {
  assert(!validateSorter({ algorithm: 'ICPC', config: { sortCriteria } }));
}
const scoreKeys = definitions.SorterScore.properties.config.properties.sortCriteria.items.enum;
assert.deepEqual(scoreKeys, criteria.items.enum.slice(0, 2));
assert(validateSorter({ algorithm: 'score', config: {} }));
for (const sortCriteria of [['scoreValue.desc'], ['scoreTime.asc'], scoreKeys, [...scoreKeys].reverse()]) {
  assert(validateSorter({ algorithm: 'score', config: { sortCriteria } }));
}
for (const sortCriteria of [
  [],
  'scoreValue.desc',
  ['scoreValue.desc', 'scoreValue.desc'],
  ['scoreTime.desc'],
  ['lastAccepted.asc'],
  criteria.items.enum,
]) {
  assert(!validateSorter({ algorithm: 'score', config: { sortCriteria } }));
}
