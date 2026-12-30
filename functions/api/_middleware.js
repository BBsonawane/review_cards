export async function onRequest({ request, env, next }) {
  if (!env.ADMIN_PASSWORD) return new Response('Set ADMIN_PASSWORD in Cloudflare, then redeploy.', { status: 500 });
  if (request.headers.get('Authorization') !== 'Basic ' + btoa('admin:' + env.ADMIN_PASSWORD))
    return new Response('Login required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Admin", charset="UTF-8"' } });
  if (request.method !== 'GET' && request.method !== 'HEAD' && !request.headers.get('Content-Type')?.includes('application/json'))
    return Response.json({ error: 'Send JSON.' }, { status: 415 });
  return next();
}
