const fail = error => Response.json({ error }, { status: 400 });

export async function onRequestPut({ params, env, request }) {
  const body = await request.json().catch(() => ({}));
  const shop = String(body.shop || '').trim().slice(0, 80);
  const url = String(body.review_url || '').trim();
  if (url) { // empty link deactivates the card
    let u;
    try { u = new URL(url); } catch { return fail('That is not a full link. Paste it starting with https://'); }
    if (u.protocol !== 'https:' || !/(^|\.)(google\.com|google\.co\.in|g\.page|goo\.gl)$/.test(u.hostname))
      return fail('Use a Google link (g.page or google.com) starting with https://');
  }
  const { meta } = await env.DB.prepare('UPDATE cards SET shop = ?, review_url = ? WHERE code = ?')
    .bind(shop, url, params.code).run();
  return meta.changes ? Response.json({ ok: true }) : fail('Card not found. Reload the page.');
}
