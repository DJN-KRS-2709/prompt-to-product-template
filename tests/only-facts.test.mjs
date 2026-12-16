// The answer step against invented facts: the starter skill and the app's own instructions must keep the rules
// that stop added questions, owners and next steps (the only-facts-from-notes eval check).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instructionsFor } from '../lib/agent/run.js';

const skill = readFileSync(new URL('../skills/skill.md', import.meta.url), 'utf8');
// Lab 3 replaces the starter skill with yours; these rules belong to the starter's meeting-notes skill.
const starterSkill = /Action items/.test(skill) && /meeting notes/i.test(skill);

test('the starter skill forbids owners, questions and next steps the notes do not give', { skip: !starterSkill && 'the skill is yours now (Lab 3)' }, () => {
  assert.match(skill, /with the person the notes give for it/);
  assert.match(skill, /Never both\./);
  assert.match(skill, /is not a new action item/);
  assert.match(skill, /Never pick an owner from the data/);
  assert.match(skill, /never write a question or a next step of your own/);
  assert.match(skill, /None in the notes\./);
  assert.match(skill, /only when the notes have nothing at all for it/);
  assert.match(skill, /just noting it/);
  assert.match(skill, /"done" stays "done"/);
  // One placement rule for noted and parked items, and names as the notes give them.
  assert.match(skill, /written as "Noted:" or "Parked:"/);
  assert.match(skill, /always goes there and nowhere else/);
  assert.match(skill, /never add a last name from the data/);
});

test('the app tells the model the data checks names, it never adds an owner or a task', () => {
  const text = instructionsFor({ skill, actions: [{ id: 'send_follow_up', description: 'Send the recap.' }] });
  assert.match(text, /never to add an owner, a task or a fact the request does not give/);
});
