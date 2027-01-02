import { renderMenu } from '../menu.js';
const t = (v, n) => String(v || '').trim().slice(0, n);
const col = (v, d) => /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v) ? v : d;
const clean = d => ({
  title: t(d.title, 30) || 'Menu', veg: !!d.veg, bg: col(d.bg2, '#fbfcf9'), card: col(d.cardc, '#ffffff'), text: col(d.text, '#15291c'), accent: col(d.accent, '#15291c'),
  cats: (d.cats || []).slice(0, 40).map(c => ({ group: t(c.group, 40), name: t(c.name, 40) || 'Items', items: (c.items || []).slice(0, 150).filter(x => t(x.name, 80)).map(x => ({ name: t(x.name, 80), price: t(x.price, 30), tag: t(x.tag, 30), desc: t(x.desc, 600), diet: ['veg', 'nonveg'].includes(x.diet) ? x.diet : '', out: !!x.out })) }))
});
export async function onRequest({ request, env }) {
  const b = request.method === 'GET' ? {} : await request.json().catch(() => ({}));
  const code = b.code || new URL(request.url).searchParams.get('code');
  const card = await env.DB.prepare('SELECT shop FROM cards WHERE code = ?').bind(code).first();
  if (!card) return Response.json({ error: 'Card not found.' }, { status: 400 });
  if (request.method === 'GET') {
    const m = await env.DB.prepare('SELECT data FROM menus WHERE code = ?').bind(code).first();
    return Response.json({ shop: card.shop, data: m ? JSON.parse(m.data) : null });
  }
  const d = clean(b.data || {});
  if (b.preview) return Response.json({ html: renderMenu(card.shop, d) });
  const json = JSON.stringify({ ...d, bg2: d.bg, cardc: d.card });
  if (json.length > 900000) return Response.json({ error: 'This menu is too large. Shorten some descriptions.' }, { status: 400 });
  await env.DB.prepare('INSERT INTO menus (code, data) VALUES (?, ?) ON CONFLICT(code) DO UPDATE SET data = excluded.data').bind(code, json).run();
  return Response.json({ ok: true });
}
