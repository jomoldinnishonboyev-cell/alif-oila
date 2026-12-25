// Sinov serveri: haqiqiy Edge funksiya va haqiqiy SQL, lekin kompyuterdagi Postgres va soxta Telegram kaliti bilan.
// Kerak: ishlab turgan Postgres (PGHOST, PGUSER) va playwright. Ishga tushirish: README.md
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import cr from 'crypto';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DB = process.env.DB || 'alif_sinov',
  psql = (db, ...a) =>
    execFileSync('psql', ['-d', db, '-v', 'ON_ERROR_STOP=1', '-qAt', ...a], {
      encoding: 'utf8',
      maxBuffer: 1e8,
    }).trim();
export const sql = (q) => psql(DB, '-c', q);
export function freshDb() {
  psql('postgres', '-c', `drop database if exists ${DB}`);
  psql('postgres', '-c', `create database ${DB}`);
  sql(
    "do $$ declare r text; begin foreach r in array array['anon','authenticated','service_role'] loop if not exists(select 1 from pg_roles where rolname=r) then execute 'create role '||r; end if; end loop; end $$",
  );
}
export const migrate = (f) => psql(DB, '-1', '-f', path.join(ROOT, 'server/migrations', f));

const kp = cr.generateKeyPairSync('ed25519'),
  pub = Buffer.from(kp.publicKey.export({ format: 'jwk' }).x, 'base64url').toString('hex');
export function sign(id, name, o = {}) {
  const f = {
      auth_date: String(o.at || (Date.now() / 1000) | 0),
      query_id: 'AA',
      user: JSON.stringify({ id, first_name: name }),
    },
    t =
      '777:WebAppData\n' +
      Object.keys(f)
        .sort()
        .map((k) => k + '=' + f[k])
        .join('\n');
  return new URLSearchParams({
    ...f,
    signature: cr.sign(null, Buffer.from(o.bad ? t + 'x' : t), kp.privateKey).toString('base64url'),
    hash: 'x',
  }).toString();
}
let handler;
// Almashtirilmay qolsa, sinov jonli serverga chiqib ketardi: shuning uchun darrov to'xtaydi.
const swap = (text, from, to) => {
  if (!from.test(text)) throw Error(`topilmadi: ${from}`);
  return text.replace(from, to);
};
export async function loadFunction() {
  const src = swap(
    swap(
      fs.readFileSync(path.join(ROOT, 'server/functions/oila/index.ts'), 'utf8'),
      /TG_KEY = '[^']+'/,
      `TG_KEY = '${pub}'`,
    ),
    /BOT_ID = '\d+'/,
    "BOT_ID = '777'",
  );
  globalThis.Deno = { serve: (f) => (handler = f), env: { get: (k) => (k === 'SUPABASE_URL' ? 'http://db' : 'k') } };
  const real = globalThis.fetch;
  globalThis.fetch = async (u, o) => {
    if (!String(u).startsWith('http://db')) return real(u, o);
    try {
      return new Response(sql(`select api('${JSON.stringify(JSON.parse(o.body).p).replace(/'/g, "''")}'::jsonb)`));
    } catch (e) {
      return new Response(e.message, { status: 500 });
    }
  };
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'alif-')), 'fn.mts');
  fs.writeFileSync(f, src);
  await import(f);
}
export const call = async (b) => {
  const r = await handler(new Request('http://x', { method: 'POST', body: JSON.stringify(b) }));
  return { status: r.status, ...(await r.json()) };
};

// Sayt va API bitta manzilda. down=true bo'lsa, API javob bermaydi.
export const state = { down: false, delay: 0 };
export function serve() {
  const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', mp3: 'audio/mpeg' };
  return new Promise((ok) => {
    const s = http
      .createServer(async (q, r) => {
        const u = new URL(q.url, 'http://x').pathname;
        if (u === '/api') {
          if (state.down) {
            q.destroy();
            return;
          }
          if (state.delay) await new Promise((ok) => setTimeout(ok, state.delay));
          let b = '';
          for await (const c of q) b += c;
          const x = await handler(
            new Request('http://x', { method: q.method, body: q.method === 'POST' ? b : undefined }),
          );
          r.writeHead(x.status, Object.fromEntries(x.headers));
          return r.end(await x.text());
        }
        const f = path.join(ROOT, u === '/' ? 'index.html' : u);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) {
          r.writeHead(404);
          return r.end();
        }
        let d = fs.readFileSync(f);
        if (u === '/js/core.js') d = swap(String(d), /API = '[^']*'/, "API = '/api'");
        r.writeHead(200, { 'Content-Type': type[f.split('.').pop()] || 'text/plain' });
        r.end(d);
      })
      .listen(0, () => ok(s));
  });
}
