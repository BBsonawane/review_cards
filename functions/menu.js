const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export function renderMenu(shop, d) {
  let group = '';
  const cats = (d.cats || []).map((c, i) => {
    const head = c.group && c.group !== group ? `<h2>${esc(group = c.group)}</h2>` : '';
    return `${head}<section id="c${i}"><h3>${esc(c.name)}</h3>${c.items.map(x => `<details class="${x.out ? 'out' : ''}" data-d="${x.diet}"><summary><div class="top">${d.veg && x.diet ? `<i class="${x.diet}" title="${x.diet}"></i>` : ''}<b>${esc(x.name)}</b><span>${esc(x.price)}</span></div>${x.tag || x.out ? `<em>${x.out ? 'Unavailable' : esc(x.tag)}</em>` : ''}<p>${esc(x.desc)}</p></summary></details>`).join('')}</section>`;
  }).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(d.title)} – ${esc(shop)}</title><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600&family=Instrument+Sans:wght@400;600&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box;margin:0}html{scroll-behavior:smooth}body{background:${d.bg};color:${d.text};font:400 1rem/1.5 'Instrument Sans',system-ui,sans-serif;padding-bottom:110px;overflow-wrap:anywhere}
header{position:sticky;top:0;z-index:2;background:${d.card};padding:14px 16px;display:flex;gap:12px;align-items:center;box-shadow:0 2px 12px #0001}header button{border:0;background:none;color:inherit;font-size:1.5rem}h1,h2,h3{font-family:'Bricolage Grotesque',system-ui,sans-serif;line-height:1.2}h1{font-size:1.15rem}
main{max-width:640px;margin:auto;padding:16px}input[type=search]{width:100%;padding:12px 14px;border:1px solid #8884;border-radius:12px;font:inherit;background:${d.card};color:inherit}
.diet{display:flex;gap:16px;justify-content:flex-end;margin-top:12px}.diet input{accent-color:${d.accent}}h2{margin-top:28px}h3{margin:20px 0 10px;font-size:1.1rem}section{scroll-margin-top:70px}
details{background:${d.card};border:1px solid #8883;border-radius:14px;margin-bottom:12px;transition:box-shadow .2s}details[open]{box-shadow:0 8px 24px #0002}summary{list-style:none;cursor:pointer;padding:14px}summary::-webkit-details-marker{display:none}
.top{display:flex;gap:8px;align-items:center}.top b{flex:1}.top span{font-weight:600;color:${d.accent}}i{width:16px;height:16px;flex:none;border:2px solid;border-radius:4px;display:grid;place-items:center;color:#2e7d32}i::after{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}i.nonveg{color:#b3261e}
em{font-size:.85rem;color:${d.accent}}p{opacity:.75;margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line}[open] p{display:block}.out{opacity:.5}
nav{position:fixed;right:16px;bottom:calc(72px + env(safe-area-inset-bottom,0px));text-align:right}nav div{background:${d.card};border-radius:14px;box-shadow:0 10px 30px #0004;padding:8px;margin-bottom:8px;max-height:50vh;overflow:auto;text-align:left}nav a{display:block;padding:8px 14px;color:inherit;text-decoration:none}nav>button{background:${d.accent};color:${d.card};border:0;border-radius:99px;padding:12px 24px;font:600 1rem inherit}[hidden]{display:none!important}
</style></head><body><header><button onclick="history.back()" aria-label="Back">‹</button><h1>${esc(shop)} · ${esc(d.title)}</h1></header><main><input type="search" id="q" placeholder="Search" aria-label="Search">
${d.veg ? '<div class="diet"><label><input type="checkbox" value="veg"> Veg</label><label><input type="checkbox" value="nonveg"> Non-veg</label></div>' : ''}${cats || '<p>Nothing listed yet.</p>'}</main>
<nav><div hidden>${(d.cats || []).map((c, i) => `<a href="#c${i}">${esc(c.name)}</a>`).join('')}</div><button>Sections</button></nav>
<script>const $=s=>[...document.querySelectorAll(s)],box=document.querySelector('nav div');document.querySelector('nav button').onclick=()=>box.hidden=!box.hidden;box.onclick=()=>box.hidden=true;
const filter=()=>{const q=document.getElementById('q').value.toLowerCase(),on=$('.diet :checked').map(x=>x.value);$('details').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(q)||(on.length&&!on.includes(x.dataset.d)));$('section').forEach(s=>s.hidden=!s.querySelector('details:not([hidden])'))};
document.getElementById('q').oninput=filter;$('.diet input').forEach(x=>x.onchange=filter)</script></body></html>`;
}
