const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I/L mix-ups
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => CHARS[n % CHARS.length]).join('');

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare('SELECT * FROM cards ORDER BY created_at DESC, code').all();
  return Response.json({ cards: results });
}
export async function onRequestPost({ env }) {
  const insert = env.DB.prepare('INSERT OR IGNORE INTO cards (code) VALUES (?)');
  await env.DB.batch(Array.from({ length: 10 }, () => insert.bind(newCode())));
  return Response.json({ ok: true });
}
