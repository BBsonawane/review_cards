const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = p => /^\d[\d,.]*$/.test(p) ? `₹${p}` : p;

export function renderMenu(shop, d) {
  let group = '';
  const item = x => {
    const has = !!x.desc;
    return `<details class="${x.out ? 'out' : ''}${has ? '' : ' plain'}" data-d="${x.diet}"><summary><u>${esc([...x.name][0].toUpperCase())}</u><div class="info"><b>${d.veg && x.diet ? `<i class="${x.diet}" title="${x.diet}"></i>` : ''}${esc(x.name)}</b>${x.tag || x.out ? `<em>${x.out ? 'Unavailable' : esc(x.tag)}</em>` : ''}${has ? '<small>Tap for details</small>' : ''}</div><span>${esc(money(x.price))}</span></summary>${has ? `<p>${esc(x.desc)}</p>` : ''}</details>`;
  };
  const cats = (d.cats || []).map((c, n) => {
    const head = c.group && c.group !== group ? `<h2>${esc(group = c.group)}</h2>` : '';
    return `${head}<section id="c${n}"><h3>${esc(c.name)}</h3>${c.items.map(item).join('')}</section>`;
  }).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(d.title)} – ${esc(shop)}</title><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600&family=Instrument+Sans:wght@400;600&display=swap" rel="stylesheet"><style>
:root{--bg:${d.bg};--card:${d.card};--text:${d.text};--a:${d.accent};--line:color-mix(in srgb,var(--a) 16%,transparent);--soft:color-mix(in srgb,var(--a) 12%,var(--card))}
*{box-sizing:border-box;margin:0}html{scroll-behavior:smooth}body{background:var(--bg);color:var(--text);font:400 1rem/1.5 'Instrument Sans',system-ui,sans-serif;padding-bottom:120px;overflow-wrap:anywhere}
h1,h2,h3{font-family:'Bricolage Grotesque',system-ui,sans-serif;line-height:1.15}
header{position:relative;overflow:hidden;background:linear-gradient(135deg,var(--a),color-mix(in srgb,var(--a) 70%,#000));color:var(--card);padding:20px 20px 56px;border-radius:0 0 28px 28px;text-align:center}header::after{content:'';position:absolute;width:180px;height:180px;border-radius:50%;background:#ffffff1f;right:-50px;top:-70px}
header button{position:absolute;left:16px;top:16px;width:40px;height:40px;border-radius:50%;border:0;background:#ffffff2e;color:inherit;font-size:1.5rem;z-index:1}h1{font-size:1.9rem;padding:28px 0 6px}header p{letter-spacing:.14em;text-transform:uppercase;font-size:.8rem;opacity:.85}
main{max-width:640px;margin:auto;padding:0 16px}input[type=search]{position:relative;width:100%;margin-top:-26px;padding:15px 20px;border:1px solid var(--line);border-radius:99px;font:inherit;background:var(--card);color:inherit;box-shadow:0 10px 26px #0002}
.diet{display:flex;gap:10px;justify-content:center;margin-top:16px}.diet label{display:flex;gap:8px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:99px;padding:8px 16px}.diet input{accent-color:var(--a)}
h2{margin-top:32px;font-size:1.6rem;text-align:center}h3{display:flex;align-items:center;gap:12px;margin:28px 0 14px;font-size:1.15rem}h3::after{content:'';flex:1;height:2px;background:linear-gradient(90deg,var(--line),transparent)}section{scroll-margin-top:12px}
details{background:var(--card);border:1px solid var(--line);border-radius:20px;margin-bottom:14px;box-shadow:0 6px 18px #0000000d;animation:in .4s ease both;transition:box-shadow .25s,border-color .25s}details[open]{border-color:var(--a);box-shadow:0 14px 32px #0000001f}
summary{list-style:none;cursor:pointer;display:flex;gap:14px;align-items:center;padding:14px}summary::-webkit-details-marker{display:none}.plain summary{cursor:default}
u{flex:none;width:52px;height:52px;border-radius:16px;background:var(--soft);color:var(--a);display:grid;place-items:center;text-decoration:none;font:600 1.4rem 'Bricolage Grotesque',sans-serif}
.info{flex:1;min-width:0;display:grid;gap:2px}b{display:flex;gap:8px;align-items:center;font-weight:600;font-size:1.05rem}small{font-size:.78rem;opacity:.55}[open] small{display:none}em{font-style:normal;justify-self:start;font-size:.75rem;font-weight:600;color:var(--a);background:var(--soft);border-radius:99px;padding:2px 10px}
summary>span:not(:empty){font-weight:600;white-space:nowrap;background:var(--a);color:var(--card);border-radius:99px;padding:6px 14px}
p{white-space:pre-line}details p{margin:0 14px;padding:12px 0 16px;border-top:1px dashed var(--line);animation:in .3s ease}@keyframes in{from{opacity:0;transform:translateY(8px)}}
i{width:15px;height:15px;flex:none;border:2px solid;border-radius:4px;display:grid;place-items:center;color:#2e7d32}i::after{content:'';width:5px;height:5px;border-radius:50%;background:currentColor}i.nonveg{color:#b3261e}.out{opacity:.5}
nav{position:fixed;right:16px;bottom:calc(72px + env(safe-area-inset-bottom,0px));text-align:right}nav div{background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 14px 36px #0004;padding:8px;margin-bottom:10px;max-height:50vh;overflow:auto;text-align:left;animation:in .2s ease}nav a{display:block;padding:10px 16px;color:inherit;text-decoration:none}nav>button{background:var(--a);color:var(--card);border:0;border-radius:99px;padding:14px 24px;font:600 1rem 'Instrument Sans',sans-serif;box-shadow:0 8px 22px #0004}
[hidden]{display:none!important}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head><body><header><button onclick="history.back()" aria-label="Back">‹</button><h1>${esc(shop)}</h1><p>${esc(d.title)}</p></header><main><input type="search" id="q" placeholder="Search" aria-label="Search">
${d.veg ? '<div class="diet"><label><input type="checkbox" value="veg"> Veg</label><label><input type="checkbox" value="nonveg"> Non-veg</label></div>' : ''}${cats || '<p>Nothing listed yet.</p>'}</main>
<nav><div hidden>${(d.cats || []).map((c, n) => `<a href="#c${n}">${esc(c.name)}</a>`).join('')}</div><button>Sections</button></nav>
<script>const $=s=>[...document.querySelectorAll(s)],box=document.querySelector('nav div');document.querySelector('nav button').onclick=()=>box.hidden=!box.hidden;box.onclick=()=>box.hidden=true;
$('.plain summary').forEach(x=>x.onclick=e=>e.preventDefault());
$('details').forEach(x=>x.ontoggle=()=>x.open&&x.scrollIntoView({behavior:'smooth',block:'nearest'}));
const filter=()=>{const q=document.getElementById('q').value.toLowerCase(),on=$('.diet :checked').map(x=>x.value);$('details').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(q)||(on.length&&!on.includes(x.dataset.d)));$('section').forEach(s=>s.hidden=!s.querySelector('details:not([hidden])'))};
document.getElementById('q').oninput=filter;$('.diet input').forEach(x=>x.onchange=filter)</script></body></html>`;
}
