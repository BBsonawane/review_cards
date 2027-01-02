import { render } from '../page.js';
const fail = error => Response.json({ error }, { status: 400 });
const img = (v, max) => typeof v === 'string' && v.length < max && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '';
const color = v => v === 'transparent' || /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v) ? v : '#15291c';

function toUrl(type, v) {
  v = String(v || '').trim();
  const digits = v.replace(/[\s-]/g, '');
  if ((type === 'whatsapp' || type === 'phone') && /^\+?\d{10,13}$/.test(digits)) {
    const n = digits.replace('+', ''), full = n.length === 10 ? '91' + n : n;
    return type === 'phone' ? `tel:+${full}` : `https://wa.me/${full}`;
  }
  if (type === 'instagram' && /^@?[\w.]+$/.test(v)) return `https://www.instagram.com/${v.replace('@', '')}`;
  if (type === 'upi' && /^[\w.-]+@\w+$/.test(v)) return `upi://pay?pa=${v}`;
  if (type === 'menu' && /^\/r\/[A-Z0-9]+\/menu$/.test(v)) return v;
  return /^(https:\/\/|tel:|upi:|mailto:)/i.test(v) ? v : '';
}

export async function onRequest({ request, env }) {
  const b = request.method === 'GET' ? {} : await request.json().catch(() => ({}));
  const code = b.code || new URL(request.url).searchParams.get('code');
  const card = await env.DB.prepare('SELECT code, shop, city, review_url FROM cards WHERE code = ?').bind(code).first();
  if (!card) return fail('Card not found.');
  if (request.method === 'GET') {
    const p = await env.DB.prepare('SELECT mode, data FROM pages WHERE code = ?').bind(code).first();
    return Response.json({ card, mode: p?.mode || 'direct', data: p ? JSON.parse(p.data) : {} });
  }
  const d = b.data || {}, links = [];
  for (const l of (d.links || []).slice(0, 12)) {
    const url = toUrl(l.type, l.value);
    if (!url || !String(l.label || '').trim()) return fail(`Check the "${l.label || l.type}" button. It needs a label and a valid link (https://…) or number.`);
    links.push({ type: l.type, label: String(l.label).slice(0, 40), value: String(l.value).slice(0, 300), url: url.slice(0, 320) });
  }
  const data = { bg: d.bg, c1: color(d.c1), c2: color(d.c2), logo: img(d.logo, 400000), image: img(d.image, 600000), links };
  if (b.preview) return Response.json({ html: render(card, data) });
  await env.DB.prepare('INSERT INTO pages (code, mode, data) VALUES (?, ?, ?) ON CONFLICT(code) DO UPDATE SET mode = excluded.mode, data = excluded.data')
    .bind(code, b.mode === 'menu' ? 'menu' : 'direct', JSON.stringify(data)).run();
  return Response.json({ ok: true });
}
