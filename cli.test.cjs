'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

function run(input, args = ['-']) {
  const result = spawnSync(process.execPath, ['cli.cjs', ...args], {
    cwd: __dirname, input, encoding: 'utf8'
  });
  assert.ifError(result.error);
  assert.doesNotMatch(result.stdout + result.stderr, /PRIVATE|free trials|LinkedIn/i);
  return result;
}

test('reads the bundled CSV file and prints only counts and states', () => {
  const { status, stdout, stderr } = run('', ['examples.csv']);
  assert.equal(status, 0);
  assert.equal(stderr, '');
  assert.match(stdout, /Drafts checked 2 .*Need attention 0/);
});

test('BOM, reordered headers, escaped quotes, commas and CRLF inside quotes', () => {
  const r = run('\uFEFFheadline,notes,intro\r\n"Go",PRIVATE,"a, ""b""\r\nc"\r\n\r\nYes,PRIVATE,🌎');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Row 2 +intro 8 chars, 0 emoji \(ok\).*headline 2 chars \(ok\)/);
  assert.match(r.stdout, /Row 3 +intro 1 chars, 1 emoji \(ok\).*headline 3 chars \(ok\)/);
});

test('warn, stop and empty all return 1 and count each draft once', () => {
  for (const [text, state] of [['x'.repeat(151), 'warn'], ['🌎'.repeat(11), 'stop'], ['', 'empty']]) {
    const r = run('intro,headline\nPRIVATE,Example\n' + text + ',PRIVATE');
    assert.equal(r.status, 1);
    assert.ok(r.stdout.includes('(' + state + ')'));
    assert.match(r.stdout, /Drafts checked 2 .*Need attention 1/);
  }
  const r = run('intro,headline\n,' + 'a'.repeat(201));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /headline 201 chars \(stop\)/);
  assert.match(r.stdout, /Need attention 1/);
});

test('invalid CSV returns 2 with no partial output or copy in the error', () => {
  for (const input of ['', 'intro,headline', 'intro,PRIVATE\na,b', 'intro,headline,intro\na,b,c',
    'intro,headline\nPRIVATE,ok\nshort', 'intro,headline\nPRIVATE,b,c',
    'intro,headline\n"PRIVATE,b', 'intro,headline\n"PRIVATE"x,b',
    'intro,headline\nPR"IVATE,b', Buffer.from([255, 255])]) {
    const r = run(input);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, '');
    assert.ok(r.stderr);
  }
});

test('missing path, extra arguments and unreadable files return 2', () => {
  for (const args of [[], ['PRIVATE.csv'], ['examples.csv', 'PRIVATE']]) {
    assert.equal(run('', args).status, 2);
  }
});
