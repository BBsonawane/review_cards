const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const say=(el,t,bad)=>{el.textContent=t;el.classList.toggle('bad',!!bad)};
let cards=[],tab='create';const nodes=new Map(),picked=new Set();
async function api(method='GET',body){
  const r=await fetch('/api/cards',{method,headers:body&&{'Content-Type':'application/json'},body:body&&JSON.stringify(body)}).catch(()=>{throw Error('No connection. Check your internet and try again.')});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(d.error||`Request failed (${r.status}). Check that migration.sql has been run.`);
  return d;
}
const linkOf=c=>`${location.origin}/r/${c.code}`;
function svg(c){if(!window.qrcode)throw Error('QR library did not load. Reload the page.');const q=qrcode(0,'Q');q.addData(linkOf(c));q.make();return q.createSvgTag(10,40)}
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function inBatches(method,codes,extra){for(let i=0;i<codes.length;i+=100)await api(method,{codes:codes.slice(i,i+100),...extra})}
const info=c=>[c.shop||'No shop',c.review_url&&`Scans: ${c.scans}`,c.printed&&'Printed',c.review_url&&(c.paid?'Paid':'Unpaid')].filter(Boolean).join(', ');
function fill(n,c){
  n.querySelector('.info').textContent=info(c);
  for(const el of n.querySelector('form').elements){if(!el.name)continue;if(el.type==='checkbox')el.checked=!!c[el.name];else el.value=c[el.name]}
}
function node(c){
  if(nodes.has(c.code))return nodes.get(c.code);
  const n=$('#row').content.firstElementChild.cloneNode(true),f=n.querySelector('form'),msg=n.querySelector('.msg'),pick=n.querySelector('.pick');
  n.querySelector('code').textContent=c.code;pick.setAttribute('aria-label','Select '+c.code);
  pick.onchange=()=>{pick.checked?picked.add(c.code):picked.delete(c.code);buttons()};
  fill(n,c);
  f.onsubmit=async e=>{e.preventDefault();say(msg,'Saving…');
    const data={code:c.code};for(const el of f.elements)if(el.name)data[el.name]=el.type==='checkbox'?+el.checked:el.value.trim();
    try{await api('PUT',data);Object.assign(c,data);fill(n,c);say(msg,'Saved');say($('#status'),`${c.code} saved in ${c.review_url?'In use':'Not used'}`);render()}catch(x){say(msg,x.message,true)}};
  f.onclick=async e=>{const act=e.target.dataset.act;if(!act)return;
    try{
      if(act==='test'){const u=f.elements.review_url.value.trim();if(!u.startsWith('https://'))throw Error('Paste a link starting with https:// first.');window.open(u,'_blank','noopener')}
      if(act==='qr')save(new Blob([svg(c)],{type:'image/svg+xml'}),c.code+'.svg');
      if(act==='copy'){await navigator.clipboard.writeText(linkOf(c));say(msg,'Copied '+linkOf(c))}
      if(act==='reset'&&confirm(`Reset ${c.code}? Shop details are cleared and the card stops redirecting.`)){
        await api('PATCH',{codes:[c.code],action:'reset'});Object.assign(c,{shop:'',review_url:'',phone:'',note:'',paid:0});fill(n,c);render()}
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
function render(){
  const used=cards.filter(c=>c.review_url).length;
  $('#summary').textContent=`Total: ${cards.length}. Not used: ${cards.length-used}. In use: ${used}.`;
  $$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
  $('#create').hidden=tab!=='create';$('#manage').hidden=tab==='create';
  const list=tab==='create'?[]:visible(),shown=new Set(list.map(c=>c.code));
  picked.forEach(k=>{if(!shown.has(k))picked.delete(k)});
  $('#list').replaceChildren(...(list.length?list.map(c=>{const n=node(c);n.querySelector('.pick').checked=picked.has(c.code);return n}):['No cards here.']));
  $('#all').checked=list.length>0&&picked.size===list.length;buttons();
}
async function load(){try{cards=(await api()).cards;nodes.clear();render()}catch(x){say($('#status'),x.message,true)}}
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
render();load();
