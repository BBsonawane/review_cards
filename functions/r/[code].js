export async function onRequest({ params, env, request }) {
  const card = await env.DB.prepare("UPDATE cards SET scans = scans + 1 WHERE code = ? AND review_url <> '' RETURNING review_url")
    .bind(params.code.toUpperCase()).first();
  if (card) {
    try { // daily history for the graph; never block the redirect
      await env.DB.prepare("INSERT INTO daily (day, n) VALUES (date('now','+330 minutes'), 1) ON CONFLICT(day) DO UPDATE SET n = n + 1").run();
    } catch (e) { console.error(e); }
  }
  return Response.redirect(card ? card.review_url : new URL('/inactive', request.url).href, 302);
}
