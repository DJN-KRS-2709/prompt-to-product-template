// A tiny stand-in for Upstash Redis's REST API, so tests can check the database code without an account.
import { createServer } from 'node:http';

export function startFakeUpstash(token, port = 0) {
  const data = new Map();
  const run = ([cmd, key, ...args]) => {
    switch (cmd.toUpperCase()) {
      case 'INCRBY': {
        const v = (Number(data.get(key)) || 0) + Number(args[0]);
        data.set(key, String(v));
        return v;
      }
      case 'EXPIRE': return 1;
      case 'SET': data.set(key, args[0]); return 'OK';
      case 'GET': return data.has(key) ? data.get(key) : null;
      case 'LPUSH': {
        const l = data.get(key) || [];
        l.unshift(args[0]);
        data.set(key, l);
        return l.length;
      }
      case 'LTRIM': {
        data.set(key, (data.get(key) || []).slice(Number(args[0]), Number(args[1]) + 1));
        return 'OK';
      }
      case 'LRANGE': return (data.get(key) || []).slice(Number(args[0]), Number(args[1]) + 1);
      case 'DEL': return data.delete(key) ? 1 : 0;
      default: throw new Error(`unknown command ${cmd}`);
    }
  };
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      if (req.headers.authorization !== `Bearer ${token}`) {
        res.writeHead(401).end(JSON.stringify({ error: 'Unauthorized' }));
        return;
      }
      const cmds = JSON.parse(body);
      const out = (req.url === '/pipeline' ? cmds : [cmds]).map((c) => {
        try {
          return { result: run(c) };
        } catch (e) {
          return { error: e.message };
        }
      });
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(req.url === '/pipeline' ? out : out[0]));
    });
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}`, data })));
}
