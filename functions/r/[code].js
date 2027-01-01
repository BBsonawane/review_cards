import { render } from '../page.js';

export async function onRequest({ params, env, request }) {
  const code = params.code.toUpperCase();
  const card = await env.DB.prepare("UPDATE cards SET scans = scans + 1 WHERE code = ? AND review_url <> '' RETURNING shop, city, review_url").bind(code).first();
  if (!card) return Response.redirect(new URL('/inactive', request.url).href, 302);
  try {
    await env.DB.prepare("INSERT INTO daily (day, n) VALUES (date('now','+330 minutes'), 1) ON CONFLICT(day) DO UPDATE SET n = n + 1").run();
    const p = await env.DB.prepare("SELECT data FROM pages WHERE code = ? AND mode = 'menu'").bind(code).first();
    if (p) return new Response(render(card, JSON.parse(p.data)), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  } catch (e) { console.error(e); }
  return Response.redirect(card.review_url, 302);
}
