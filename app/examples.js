import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'spec', 'examples');

// Your real examples: every spec/examples/<name>.md file.
// A file named <name>.sample-answer.md next to it is the sample answer the screen shows when real AI is off or out of reach.
// A file named <name>.sample-action.json is the action the agent would propose for it (see agent.actions in app/config.js).
export async function loadExamples() {
  let files = [];
  try {
    files = await readdir(DIR);
  } catch {
    return [];
  }
  const inputs = files.filter((f) => f.endsWith('.md') && !f.endsWith('.sample-answer.md')).sort();
  return Promise.all(
    inputs.map(async (file) => {
      const name = file.replace(/\.md$/, '');
      const input = (await readFile(path.join(DIR, file), 'utf8')).trim();
      let sample = '';
      let action = null;
      try {
        sample = (await readFile(path.join(DIR, `${name}.sample-answer.md`), 'utf8')).trim();
      } catch {}
      try {
        action = JSON.parse(await readFile(path.join(DIR, `${name}.sample-action.json`), 'utf8'));
      } catch {}
      return { name, input, sample, action };
    }),
  );
}
