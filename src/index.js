import { onRequest as auth } from '../functions/api/_middleware.js';
import { onRequest as scan } from '../functions/r/[code].js';
import { onRequest as cards } from '../functions/api/cards.js';

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const card = path.match(/^\/r\/([^/]+)$/);
    if (card) return scan({ request, env, params: { code: card[1] } });
    if (path === '/admin' || path.startsWith('/admin/') || path.startsWith('/api/'))
      return auth({ request, env, next: () => path === '/api/cards' ? cards({ request, env }) : env.ASSETS.fetch(request) });
    return env.ASSETS.fetch(request);
  }
};
