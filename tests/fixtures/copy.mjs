// One server copy for tests/two-copies.test.mjs. Each run is its own Node process with its own memory, the way two
// copies of the app on Vercel are. Usage: node copy.mjs <save|take|decide|hold|rate|spend|cap|warn> [arg]. Prints one JSON line.
const [cmd, arg] = process.argv.slice(2);
const { storeKind, storeWarning } = await import('../../lib/store.js');
const { savePending, takePending, refusalStatus, decideApproval, holdPending } = await import('../../lib/agent/pending.js');
const { checkRateLimit, checkSpendCap, recordSpend } = await import('../../lib/limits.js');
const NOW = Date.UTC(2026, 11, 15, 12, 1);
let out;
if (cmd === 'save') out = { id: await savePending({ mode: 'sample', action: 'send_note', input: { to: 'Mila', body: 'Hi' } }) };
if (cmd === 'take') {
  const r = await takePending(arg);
  out = { ok: r.ok, code: r.code || null, status: r.ok ? 200 : refusalStatus(r.code), to: r.item?.input?.to || null };
}
if (cmd === 'rate') {
  const results = [];
  for (let i = 0; i < Number(arg); i++) results.push((await checkRateLimit('net:visitor', { answersPerWindow: 10, windowMinutes: 10 }, NOW)).ok);
  out = { results };
}
if (cmd === 'spend') {
  for (let i = 0; i < Number(arg); i++) await recordSpend(500, NOW);
  out = { done: true };
}
if (cmd === 'cap') out = await checkSpendCap({ answersPerDay: 3, tokensPerDay: 200000 }, NOW);
if (cmd === 'decide') {
  const r = await decideApproval(arg);
  out = { ok: r.ok, status: r.ok ? 200 : r.status, code: r.code || null, error: r.error || null };
}
if (cmd === 'hold') {
  try {
    out = { held: (await holdPending({ mode: 'sample', pending: [{ action: 'send_note', input: { to: 'Mila' }, approvalId: 'p1' }] })).length };
  } catch (err) {
    out = { held: 0, notice: err.notice || err.message };
  }
}
if (cmd === 'warn') out = { kind: storeKind(), warning: storeWarning() };
console.log(JSON.stringify(out));
