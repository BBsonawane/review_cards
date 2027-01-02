const code=new URLSearchParams(location.search).get('code'),f=$('#f');
let data,timer;
const bgDrop=()=>{};
const say=(t,bad)=>{$('#msg').textContent=t;$('#msg').classList.toggle('bad',!!bad)};
async function api(body){
  const r=await fetch('/api/menu'+(body?'':'?code='+code),body&&{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,...body})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Request failed. Check that migration5.sql has been run.');return d;
}
const current=()=>Object.assign(data,{title:f.title.value,veg:f.veg.checked});
function preview(){clearTimeout(timer);timer=setTimeout(async()=>{try{$('#view').srcdoc=(await api({preview:true,data:current()})).html}catch(e){say(e.message,true)}},500)}
const bind=(root,o)=>root.querySelectorAll('[data-f]').forEach(i=>{const k=i.dataset.f,box=i.type==='checkbox';box?i.checked=o[k]:i.value=o[k]||'';i.oninput=()=>{o[k]=box?i.checked:i.value;preview()}});
const grip='<button type="button" class="grip" aria-label="Drag to reorder">⠿</button>';
const del='<button type="button" class="btn ghost del">Delete</button>';
function wire(el,list,x){
  el.link=x;const g=el.querySelector('.grip'),d=[...el.querySelectorAll('.del')].pop();
  g.onclick=e=>e.preventDefault();
  g.onpointerdown=e=>{e.preventDefault();const box=el.parentNode;el.classList.add('drag');
    const move=m=>{if(m.clientY<70)scrollBy(0,-14);if(m.clientY>innerHeight-70)scrollBy(0,14);
      const p=el.previousElementSibling,n=el.nextElementSibling,mid=z=>{const r=z.getBoundingClientRect();return r.top+r.height/2};
      if(p&&m.clientY<mid(p))box.insertBefore(p,el.nextSibling);else if(n&&m.clientY>mid(n))box.insertBefore(n,el)};
    const end=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);el.classList.remove('drag');list.splice(0,list.length,...[...box.children].map(k=>k.link));preview()};
    addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)};
  return ()=>{if(x.items?.length&&d.textContent==='Delete'){d.textContent='Tap again to delete category';setTimeout(()=>d.textContent='Delete',3000);return}list.splice(list.indexOf(x),1);el.remove();preview()};
}
function item(c,x){
  const el=make(`<details><summary>${grip}<span></span></summary><div class="item"><input data-f="name" placeholder="Name" aria-label="Name"><input data-f="price" placeholder="Price, e.g. ₹170 or ₹999/month" aria-label="Price"><input data-f="tag" placeholder="Extra, e.g. 45 min or Bestseller" aria-label="Extra"><textarea data-f="desc" rows="3" placeholder="Details" aria-label="Details"></textarea><select data-f="diet" aria-label="Food type"><option value="">No food mark</option><option value="veg">Veg</option><option value="nonveg">Non-veg</option></select><label class="tools"><input type="checkbox" data-f="out" style="width:20px"> Unavailable</label>${del}</div></details>`);
  const title=el.querySelector('summary span');title.textContent=x.name||'New item';bind(el,x);el.addEventListener('input',()=>title.textContent=x.name||'New item');el.querySelector('.del').onclick=wire(el,c.items,x);return el;
}
function draw(){
  $('#cats').replaceChildren(...data.cats.map(c=>{
    const el=make(`<section class="panel cat">${grip}<input data-f="group" placeholder="Main heading (optional)" aria-label="Main heading"><input data-f="name" placeholder="Category, e.g. Hair or Cold Coffee" aria-label="Category"><div></div><button type="button" class="btn ghost">+ Add item</button><details><summary>Quick add many</summary><div class="item"><textarea rows="4" aria-label="Quick add" placeholder="Name | price | details | veg"></textarea><button type="button" class="btn">Add these</button></div></details>${del}</section>`);
    const[,,,items,add,quick,remove]=el.children,[text,go]=quick.lastChild.children;
    bind(el,c);items.append(...c.items.map(x=>item(c,x)));remove.onclick=wire(el,data.cats,c);
    add.onclick=()=>{const x={name:''};c.items.push(x);const n=item(c,x);items.append(n);n.open=true;n.scrollIntoView({behavior:'smooth',block:'center'})};
    go.onclick=()=>{for(const line of text.value.split('\n')){const[name,price,desc,diet]=line.split('|').map(s=>s.trim());if(name)c.items.push({name,price,desc,diet:(diet||'').toLowerCase().replace(/[- ]/g,'')})}draw();preview()};
    return el;
  }));
}
$('#add').onclick=()=>{data.cats.push({name:'',items:[]});draw();$('#cats').lastChild.scrollIntoView({behavior:'smooth'})};
f.title.oninput=f.veg.onchange=preview;
f.onsubmit=async e=>{e.preventDefault();say('Saving…');try{await api({data:current()});say('Saved')}catch(x){say(x.message,true)}};
api().then(r=>{data={title:'Menu',veg:false,bg2:'#fbfcf9',cardc:'#ffffff',text:'#15291c',accent:'#15291c',cats:[],...r.data};$('#name').textContent=r.shop||code;f.title.value=data.title;f.veg.checked=data.veg;document.querySelectorAll('.color').forEach(picker);draw();preview()}).catch(e=>say(e.message,true));
