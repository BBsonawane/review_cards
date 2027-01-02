import { onRequest as auth } from '../functions/api/_middleware.js';
import { onRequest as scan } from '../functions/r/[code].js';
import { onRequest as pages } from '../functions/api/page.js';
import { onRequest as menu } from '../functions/api/menu.js';
import { renderMenu } from '../functions/menu.js';
import { onRequest as cards } from '../functions/api/cards.js';

export default {
  async fetch(request, env) {
    const { pathname: path, origin } = new URL(request.url);
    const m = path.match(/^\/r\/([^/]+)\/menu$/);
    if (m) {
      const row = await env.DB.prepare("SELECT c.shop, m.data FROM menus m JOIN cards c ON c.code = m.code WHERE m.code = ? AND c.review_url <> ''").bind(m[1].toUpperCase()).first();
      if (!row) return Response.redirect(origin + '/inactive', 302);
      return new Response(renderMenu(row.shop, JSON.parse(row.data)), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    const card = path.match(/^\/r\/([^/]+)$/);
    if (card) return scan({ request, env, params: { code: card[1] } });
    if (path === '/admin' || path.startsWith('/admin/') || path.startsWith('/api/'))
      return auth({ request, env, next: () => path === '/api/cards' ? cards({ request, env }) : path === '/api/menu' ? menu({ request, env }) : path === '/api/page' ? pages({ request, env }) : env.ASSETS.fetch(request) });
    if (path === '/sitemap.xml') {
      const urls = ['/', '/about', '/contact', '/privacy', '/terms', '/refunds'].map(p => `<url><loc>${origin}${p}</loc></url>`).join('');
      return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
    }
    const res = await env.ASSETS.fetch(request);
    if (res.status !== 404) return res;
    const page = await env.ASSETS.fetch(new URL('/404', origin));
    return new Response(page.body, { status: 404, headers: page.headers });
  }
};
