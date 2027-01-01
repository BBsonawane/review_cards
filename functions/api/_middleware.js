const AGE = 90 * 86400;
async function sign(text, key) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(text))))).replace(/=/g, '');
}
const cookie = (v, age) => `session=${v}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
const fresh = async env => { const exp = String(Date.now() + AGE * 1000); return cookie(`${exp}.${await sign(exp, env.ADMIN_PASSWORD)}`, AGE); };
const go = (to, set) => new Response(null, { status: 303, headers: { Location: to, 'Set-Cookie': set } });
const login = error => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Log in – Tritavix</title><link rel="stylesheet" href="/styles.css"></head><body><main class="wrap" style="max-width:380px;padding-block:72px"><h2>Tritavix admin</h2><form method="post" action="/admin/login" style="display:grid;gap:14px"><label>Username<input name="user" autocomplete="username" required></label><label>Password<input name="pass" type="password" autocomplete="current-password" required></label><p class="msg bad" style="color:#a3261b">${error}</p><button class="btn">Log in</button></form></main></body></html>`, { status: 401, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

export async function onRequest({ request, env, next }) {
  if (!env.ADMIN_PASSWORD) return new Response('Set ADMIN_PASSWORD in Cloudflare, then redeploy.', { status: 500 });
  const path = new URL(request.url).pathname;
  if (path === '/admin/logout') return go('/admin', cookie('', 0));
  if (path === '/admin/login' && request.method === 'POST') {
    const f = await request.formData();
    if (f.get('user') === 'admin' && f.get('pass') === env.ADMIN_PASSWORD) return go('/admin', await fresh(env));
    await new Promise(r => setTimeout(r, 1000));
    return login('Wrong username or password. Try again.');
  }
  const [exp, mac] = (request.headers.get('Cookie')?.match(/(?:^|; )session=([^;]+)/)?.[1] || '').split('.');
  const ok = +exp > Date.now() && mac === await sign(exp, env.ADMIN_PASSWORD);
  if (!ok) return path.startsWith('/api/') ? Response.json({ error: 'You are logged out. Reload the page to log in.' }, { status: 401 }) : login('');
  if (!['GET', 'HEAD'].includes(request.method) && !request.headers.get('Content-Type')?.includes('application/json'))
    return Response.json({ error: 'Send JSON.' }, { status: 415 });
  const res = await next(), out = new Response(res.body, res);
  out.headers.append('Set-Cookie', await fresh(env));
  return out;
}
