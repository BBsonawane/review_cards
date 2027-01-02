const code=new URLSearchParams(location.search).get('code'),f=$('#f');
let data,timer,custom=false;
const THEMES={Tritavix:['#fbfcf9','#ffffff','#15291c','#2f6b1f'],Classic:['#f4f4f5','#ffffff','#1f2430','#c0262c'],Night:['#111418','#1c2128','#f2f4f5','#b9ee7a'],Coffee:['#f6efe6','#fffaf3','#3b2a20','#9a5b2d'],Rose:['#fff4f6','#ffffff','#4a1f33','#c2416b'],Power:['#0f1216','#191e26','#ffffff','#ff8a2a']};
const KEYS=['bg2','cardc','text','accent'],bgDrop=()=>{};
const say=(t,bad)=>{$('#msg').textContent=t;$('#msg').classList.toggle('bad',!!bad)};
async function api(body){
  const r=await fetch('/api/menu'+(body?'':'?code='+code),body&&{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,...body})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Request failed. Reload and try again.');return d;
}
const current=()=>Object.assign(data,{title:f.title.value,veg:f.veg.checked});
function preview(){clearTimeout(timer);timer=setTimeout(async()=>{try{$('#view').srcdoc=(await api({preview:true,data:current()})).html}catch(e){say(e.message,true)}},500)}
const changed=()=>{say('Not saved yet');preview()};
const show=el=>el.scrollIntoView({behavior:'smooth',block:'center'});
const bind=(root,o)=>root.querySelectorAll('[data-f]').forEach(i=>{const k=i.dataset.f,box=i.type==='checkbox';box?i.checked=o[k]:i.value=o[k]||'';i.addEventListener('input',()=>{o[k]=box?i.checked:i.value;changed()})});
function sortable(el,list,x){
  el.link=x;const g=el.querySelector('.grip');
  g.onpointerdown=e=>{e.preventDefault();const box=el.parentNode;el.classList.add('drag');
    const move=m=>{if(m.clientY<70)scrollBy(0,-14);if(m.clientY>innerHeight-90)scrollBy(0,14);
      const p=el.previousElementSibling,n=el.nextElementSibling,mid=z=>{const r=z.getBoundingClientRect();return r.top+r.height/2};
      if(p&&m.clientY<mid(p))box.insertBefore(p,el.nextSibling);else if(n&&m.clientY>mid(n))box.insertBefore(n,el)};
    const end=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);el.classList.remove('drag');list.splice(0,list.length,...[...box.children].map(k=>k.link));changed()};
    addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)};
}
const grip='<button type="button" class="grip" aria-label="Drag to reorder">⠿</button>';
function remover(btn,el,list,x,ask){btn.onclick=()=>{if(ask&&!btn.dataset.armed){const t=btn.textContent;btn.dataset.armed=1;btn.textContent='Tap again to delete';setTimeout(()=>{delete btn.dataset.armed;btn.textContent=t},3000);return}list.splice(list.indexOf(x),1);el.remove();changed()}}
function item(c,x){
  const el=make(`<div class="item">${grip}<input data-f="name" placeholder="Item name" aria-label="Item name"><input data-f="price" placeholder="Price" aria-label="Price"><button type="button" class="small">Details</button><div class="extra" hidden><textarea data-f="desc" rows="3" placeholder="Description (shown when tapped)" aria-label="Description"></textarea><input data-f="tag" placeholder="Label, e.g. 45 min or Bestseller" aria-label="Label"><select data-f="diet" aria-label="Food type"><option value="">No food mark</option><option value="veg">Veg</option><option value="nonveg">Non-veg</option></select><label style="display:flex;gap:10px"><input type="checkbox" data-f="out" style="width:20px">Mark as unavailable</label><button type="button" class="small red">Delete item</button></div></div>`);
  const more=el.querySelector('.small'),extra=el.querySelector('.extra');bind(el,x);
  more.onclick=()=>{extra.hidden=!extra.hidden;more.textContent=extra.hidden?'Details':'Close';if(!extra.hidden)show(el)};
  remover(el.querySelector('.red'),el,c.items,x);sortable(el,c.items,x);return el;
}
function category(c){
  const el=make(`<section class="panel cat"><div class="cathead">${grip}<input data-f="name" placeholder="Category name" aria-label="Category name"></div><div class="items"></div><button type="button" class="btn">+ Add item</button><button type="button" class="small">More options</button><div class="pane" hidden><input data-f="group" placeholder="Big heading above this category (optional)" aria-label="Big heading"><textarea rows="4" aria-label="Paste many items" placeholder="Paste many, one per line:&#10;Haircut | 200 | Wash included"></textarea><button type="button" class="btn ghost">Add pasted items</button><button type="button" class="small red">Delete category</button></div></section>`);
  const[,items,add,more,opts]=el.children,[,text,go,del]=opts.children;
  bind(el.querySelector('.cathead'),c);bind({querySelectorAll:()=>[opts.firstChild]},c);
  const append=x=>{const n=item(c,x);items.append(n);return n};c.items.forEach(append);
  add.onclick=()=>{const x={name:''};c.items.push(x);const n=append(x);show(n);n.querySelector('input').focus({preventScroll:true});changed()};
  items.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();add.click()}};
  more.onclick=()=>{opts.hidden=!opts.hidden;if(!opts.hidden)show(opts)};
  go.onclick=()=>{let last;for(const line of text.value.split('\n')){const[name,price,desc,diet]=line.split('|').map(s=>s.trim());if(!name)continue;const x={name,price,desc,diet:(diet||'').toLowerCase().replace(/[- ]/g,'')};c.items.push(x);last=append(x)}if(!last)return say('Paste at least one line first.',true);text.value='';show(last);changed()};
  remover(del,el,data.cats,c,true);sortable(el,data.cats,c);return el;
}
function colors(){
  $('#colors').innerHTML=['Background','Cards','Text','Highlight'].map((n,i)=>`<div class="color" data-k="${KEYS[i]}">${n}</div>`).join('');
  document.querySelectorAll('.color').forEach(picker);$('#colors').hidden=!custom;
}
function themes(){
  const match=Object.keys(THEMES).find(n=>THEMES[n].every((c,i)=>c===data[KEYS[i]]));
  $('#themes').replaceChildren(...[...Object.entries(THEMES),['Custom',null]].map(([n,c])=>{
    const b=make(`<button type="button" class="theme"><i></i>${n}</button>`);
    b.firstChild.style.background=c?`linear-gradient(135deg,${c[0]} 45%,${c[1]} 45% 70%,${c[3]} 70%)`:'conic-gradient(red,#ff0,#0f0,#0ff,#00f,#f0f,red)';
    b.setAttribute('aria-pressed',c?!custom&&n===match:custom||!match);
    b.onclick=()=>{custom=!c;if(c)KEYS.forEach((k,i)=>data[k]=c[i]);themes();colors();changed();if(custom)show($('#colors'))};return b}));
}
const tab=t=>{$('main').dataset.tab=t;$('#items').hidden=t!=='items';$('#look').hidden=t!=='look';document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));scrollTo({top:0,behavior:'smooth'})};
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>tab(b.dataset.t));
$('#titles').replaceChildren(...['Menu','Services','Membership plans','Price list','Products'].map(t=>{const b=make(`<button type="button">${t}</button>`);b.onclick=()=>{f.title.value=t;changed()};return b}));
$('#add').onclick=()=>{const c={name:'',items:[]};data.cats.push(c);const n=category(c);$('#cats').append(n);show(n);n.querySelector('input').focus({preventScroll:true});changed()};
f.title.oninput=f.veg.onchange=changed;
f.onsubmit=async e=>{e.preventDefault();say('Saving…');try{await api({data:current()});say('Saved ✓')}catch(x){say(x.message,true)}};
api().then(r=>{data={title:'Menu',veg:false,cats:[],...Object.fromEntries(KEYS.map((k,i)=>[k,THEMES.Tritavix[i]])),...r.data};
  $('#name').textContent=r.shop||code;f.title.value=data.title;f.veg.checked=data.veg;
  custom=!Object.values(THEMES).some(c=>c.every((v,i)=>v===data[KEYS[i]]));
  $('#cats').replaceChildren(...data.cats.map(category));themes();colors();tab('items');preview()}).catch(e=>say(e.message,true));
