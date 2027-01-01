const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
const say=(e,t,bad)=>{e.textContent=t;e.classList.toggle('bad',!!bad)};
const rs=n=>(n<0?'−₹':'₹')+Math.abs(n).toLocaleString('en-IN');
let cards=[],days=[],tab='home',field='all',sort='new';const nodes=new Map(),picked=new Set();
async function api(method='GET',body){
  const r=await fetch('/api/cards',{method,headers:body&&{'Content-Type':'application/json'},body:body&&JSON.stringify(body)}).catch(()=>{throw Error('No connection. Check your internet and try again.')});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(d.error||`Request failed (${r.status}). Check that migration3.sql has been run.`);
  return d;
}
async function inBatches(method,codes,extra){for(let i=0;i<codes.length;i+=100)await api(method,{codes:codes.slice(i,i+100),...extra})}
function ask(title,text,ok){const d=$('#ask');d.querySelector('h2').textContent=title;d.querySelector('p').textContent=text;d.querySelector('[value=yes]').textContent=ok;d.returnValue='';d.showModal();
  return new Promise(res=>d.addEventListener('close',()=>res(d.returnValue==='yes'),{once:true}))}
function drop(box,options,pick){
  box.className='drop';const b=el('button','','btn ghost'),ul=el('ul');b.type='button';ul.hidden=true;
  const label=t=>b.textContent=t+' ▾';label(options[0][1]);
  for(const[v,t]of options){const li=el('li'),o=el('button',t);o.onclick=()=>{ul.hidden=true;label(t);pick(v)};li.append(o);ul.append(li)}
  b.onclick=()=>ul.hidden=!ul.hidden;document.addEventListener('click',e=>{if(!box.contains(e.target))ul.hidden=true});box.append(b,ul);
}
const link=c=>`${location.origin}/r/${c.code}`;
function svg(c){
  if(!window.qrcode)throw Error('QR library did not load. Reload the page.');
  const q=qrcode(0,'Q');q.addData(link(c));q.make();
  const n=q.getModuleCount(),s=n+8,ink='#1B2F55';
  const box=(x,y,w,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="${r}" fill="${f}"/>`;
  const eye=(r,c)=>(r<7&&(c<7||c>=n-7))||(r>=n-7&&c<7);
  let out=box(0,0,s,s*.07,'#fff');
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c)&&!eye(r,c))out+=box(c+4.04,r+4.04,.92,.46,ink);
  for(const[x,y]of[[4,4],[n-3,4],[4,n-3]])out+=box(x,y,7,2.2,ink)+box(x+1,y+1,5,1.5,'#fff')+box(x+2,y+2,3,1,ink);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 ${s} ${s}">${out}</svg>`;
}
const svgBlob=c=>new Blob([svg(c)],{type:'image/svg+xml'});
function png(c){return new Promise((res,rej)=>{const img=new Image(),url=URL.createObjectURL(svgBlob(c));
  img.onload=()=>{const k=el('canvas');k.width=k.height=1200;k.getContext('2d').drawImage(img,0,0,1200,1200);URL.revokeObjectURL(url);k.toBlob(b=>b?res(b):rej(Error('Could not make the PNG. Try SVG.')))};
  img.onerror=()=>rej(Error('Could not make the PNG. Try SVG.'));img.src=url})}
function save(blob,name){const a=el('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const due=c=>Math.max(c.price-c.amount,0);
const pay=c=>!c.price?'No price':!due(c)?'Paid':c.amount?'Part paid':'Unpaid';
function fill(n,c){
  n.querySelector('.info').textContent=[c.shop||'No shop',c.city,c.review_url&&`${c.scans} scans`,c.review_url&&pay(c),due(c)&&`${rs(due(c))} due`,c.printed&&'Printed'].filter(Boolean).join(' · ');
  for(const e of n.querySelector('form').elements){if(!e.name)continue;if(e.type==='checkbox')e.checked=!!c[e.name];else e.value=e.name==='price'||e.name==='cost'?c[e.name]||localStorage.getItem(e.name)||'':c[e.name]||''}
}
function toggle(n){
  const open=!n.classList.contains('open');
  nodes.forEach(x=>{x.classList.remove('open');x.querySelector('.head').setAttribute('aria-expanded',false)});
  n.classList.toggle('open',open);n.querySelector('.head').setAttribute('aria-expanded',open);
  if(open)setTimeout(()=>n.scrollIntoView({behavior:'smooth',block:'start'}),320);
}
function node(c){
  if(nodes.has(c.code))return nodes.get(c.code);
  const n=$('#row').content.firstElementChild.cloneNode(true),f=n.querySelector('form'),msg=n.querySelector('.msg'),pick=n.querySelector('.pick');
  n.querySelector('code').textContent=c.code;n.querySelector('.mini').href='/admin/page?code='+c.code;pick.setAttribute('aria-label','Select '+c.code);
  pick.onchange=()=>{pick.checked?picked.add(c.code):picked.delete(c.code);buttons()};
  n.querySelector('.head').onclick=()=>toggle(n);fill(n,c);
  f.onsubmit=async e=>{e.preventDefault();say(msg,'Saving…');
    const d={code:c.code};for(const x of f.elements)if(x.name)d[x.name]=x.type==='checkbox'?+x.checked:x.type==='number'?+x.value||0:x.value.trim();
    try{await api('PUT',d);Object.assign(c,d);for(const k of['price','cost'])if(d[k])localStorage.setItem(k,d[k]);fill(n,c);say(msg,'Saved');say($('#status'),`${c.code} saved in ${c.review_url?'In use':'Not used'}`);render()}catch(x){say(msg,x.message,true)}};
  f.onclick=async e=>{const a=e.target.dataset.act;if(!a)return;
    try{
      if(a==='test'){const u=f.elements.review_url.value.trim();if(!u.startsWith('https://'))throw Error('Paste a link starting with https:// first.');window.open(u,'_blank','noopener')}
      if(a==='svg')save(svgBlob(c),c.code+'.svg');
      if(a==='png')save(await png(c),c.code+'.png');
      if(a==='copy'){await navigator.clipboard.writeText(link(c));say(msg,'Copied '+link(c))}
      if(a==='reset'&&await ask(`Reset ${c.code}?`,'Shop and payment details are cleared and the card stops redirecting.','Reset card')){
        await api('PATCH',{codes:[c.code],action:'reset'});Object.assign(c,{shop:'',city:'',review_url:'',phone:'',note:'',price:0,amount:0});fill(n,c);render()}
      if(a==='delete')await remove([c]);
    }catch(x){say(msg,x.message,true)}};
  nodes.set(c.code,n);return n;
}
async function remove(list){
  const used=list.filter(c=>c.review_url).length;
  if(!await ask(list.length>1?`Delete ${list.length} cards?`:`Delete ${list[0].code}?`,(used?`${used} in use will stop working. `:'Printed copies will stop working. ')+'This cannot be undone.','Delete'))return;
  await inBatches('DELETE',list.map(c=>c.code));
  const gone=new Set(list.map(c=>c.code));cards=cards.filter(c=>!gone.has(c.code));gone.forEach(k=>{nodes.delete(k);picked.delete(k)});render();
}
function visible(){
  const q=$('#search').value.toLowerCase().trim();
  const list=cards.filter(c=>{const v={city:c.city,shop:c.shop,phone:c.phone,code:c.code,pay:pay(c)};
    const hay=(field==='all'?Object.values(v).join(' '):v[field]).toLowerCase();
    return !!c.review_url===(tab==='used')&&(field==='pay'&&q?hay.startsWith(q):hay.includes(q))});
  if(sort==='scans')list.sort((a,b)=>b.scans-a.scans);
  if(sort==='shop')list.sort((a,b)=>a.shop.localeCompare(b.shop));
  return list;
}
function buttons(){$$('[data-bulk]').forEach(b=>b.disabled=!picked.size)}
const icons={money:'M7 5h11M7 9h11M8 5c8 0 8 9 0 9H7l8 6',up:'M3 17l6-6 4 4 8-9M15 6h6v6',clock:'M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3 2',card:'M3 6h18v12H3zM3 10h18',scan:'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16'};
function tile(label,value,icon){const d=el('div','','stat'),t=el('div');d.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[icon]}"/></svg>`;t.append(el('span',label),el('strong',value));d.append(t);return d}
function trend(){
  const list=Array.from({length:14},(_,i)=>{const day=new Date(Date.now()+19800000-(13-i)*864e5).toISOString().slice(0,10);return{day,n:days.find(d=>d.day===day)?.n||0}});
  const max=Math.max(4,...list.map(d=>d.n)),pts=list.map((d,i)=>`${i*100},${170-d.n/max*150}`).join(' ');
  const short=d=>new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
  $('#trend').innerHTML=`<svg viewBox="0 0 1300 180" preserveAspectRatio="none" role="img" aria-label="Daily scans"><polygon points="0,170 ${pts} 1300,170" fill="#b9ee7a" opacity=".5"/><polyline points="${pts}" fill="none" stroke="#15291c" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><div class="axis"><span>${short(list[0].day)}</span><span>Peak: ${Math.max(...list.map(d=>d.n))} a day</span><span>${short(list[13].day)}</span></div>`;
}
function overview(){
  const used=cards.filter(c=>c.review_url),free=cards.length-used.length,shops=new Map();
  for(const c of used){const k=(c.shop||c.code)+'|'+c.city,s=shops.get(k)||{name:c.shop||c.code,city:c.city,n:0,scans:0,paid:0,due:0,profit:0};
    s.n++;s.scans+=c.scans;s.paid+=c.amount;s.due+=due(c);s.profit+=c.amount-c.cost;shops.set(k,s)}
  const list=[...shops.values()].sort((a,b)=>b.paid+b.due-a.paid-a.due),total=(a,k)=>a.reduce((t,x)=>t+x[k],0);
  $('#stats').replaceChildren(tile('Collected',rs(total(cards,'amount')),'money'),tile('Profit so far',rs(total(cards,'amount')-total(cards,'cost')),'up'),tile('Payment due',rs(total(list,'due')),'clock'),tile('Total scans',total(cards,'scans'),'scan'));
  trend();
  const pct=cards.length?used.length/cards.length*100:0;
  $('#donut').innerHTML=`<div class="donut" style="background:conic-gradient(#15291c ${pct}%,#b9ee7a 0)"><b>${cards.length}</b></div><p class="key"><i></i>In use: ${used.length} <i class="due"></i>Not used: ${free}</p>`;
  const max=Math.max(1,...list.map(s=>s.paid+s.due));
  $('#chart').replaceChildren(...(list.length?list.slice(0,8).map(s=>{const d=el('div','','bar-row'),t=el('div','','track'),a=el('i'),b=el('i','','due');a.style.width=s.paid/max*100+'%';b.style.width=s.due/max*100+'%';t.append(a,b);d.append(el('span',s.name),t,el('b',rs(s.paid+s.due)));return d}):[el('p','Assign a card to a shop to see it here.')]));
  $('#shops').replaceChildren(...list.map(s=>{const tr=el('tr');tr.append(...[s.name,s.city,s.n,s.scans,rs(s.paid),rs(s.due),rs(s.profit)].map(v=>el('td',v)));return tr}));
}
function render(){
  $$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
  $('#title').textContent={home:'Overview',create:'Create cards',free:'Not used',used:'In use'}[tab];
  const manage=tab==='free'||tab==='used';
  $('#home').hidden=tab!=='home';$('#createView').hidden=tab!=='create';$('#manage').hidden=!manage;
  if(tab==='home')overview();
  const inUse=cards.filter(c=>c.review_url).length;
  $('#stock').replaceChildren(tile('Waiting to be used',cards.length-inUse,'card'),tile('In use',inUse,'up'),tile('Total created',cards.length,'scan'));
  const list=manage?visible():[],shown=new Set(list.map(c=>c.code));
  picked.forEach(k=>{if(!shown.has(k))picked.delete(k)});
  $('#list').replaceChildren(...(list.length?list.map(c=>{const n=node(c);n.querySelector('.pick').checked=picked.has(c.code);return n}):['No cards match.']));
  $('#all').checked=list.length>0&&picked.size===list.length;buttons();
}
async function load(){try{({cards,days}=await api());nodes.clear();if($('#status').textContent.startsWith('Loading'))say($('#status'),'');render()}catch(x){say($('#status'),x.message,true)}}
$$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;picked.clear();say($('#status'),'');render()});
drop($('#field'),[['all','Search: all'],['city','City'],['shop','Shop'],['phone','Phone'],['code','Code'],['pay','Payment']],v=>{field=v;$('#search').placeholder=v==='pay'?'paid, part paid or unpaid':'Search';render()});
drop($('#sort'),[['new','Newest first'],['scans','Most scans'],['shop','Shop name']],v=>{sort=v;render()});
$('#search').oninput=render;
$('#all').onchange=e=>{picked.clear();if(e.target.checked)visible().forEach(c=>picked.add(c.code));render()};
const step=d=>$('#qty').value=Math.max(1,(parseInt($('#qty').value)||0)+d);
$('#minus').onclick=()=>step(-1);$('#plus').onclick=()=>step(1);
$('#create').onsubmit=async e=>{e.preventDefault();const total=Number($('#qty').value),out=$('#status');
  if(!Number.isInteger(total)||total<1)return say(out,'Enter a whole number, 1 or more.',true);
  if(total>500&&!await ask(`Create ${total} cards?`,'This is a large batch.','Create'))return;
  $('#make').disabled=true;let done=0;
  try{while(done<total){const count=Math.min(100,total-done);say(out,`Creating ${done} of ${total}…`);await api('POST',{count});done+=count}say(out,`Created ${total} card(s). They are in Not used.`)}
  catch(x){say(out,`Created ${done} of ${total}. ${x.message}`,true)}
  await load();$('#make').disabled=false};
$$('[data-bulk]').forEach(b=>b.onclick=async()=>{const list=cards.filter(c=>picked.has(c.code)),a=b.dataset.bulk,out=$('#status');
  try{
    if(a==='zip'){if(!window.JSZip)throw Error('ZIP library did not load. Reload the page.');const z=new JSZip();for(const c of list){z.file(`svg/${c.code}.svg`,svg(c));z.file(`png/${c.code}.png`,await png(c))}save(await z.generateAsync({type:'blob'}),'qr-codes.zip')}
    if(a==='printed'){await inBatches('PATCH',list.map(c=>c.code),{action:'printed'});list.forEach(c=>{c.printed=1;fill(node(c),c)});say(out,`Marked ${list.length} as printed.`)}
    if(a==='delete')await remove(list);
  }catch(x){say(out,x.message,true)}
});
load();
