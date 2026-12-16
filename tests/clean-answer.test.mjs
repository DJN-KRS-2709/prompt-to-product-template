// The two fixes the app makes to every AI answer (lib/agent/clean.js): no trailing JSON block, and names as the request gives them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stripTrailingJson, namesAsInRequest, cleanAnswer, fullNames } from '../lib/agent/clean.js';
import { toRecords } from '../lib/agent/data.js';
import { instructionsFor } from '../lib/agent/run.js';

const recap = 'Decisions\n- Ship on Thursday.\n\nAction items\n- Otto: fix the blocker.\n\nOpen questions\n- None in the notes.';
const team = toRecords('team.csv', 'name,role\nOtto Brimley,Engineer\nInes Marlow,Product manager\nMira Halloway,Head of growth\n');

test('a fenced JSON block at the end of the answer is cut off', () => {
  const answer = `${recap}\n\n\`\`\`json\n{"action":"send_follow_up","to":"Otto"}\n\`\`\``;
  assert.equal(stripTrailingJson(answer), recap);
});

test('a bare JSON object or array at the end is cut off', () => {
  assert.equal(stripTrailingJson(`${recap}\n{"action": "send_follow_up", "input": {"to": "Otto"}}`), recap);
  assert.equal(stripTrailingJson(`${recap}\n[\n  {"to": "Otto"}\n]\n`), recap);
});

test('everything else is left as it is', () => {
  assert.equal(stripTrailingJson(recap), recap);
  assert.equal(stripTrailingJson(`${recap}\n{not json}`), `${recap}\n{not json}`);
  assert.equal(stripTrailingJson('Use {braces} in the middle. Fine.'), 'Use {braces} in the middle. Fine.');
  // An answer that is only JSON keeps its text: there is nothing else to show.
  assert.equal(stripTrailingJson('{"a":1}'), '{"a":1}');
  assert.equal(stripTrailingJson(''), '');
});

test('a last name from the data is taken out when the request gives only the first name', () => {
  assert.deepEqual(fullNames(team), ['Otto Brimley', 'Ines Marlow', 'Mira Halloway']);
  const out = namesAsInRequest('Otto Brimley: fix the blocker. Ines Marlow: write the note.', 'Otto fixes the blocker. Ines writes the note.', team);
  assert.equal(out, 'Otto: fix the blocker. Ines: write the note.');
});

test('a full name the request gives stays full, and other text is untouched', () => {
  const input = 'Otto Brimley fixes it. Ines writes the note. Mira asks about emails.';
  assert.equal(namesAsInRequest('Otto Brimley: fix it. Ines Marlow: write it.', input, team), 'Otto Brimley: fix it. Ines: write it.');
  assert.equal(namesAsInRequest('Ottoman Brimleys', 'Otto', team), 'Ottoman Brimleys');
  assert.equal(namesAsInRequest('Mira Halloway asks.', 'Halloway and Mira met.', team), 'Mira Halloway asks.');
});

test('cleanAnswer does both', () => {
  const out = cleanAnswer('Otto Brimley: fix it.\n{"to":"Otto Brimley"}', { input: 'Otto will fix it.', records: team });
  assert.equal(out, 'Otto: fix it.');
});

test('the app tells the model to write names the way the request gives them', () => {
  assert.match(instructionsFor({ skill: '# Skill' }), /a first name stays a first name, never add a last name from the data/);
});
