export async function onRequest({ params, env, request }) {
  const card = await env.DB.prepare(
    "UPDATE cards SET scans = scans + 1 WHERE code = ? AND review_url <> '' RETURNING review_url"
  ).bind(params.code.toUpperCase()).first();
  return Response.redirect(card ? card.review_url : new URL('/inactive', request.url).href, 302);
}
