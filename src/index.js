import { onRequest as auth } from '../functions/api/_middleware.js';
import { onRequest as scan } from '../functions/r/[code].js';
import { onRequestGet, onRequestPost } from '../functions/api/cards.js';
import { onRequestPut } from '../functions/api/cards/[code].js';

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const method = request.method;
    const match = path.match(/^\/(r|api\/cards)\/([^/]+)$/);
    const params = { code: match?.[2] };

    if (match?.[1] === 'r') return scan({ request, env, params });

    if (path === '/admin' || path.startsWith('/admin/') || path.startsWith('/api/')) {
      return auth({ request, env, next: () => {
        if (path === '/api/cards' && method === 'GET') return onRequestGet({ env });
        if (path === '/api/cards' && method === 'POST') return onRequestPost({ env });
        if (match && method === 'PUT') return onRequestPut({ request, env, params });
        return env.ASSETS.fetch(request);
      }});
    }
    return env.ASSETS.fetch(request);
  }
};
