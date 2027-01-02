const I = {google:'M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4l-5.5 2.9 1-6.2L3 9.7l6.2-.9z',whatsapp:'M3 21l1.7-4.8A9 9 0 1 1 8 19.4zM9 8c0 4 3 7 7 7l1-2-2.5-1-1 1c-1.5-.5-2.5-1.500-3-3l1-1L10.500 7z',instagram:'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17 7h.01',facebook:'M15 3h-2a4 4 0 0 0-4 4v3H6v4h3v7h4v-7h3l1-4h-4V7h3z',youtube:'M3 7q0-2 2-2h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2zM10 9l5 3-5 3z',website:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',phone:'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z',location:'M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12zM12 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4',menu:'M4 6h16M4 12h16M4 18h10',upi:'M7 5h11M7 9h11M8 5c8 0 8 9 0 9H7l8 6',link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'};
export const BG = { brand:['#15291c','#6fa84a'], blue:['#1b2f55','#4f86e8'], sunset:['#5b2349','#e8804f'], dark:['#111418','#3a4250'] };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export function render(card, d) {
  const [a, b] = d.bg === 'colors' ? [d.c1, d.c2] : BG[d.bg] || BG.brand;
  const back = d.bg === 'image' && d.image ? `linear-gradient(#0006,#0008),url(${d.image}) center/cover` : `linear-gradient(160deg,${a},${b})`;
  const btn = (type, label, url, main) => `<a class="g${main ? ' main' : ''}" href="${esc(url)}" rel="noopener"><svg viewBox="0 0 24 24"><path d="${I[type] || I.link}"/></svg><span>${esc(label)}</span></a>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(card.shop)}</title><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600&family=Instrument+Sans:wght@500;600&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box;margin:0}body{min-height:100vh;font:600 1rem 'Instrument Sans',system-ui,sans-serif;color:#fff;text-align:center;padding:48px 20px calc(96px + env(safe-area-inset-bottom,0px))}
.bg{position:fixed;inset:0;background:${back},#15291c;z-index:-1}.bg::before,.bg::after{content:'';position:absolute;width:260px;height:260px;border-radius:50%;background:#b9ee7a59;top:8%;left:-80px;filter:blur(8px)}.bg::after{top:58%;left:auto;right:-90px;background:#ffffff40}
main{max-width:420px;margin:auto;display:grid;gap:14px}.logo{width:96px;height:96px;margin:auto;border-radius:50%;object-fit:cover;display:grid;place-items:center;font-size:2.4rem}
h1{font-family:'Bricolage Grotesque',system-ui,sans-serif;font-size:1.9rem;overflow-wrap:anywhere}p{opacity:.9}
.g,.logo{background:#ffffff29;border:1px solid #ffffff73;box-shadow:inset 0 1px 0 #fff6,0 10px 30px #0003;-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4)}
.g{display:flex;align-items:center;gap:14px;min-height:62px;padding:12px 20px;border-radius:20px;color:#fff;text-decoration:none;text-align:left;transition:transform .2s}.g:active{transform:scale(.98)}.g span{flex:1;text-align:center;margin-right:38px;overflow-wrap:anywhere}
.g.main{background:#ffffffe8;color:#15291c;min-height:72px;font-size:1.1rem}svg{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
footer{margin-top:32px;font-weight:400;font-size:.9rem}footer a{color:#fff}</style></head><body><div class="bg"></div><main>
${d.logo ? `<img class="logo" src="${d.logo}" alt="">` : `<div class="logo">${esc((card.shop || 'S')[0].toUpperCase())}</div>`}
<h1>${esc(card.shop)}</h1>${card.city ? `<p>${esc(card.city)}</p>` : ''}
${card.review_url ? btn('google', 'Review us on Google', card.review_url) : ''}
${(d.links || []).map(l => btn(l.type, l.label, l.url)).join('')}
<footer>Powered by <a href="/">Tritavix</a></footer></main></body></html>`;
}
