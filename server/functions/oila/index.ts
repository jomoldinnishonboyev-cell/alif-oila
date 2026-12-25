// Oila API: Telegram imzosini tekshiradi (bot tokeni kerak emas), keyin bazadagi api() funksiyasini chaqiradi.
// Hujjat: https://core.telegram.org/bots/webapps#validating-data-for-third-party-use
const BOT_ID = '9126912439';
const TG_KEY = 'e7bf03a2fa4602af4580703d88dda5bb59f32ed8b02a56c187fe7d34caed242d';
const H = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type',
  'Content-Type': 'application/json',
};
const out = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: H });
const hex = (s: string) => Uint8Array.from(s.match(/../g)!, (x) => parseInt(x, 16));
const b64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function who(init: string) {
  const q = new URLSearchParams(init),
    sig = q.get('signature');
  if (!sig) return null;
  const text =
    `${BOT_ID}:WebAppData\n` +
    [...q]
      .filter(([k]) => k !== 'hash' && k !== 'signature')
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');
  const key = await crypto.subtle.importKey('raw', hex(TG_KEY), { name: 'Ed25519' }, false, ['verify']);
  if (!(await crypto.subtle.verify('Ed25519', key, b64(sig), new TextEncoder().encode(text)))) return null;
  if (Date.now() / 1000 - Number(q.get('auth_date')) > 2 * 86400) return null;
  return JSON.parse(q.get('user') || 'null');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: H });
  if (req.method !== 'POST') return out({ error: 'method' }, 405);
  try {
    const raw = await req.text();
    if (raw.length > 60000) return out({ error: 'big' }, 413);
    const b = JSON.parse(raw),
      user = await who(String(b.i || '')).catch((e) => {
        console.error(e);
        return null;
      });
    if (!user?.id) return out({ error: 'auth' }, 401);
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/api`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      // uid faqat imzolangan ma'lumotdan olinadi, ilova yuborganidan emas.
      body: JSON.stringify({
        p: {
          uid: user.id,
          name: String(b.name || user.first_name || ''),
          a: b.a,
          t: b.t,
          days: b.days,
          code: b.code,
          group: b.group,
          who: b.who,
          inv: b.inv,
          mid: b.mid,
          full: b.full,
          k: b.k,
          done: b.done,
          last: b.last,
          err: b.err,
        },
      }),
    });
    if (!r.ok) {
      console.error(r.status, await r.text());
      return out({ error: 'db' }, 500);
    }
    return out(await r.json());
  } catch (e) {
    console.error(e);
    return out({ error: 'bad' }, 400);
  }
});
