// The tools the AI may call. Two read your data. One per action proposes it, and the AI SDK holds it for a person's
// approval (toolApproval: 'user-approval'), so it can never run on its own.
import { tool, jsonSchema } from 'ai';
import { search, getRecord } from './data.js';
import { executeAction } from './actions.js';

export function buildTools({ records, actions }) {
  const tools = {
    searchData: tool({
      description: 'Search the app data (the files in data/ and the connected sheet). Use it before you name a person, a number or a fact that is not in the request. Put every name in one query, for example "Otto Tess Wren": it returns the best five records.',
      inputSchema: jsonSchema({ type: 'object', properties: { query: { type: 'string', description: 'Keywords or names, all in one query' } }, required: ['query'], additionalProperties: false }),
      execute: async ({ query }) => ({ matches: search(records, query) }),
    }),
    readRecord: tool({
      description: 'Read one record in full, by the id searchData returned (for example "team.csv#2").',
      inputSchema: jsonSchema({ type: 'object', properties: { id: { type: 'string' } }, required: ['id'], additionalProperties: false }),
      execute: async ({ id }) => getRecord(records, id) || { error: 'No record with that id.' },
    }),
  };
  const toolApproval = {};
  for (const a of actions || []) {
    const props = Object.fromEntries(Object.entries(a.fields || {}).map(([k, d]) => [k, { type: 'string', minLength: 1, description: d }]));
    tools[a.id] = tool({
      description: `${a.description} Call this tool to propose it: writing the message in your answer does not propose anything. A person must approve it before it runs. Propose it at most once.`,
      inputSchema: jsonSchema({ type: 'object', properties: props, required: Object.keys(props), additionalProperties: false }),
      execute: async (input) => executeAction(actions, a.id, input),
    });
    toolApproval[a.id] = 'user-approval';
  }
  return { tools, toolApproval };
}
