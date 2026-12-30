const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const say=(el,t,bad)=>{el.textContent=t;el.classList.toggle('bad',!!bad)};
let cards=[],tab='home';const nodes=new Map(),picked=new Set();
async function api(method='GET',body){
  const r=await fetch('/api/cards',{method,headers:body&&{'Content-Type':'application/json'},body:body&&JSON.stringify(body)}).catch(()=>{throw Error('No connection. Check your internet and try again.')});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(d.error||`Request failed (${r.status}). Check that migration2.sql has been run.`);
  return d;
}
const linkOf=c=>`${location.origin}/r/${c.code}`;
function svg(c){if(!window.qrcode)throw Error('QR library did not load. Reload the page.');const q=qrcode(0,'Q');q.addData(linkOf(c));q.make();return q.createSvgTag(10,40)}
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function inBatches(method,codes,extra){for(let i=0;i<codes.length;i+=100)await api(method,{codes:codes.slice(i,i+100),...extra})}
const info=c=>[c.shop||'No shop',c.review_url&&`Scans: ${c.scans}`,c.printed&&'Printed',c.review_url&&(c.paid?'Paid':'Unpaid'),c.price&&`₹${c.price}`].filter(Boolean).join(', ');
function fill(n,c){
  n.querySelector('.info').textContent=info(c);
  for(const el of n.querySelector('form').elements){if(!el.name)continue;if(el.type==='checkbox')el.checked=!!c[el.name];else el.value=el.type==='number'?(c[el.name]||localStorage.getItem(el.name)||''):c[el.name]??''}
}
function node(c){
  if(nodes.has(c.code))return nodes.get(c.code);
  const n=$('#row').content.firstElementChild.cloneNode(true),f=n.querySelector('form'),msg=n.querySelector('.msg'),pick=n.querySelector('.pick');
  n.querySelector('code').textContent=c.code;pick.setAttribute('aria-label','Select '+c.code);
  pick.onchange=()=>{pick.checked?picked.add(c.code):picked.delete(c.code);buttons()};
  fill(n,c);
  f.onsubmit=async e=>{e.preventDefault();say(msg,'Saving…');
    const data={code:c.code};for(const el of f.elements)if(el.name)data[el.name]=el.type==='checkbox'?+el.checked:el.value.trim();
    try{data.price=+data.price||0;data.cost=+data.cost||0;await api('PUT',data);for(const k of['price','cost'])if(data[k])localStorage.setItem(k,data[k]);Object.assign(c,data);fill(n,c);say(msg,'Saved');say($('#status'),`${c.code} saved in ${c.review_url?'In use':'Not used'}`);render()}catch(x){say(msg,x.message,true)}};
  f.onclick=async e=>{const act=e.target.dataset.act;if(!act)return;
    try{
      if(act==='test'){const u=f.elements.review_url.value.trim();if(!u.startsWith('https://'))throw Error('Paste a link starting with https:// first.');window.open(u,'_blank','noopener')}
      if(act==='qr')save(new Blob([svg(c)],{type:'image/svg+xml'}),c.code+'.svg');
      if(act==='copy'){await navigator.clipboard.writeText(linkOf(c));say(msg,'Copied '+linkOf(c))}
      if(act==='reset'&&confirm(`Reset ${c.code}? Shop details are cleared and the card stops redirecting.`)){
        await api('PATCH',{codes:[c.code],action:'reset'});Object.assign(c,{shop:'',review_url:'',phone:'',note:'',paid:0,price:0});fill(n,c);render()}
      if(act==='delete')await remove([c]);
    }catch(x){say(msg,x.message,true)}};
  nodes.set(c.code,n);return n;
}
async function remove(list){
  const used=list.filter(c=>c.review_url).length;
  if(!confirm(`Delete ${list.length} card(s) for good?`+(used?` ${used} are in use and will stop working.`:' Printed copies will stop working.')))return;
  await inBatches('DELETE',list.map(c=>c.code));
  const gone=new Set(list.map(c=>c.code));cards=cards.filter(c=>!gone.has(c.code));gone.forEach(k=>{nodes.delete(k);picked.delete(k)});render();
}
function visible(){
  const q=$('#search').value.toLowerCase(),s=$('#sort').value;
  const list=cards.filter(c=>!!c.review_url===(tab==='used')&&`${c.code} ${c.shop} ${c.phone}`.toLowerCase().includes(q));
  if(s==='scans')list.sort((a,b)=>b.scans-a.scans);
  if(s==='shop')list.sort((a,b)=>a.shop.localeCompare(b.shop));
  return list;
}
function buttons(){$$('[data-bulk]').forEach(b=>b.disabled=!picked.size)}
const rs=n=>(n<0?'−₹':'₹')+Math.abs(n).toLocaleString('en-IN');
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
function overview(){
  const used=cards.filter(c=>c.review_url),shops=new Map();
  for(const c of used){const k=c.shop||'Unnamed ('+c.code+')',s=shops.get(k)||{name:k,n:0,scans:0,paid:0,due:0,profit:0};
    s.n++;s.scans+=c.scans;s[c.paid?'paid':'due']+=c.price;s.profit+=(c.paid?c.price:0)-c.cost;shops.set(k,s)}
  const list=[...shops.values()].sort((a,b)=>b.profit-a.profit),sum=k=>list.reduce((t,s)=>t+s[k],0);
  const priced=used.filter(c=>c.price),margin=priced.length?Math.round(priced.reduce((t,c)=>t+c.price-c.cost,0)/priced.length):0;
  const free=cards.length-used.length;
  $('#stats').replaceChildren(...[['Collected',rs(sum('paid'))],['Profit so far',rs(sum('profit')-cards.filter(c=>!c.review_url).reduce((t,c)=>t+c.cost,0))],['Payment due',rs(sum('due'))],['Unused stock could earn',priced.length?rs(free*margin):'Add a price'],['Total cards',cards.length],['In use',used.length],['Not used',free],['Total scans',sum('scans')]].map(([k,v])=>{const d=el('div','','stat');d.append(el('span',k),el('strong',v));return d}));
  const max=Math.max(1,...list.map(s=>s.profit));
  $('#chart').replaceChildren(...(list.length?list.slice(0,8).map(s=>{const d=el('div','','bar-row'),t=el('div','','track'),i=el('i','');i.style.width=Math.max(0,s.profit/max*100)+'%';t.append(i);d.append(el('span',s.name),t,el('b',rs(s.profit)));return d}):[el('p','Assign a card to a shop and add its price to see profit here.')]));
  $('#shops').replaceChildren(...list.map(s=>{const tr=el('tr','');tr.append(...[s.name,s.n,s.scans,rs(s.paid),rs(s.due),rs(s.profit)].map(v=>el('td',v)));return tr}));
}
function render(){
  $$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
  $('#title').textContent={home:'Overview',create:'Create cards',free:'Not used',used:'In use'}[tab];
  $('#home').hidden=tab!=='home';$('#create').hidden=tab!=='create';$('#manage').hidden=tab!=='free'&&tab!=='used';
  if(tab==='home')overview();
  const list=tab==='home'||tab==='create'?[]:visible(),shown=new Set(list.map(c=>c.code));
  picked.forEach(k=>{if(!shown.has(k))picked.delete(k)});
  $('#list').replaceChildren(...(list.length?list.map(c=>{const n=node(c);n.querySelector('.pick').checked=picked.has(c.code);return n}):['No cards here.']));
  $('#all').checked=list.length>0&&picked.size===list.length;buttons();
}
async function load(){try{cards=(await api()).cards;nodes.clear();say($('#status'),$('#status').textContent.startsWith('Loading')?'':$('#status').textContent);render()}catch(x){say($('#status'),x.message,true)}}
$$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;picked.clear();say($('#status'),'');render()});
$('#search').oninput=$('#sort').onchange=render;
$('#all').onchange=e=>{picked.clear();if(e.target.checked)visible().forEach(c=>picked.add(c.code));render()};
const step=d=>$('#qty').value=Math.max(1,(parseInt($('#qty').value)||0)+d);
$('#minus').onclick=()=>step(-1);$('#plus').onclick=()=>step(1);
$('#create').onsubmit=async e=>{e.preventDefault();
  const total=Number($('#qty').value),out=$('#status');
  if(!Number.isInteger(total)||total<1)return say(out,'Enter a whole number, 1 or more.',true);
  if(total>500&&!confirm(`Create ${total} cards?`))return;
  $('#make').disabled=true;let done=0;
  try{while(done<total){const count=Math.min(100,total-done);say(out,`Creating ${done} of ${total}…`);await api('POST',{count});done+=count}say(out,`Created ${total} card(s). They are in Not used.`)}
  catch(x){say(out,`Created ${done} of ${total}. ${x.message}`,true)}
  await load();$('#make').disabled=false};
$$('[data-bulk]').forEach(b=>b.onclick=async()=>{
  const list=cards.filter(c=>picked.has(c.code)),act=b.dataset.bulk,out=$('#status');
  try{
    if(act==='zip'){if(!window.JSZip)throw Error('ZIP library did not load. Reload the page.');const z=new JSZip();list.forEach(c=>z.file(c.code+'.svg',svg(c)));save(await z.generateAsync({type:'blob'}),'qr-codes.zip')}
    if(act==='printed'){await inBatches('PATCH',list.map(c=>c.code),{action:'printed'});list.forEach(c=>{c.printed=1;fill(node(c),c)});say(out,`Marked ${list.length} as printed.`)}
    if(act==='delete')await remove(list);
  }catch(x){say(out,x.message,true)}
});
load();
