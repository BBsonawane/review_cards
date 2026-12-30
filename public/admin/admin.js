const $=s=>document.querySelector(s);
const say=(el,text,bad)=>{el.textContent=text;el.classList.toggle('bad',!!bad)};
async function api(path,method='GET',body){
  const r=await fetch(path,{method,headers:body&&{'Content-Type':'application/json'},body:body&&JSON.stringify(body)}).catch(()=>{throw Error('No connection. Check your internet and try again.')});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(d.error||`Request failed (${r.status}). Reload the page and check the database binding.`);
  return d;
}
function filter(){const q=$('#search').value.toLowerCase();document.querySelectorAll('.row').forEach(f=>f.hidden=!(f.dataset.code+' '+f.elements.shop.value).toLowerCase().includes(q));}
function row(c){
  const f=$('#row').content.firstElementChild.cloneNode(true),msg=f.querySelector('.msg'),link=`${location.origin}/r/${c.code}`;
  f.dataset.code=c.code;f.querySelector('code').textContent=c.code;f.querySelector('.scans').textContent=`Scans: ${c.scans}`;
  f.elements.shop.value=c.shop;f.elements.url.value=c.review_url;f.style.display='';
  f.onsubmit=async e=>{e.preventDefault();say(msg,'Saving…');
    try{await api(`/api/cards/${c.code}`,'PUT',{shop:f.elements.shop.value,review_url:f.elements.url.value});say(msg,'Saved')}catch(x){say(msg,x.message,true)}};
  f.querySelector('.copy').onclick=()=>navigator.clipboard.writeText(link).then(()=>say(msg,'Copied '+link),()=>say(msg,'Copy failed. Copy this link: '+link,true));
  f.querySelector('.qr').onclick=()=>{
    if(!window.qrcode)return say(msg,'QR library did not load. Reload the page.',true);
    const q=qrcode(0,'Q');q.addData(link);q.make();
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([q.createSvgTag(10,40)],{type:'image/svg+xml'}));a.download=`${c.code}.svg`;a.click();URL.revokeObjectURL(a.href);
  };
  return f;
}
async function load(){
  try{const {cards}=await api('/api/cards');$('#list').replaceChildren(...cards.map(row));filter();say($('#status'),cards.length?`${cards.length} cards`:'No cards yet. Create your first 10.')}
  catch(x){say($('#status'),x.message,true)}
}
$('#search').oninput=filter;
$('#create').onclick=async e=>{e.target.disabled=true;try{await api('/api/cards','POST',{});await load()}catch(x){say($('#status'),x.message,true)}e.target.disabled=false};
load();
