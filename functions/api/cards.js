const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => CHARS[n % CHARS.length]).join('');
const fail = error => Response.json({ error }, { status: 400 });
const text = (v, max) => String(v || '').trim().slice(0, max);
const money = v => Math.min(Math.max(Math.round(Number(v)) || 0, 0), 1000000);
const marks = (n, m = '?') => Array(n).fill(m).join(',');

export async function onRequest({ request, env }) {
  const db = env.DB, method = request.method;
  if (method === 'GET') {
    const { results } = await db.prepare('SELECT * FROM cards ORDER BY created_at DESC, code').all();
    const { results: days } = await db.prepare("SELECT day, n FROM daily WHERE day > date('now','+330 minutes','-14 days')").all();
    return Response.json({ cards: results, days });
  }
  const b = await request.json().catch(() => ({}));
  if (method === 'POST') {
    const n = Math.min(Math.max(parseInt(b.count) || 1, 1), 100);
    await db.prepare(`INSERT OR IGNORE INTO cards (code) VALUES ${marks(n, '(?)')}`).bind(...Array.from({ length: n }, newCode)).run();
    return Response.json({ ok: true });
  }
  if (method === 'PUT') {
    const url = text(b.review_url, 500);
    if (url) {
      let u;
      try { u = new URL(url); } catch { return fail('That is not a full link. Start it with https://'); }
      if (u.protocol !== 'https:' || !/(^|\.)(google\.com|google\.co\.in|g\.page|goo\.gl)$/.test(u.hostname))
        return fail('Use a Google link (g.page or google.com) starting with https://');
    }
    const { meta } = await db.prepare('UPDATE cards SET shop=?, review_url=?, phone=?, note=?, printed=?, price=?, cost=?, amount=?, city=? WHERE code=?')
      .bind(text(b.shop, 80), url, text(b.phone, 20), text(b.note, 300), b.printed ? 1 : 0, money(b.price), money(b.cost), money(b.amount), text(b.city, 40), b.code).run();
    return meta.changes ? Response.json({ ok: true }) : fail('Card not found. Reload the page.');
  }
  const codes = Array.isArray(b.codes) ? b.codes.slice(0, 100) : [];
  if (!codes.length) return fail('Select at least one card.');
  const where = `WHERE code IN (${marks(codes.length)})`;
  const sql = method === 'DELETE' ? `DELETE FROM cards ${where}`
    : method === 'PATCH' && b.action === 'printed' ? `UPDATE cards SET printed=1 ${where}`
    : method === 'PATCH' && b.action === 'reset' ? `UPDATE cards SET shop='', review_url='', phone='', note='', paid=0, price=0, amount=0, city='' ${where}`
    : null;
  if (!sql) return fail('Unknown action.');
  await db.prepare(sql).bind(...codes).run();
  if (method === 'DELETE' || b.action === 'reset') await db.prepare(`DELETE FROM pages ${where}`).bind(...codes).run();
  if (method === 'DELETE' || b.action === 'reset') await db.prepare(`DELETE FROM menus ${where}`).bind(...codes).run().catch(console.error);
  return Response.json({ ok: true });
}
