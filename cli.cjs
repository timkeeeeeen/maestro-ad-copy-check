#!/usr/bin/env node
'use strict';

const { readFileSync } = require('node:fs');
const { analyze } = require('./counts.js');

class InputError extends Error {}

// A quoted field may span physical lines. Row numbers count CSV records.
function parseCsv(source) {
  const rows = [];
  let row = [], field = '', quoted = false, closed = false;
  const finishField = () => {
    row.push(field);
    field = '';
    closed = false;
  };
  const finishRow = () => {
    if (row.length || field || closed) {
      finishField();
      rows.push(row);
      row = [];
    }
  };
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (source[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (ch === ',') {
      finishField();
    } else if (ch === '\r' || ch === '\n') {
      finishRow();
      if (ch === '\r' && source[i + 1] === '\n') i++;
    } else if (closed || (ch === '"' && field)) {
      throw new InputError(`Invalid quoting in CSV row ${rows.length + 1}.`);
    } else if (ch === '"') {
      quoted = true;
    } else {
      field += ch;
    }
  }
  if (quoted) throw new InputError(`Unclosed quote in CSV row ${rows.length + 1}.`);
  finishRow();
  return rows;
}

function audit(path) {
  let source;
  try {
    source = new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(path === "-" ? 0 : path));
  } catch {
    throw new InputError('Cannot read the file as UTF-8.');
  }
  if (source.includes('\0')) throw new InputError('Unexpected null byte in CSV.');
  const [header = [], ...drafts] = parseCsv(source);
  const names = header.map(name => name.trim());
  const fields = ['intro', 'headline'];
  if (names.includes('') || new Set(names).size !== names.length ||
      fields.some(name => !names.includes(name))) {
    throw new InputError('Use unique column names including intro and headline.');
  }
  if (!drafts.length) throw new InputError('Include at least one draft after the header.');
  const invalid = drafts.findIndex(row => row.length !== names.length);
  if (invalid >= 0) throw new InputError(`Expected ${names.length} fields in CSV row ${invalid + 2}.`);

  let attention = 0;
  drafts.forEach((row, i) => {
    let flagged = false;
    const report = fields.map(key => {
      const { count, state, emoji } = analyze(key, row[names.indexOf(key)]);
      if (state !== 'ok') flagged = true;
      const symbols = key === 'intro' ? `, ${emoji} emoji` : '';
      return `${key} ${count} chars${symbols} (${state})`;
    });
    console.log(`Row ${i + 2}  ${report.join('  |  ')}`);
    if (flagged) attention++;
  });
  console.log(`Drafts checked ${drafts.length}  |  Need attention ${attention}`);
  return attention ? 1 : 0;
}

if (require.main === module) {
  try {
    if (process.argv.length !== 3) throw new InputError('Usage: maestro-ad-copy-check <drafts.csv | ->');
    process.exitCode = audit(process.argv[2]);
  } catch (error) {
    console.error(error instanceof InputError ? error.message : 'Unable to check the drafts.');
    process.exitCode = 2;
  }
}
