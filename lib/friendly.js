// Wraps an API route so an unexpected error (the database down, a wrong database address) answers with a short JSON
// message the screen can show, instead of a bare 500 page. The real error goes to the server log.
const STORE = /Database answered|fetch failed|ECONNREFUSED|ENOTFOUND|KV_REST|Upstash/i;

export function friendlyError(err) {
  const msg = String(err?.message || err || '');
  return STORE.test(msg) || STORE.test(String(err?.cause?.code || ''))
    ? { status: 503, code: 'store_down', error: "The app can't reach its database right now. Nothing was done. Try again in a minute." }
    : { status: 500, code: 'server_error', error: 'Something went wrong on our side. Nothing was done. Try again in a minute.' };
}

export function friendly(handler) {
  return async function route(request, ctx) {
    try {
      return await handler(request, ctx);
    } catch (err) {
      console.error('Route failed:', err?.message || err);
      const f = friendlyError(err);
      return Response.json({ mode: 'error', code: f.code, error: f.error }, { status: f.status });
    }
  };
}
