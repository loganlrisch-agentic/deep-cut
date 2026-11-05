import { getConfig } from './config.js';
import { AppError } from './errors.js';

// Talks to Upstash Redis over its REST API, so no extra packages are needed.
class UpstashStore {
  constructor(url, token) {
    this.kind = 'upstash';
    this.url = url;
    this.token = token;
  }

  async send(path, body) {
    let res;
    try {
      res = await fetch(this.url + path, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      throw new AppError('storage_unreachable', 503, 'Could not reach the Upstash database.');
    }
    const data = await res.json().catch(() => null);
    if (!res.ok || data === null) {
      throw new AppError('storage_error', 503, `Upstash answered HTTP ${res.status}${data?.error ? `: ${data.error}` : ''}.`);
    }
    return data;
  }

  async cmd(...args) {
    const data = await this.send('', args);
    if (data.error) throw new AppError('storage_error', 503, `Upstash: ${data.error}`);
    return data.result;
  }

  async pipeline(commands) {
    const data = await this.send('/pipeline', commands);
    return data.map((r) => {
      if (r.error) throw new AppError('storage_error', 503, `Upstash: ${r.error}`);
      return r.result;
    });
  }
}

// In-memory stand-in for local development and tests. Data is lost when the process stops.
class MemoryStore {
  constructor() {
    this.kind = 'memory';
    this.map = new Map();
  }

  entry(key) {
    const e = this.map.get(key);
    if (!e) return null;
    if (e.exp && e.exp <= Date.now()) {
      this.map.delete(key);
      return null;
    }
    return e;
  }

  exec([name, ...a]) {
    switch (String(name).toUpperCase()) {
      case 'PING':
        return 'PONG';
      case 'GET': {
        const e = this.entry(a[0]);
        return e ? e.v : null;
      }
      case 'MGET':
        return a.map((k) => {
          const e = this.entry(k);
          return e ? e.v : null;
        });
      case 'SET': {
        const [key, value, ...opts] = a;
        let nx = false;
        let ex = 0;
        for (let i = 0; i < opts.length; i++) {
          const o = String(opts[i]).toUpperCase();
          if (o === 'NX') nx = true;
          else if (o === 'EX') ex = Number(opts[++i]);
        }
        if (nx && this.entry(key)) return null;
        this.map.set(key, { v: String(value), exp: ex ? Date.now() + ex * 1000 : 0 });
        return 'OK';
      }
      case 'INCR': {
        const e = this.entry(a[0]);
        const n = (e ? Number.parseInt(e.v, 10) : 0) + 1;
        this.map.set(a[0], { v: String(n), exp: e ? e.exp : 0 });
        return n;
      }
      case 'EXPIRE': {
        const e = this.entry(a[0]);
        if (!e) return 0;
        e.exp = Date.now() + Number(a[1]) * 1000;
        return 1;
      }
      case 'HINCRBY': {
        const [key, field, by] = a;
        const e = this.entry(key);
        const h = e ? e.v : {};
        h[field] = (Number(h[field]) || 0) + Number(by);
        this.map.set(key, { v: h, exp: e ? e.exp : 0 });
        return h[field];
      }
      case 'HSETNX': {
        const [key, field, value] = a;
        const e = this.entry(key);
        const h = e ? e.v : {};
        if (field in h) return 0;
        h[field] = String(value);
        this.map.set(key, { v: h, exp: e ? e.exp : 0 });
        return 1;
      }
      case 'HLEN': {
        const e = this.entry(a[0]);
        return e ? Object.keys(e.v).length : 0;
      }
      case 'HGETALL': {
        const e = this.entry(a[0]);
        return e ? Object.entries(e.v).flatMap(([k, v]) => [k, String(v)]) : [];
      }
      case 'HGET': {
        const e = this.entry(a[0]);
        return e && a[1] in e.v ? String(e.v[a[1]]) : null;
      }
      case 'HMGET': {
        const [key, ...fields] = a;
        const e = this.entry(key);
        return fields.map((f) => (e && f in e.v ? String(e.v[f]) : null));
      }
      case 'HSET': {
        const [key, ...pairs] = a;
        const e = this.entry(key);
        const h = e ? e.v : {};
        let added = 0;
        for (let i = 0; i + 1 < pairs.length; i += 2) { if (!(pairs[i] in h)) added++; h[pairs[i]] = String(pairs[i + 1]); }
        this.map.set(key, { v: h, exp: e ? e.exp : 0 });
        return added;
      }
      case 'HDEL': {
        const [key, ...fields] = a;
        const e = this.entry(key);
        if (!e) return 0;
        let n = 0;
        for (const f of fields) if (f in e.v) { delete e.v[f]; n++; }
        return n;
      }
      case 'SCAN': {
        // One pass over everything; good enough for tests.
        const at = a.findIndex((x) => String(x).toUpperCase() === 'MATCH');
        const pattern = at >= 0 ? String(a[at + 1]) : '*';
        const re = new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
        const keys = [...this.map.keys()].filter((k) => this.entry(k) && re.test(k));
        return ['0', keys];
      }
      case 'LPUSH': {
        const [key, ...vals] = a;
        const e = this.entry(key);
        const list = e ? e.v : [];
        for (const v of vals) list.unshift(String(v));
        this.map.set(key, { v: list, exp: e ? e.exp : 0 });
        return list.length;
      }
      case 'LTRIM': {
        const [key, start, stop] = a;
        const e = this.entry(key);
        if (!e) return 'OK';
        const end = Number(stop) < 0 ? e.v.length + Number(stop) : Number(stop);
        e.v = e.v.slice(Number(start), end + 1);
        return 'OK';
      }
      case 'LRANGE': {
        const [key, start, stop] = a;
        const e = this.entry(key);
        if (!e) return [];
        const end = Number(stop) < 0 ? e.v.length + Number(stop) : Number(stop);
        return e.v.slice(Number(start), end + 1);
      }
      case 'DEL': {
        let n = 0;
        for (const k of a) if (this.map.delete(k)) n++;
        return n;
      }
      default:
        throw new Error(`MemoryStore does not support ${name}`);
    }
  }

  async cmd(...args) {
    return this.exec(args);
  }

  async pipeline(commands) {
    return commands.map((c) => this.exec(c));
  }
}

let memoryStore;

export function getStore() {
  const cfg = getConfig();
  if (cfg.redisUrl && cfg.redisToken) return new UpstashStore(cfg.redisUrl, cfg.redisToken);
  if (cfg.allowMemoryStore) {
    memoryStore ??= new MemoryStore();
    return memoryStore;
  }
  throw new AppError(
    'storage_missing',
    500,
    'No database is connected. Add Upstash Redis to this Vercel project from the Storage tab, then redeploy.',
  );
}
