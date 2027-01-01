const $=s=>document.querySelector(s),code=new URLSearchParams(location.search).get('code');
const make=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstChild};
const icon=k=>`<svg class="i" viewBox="0 0 24 24"><path d="${I[k]||I.link}"/></svg>`;
const TYPES={whatsapp:['WhatsApp','10-digit number'],instagram:['Instagram','@handle or link'],website:['Website','https://'],location:['Get directions','Google Maps link'],phone:['Call us','Phone number'],menu:['See our menu','https://'],facebook:['Facebook','https://'],youtube:['YouTube','https://'],upi:['Pay with UPI','name@bank'],link:['Custom link','https://']};
let data={links:[]},saved={mode:'direct',data:{}},mode='direct',timer;
const say=(t,bad)=>{$('#msg').textContent=t;$('#msg').classList.toggle('bad',!!bad)};
async function api(body){
  const r=await fetch('/api/page'+(body?'':'?code='+code),body&&{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,...body})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Request failed. Reload and try again.');return d;
}
const full=l=>l.value.trim()&&l.label.trim();
function preview(){clearTimeout(timer);timer=setTimeout(async()=>{try{$('#view').srcdoc=(await api({preview:true,data:{...data,links:data.links.filter(full)}})).html}catch(e){say(e.message,true)}},400)}
const closeAll=keep=>document.querySelectorAll('.open').forEach(x=>x!==keep&&x.classList.remove('open'));
document.addEventListener('pointerdown',e=>closeAll(e.target.closest('.open')));
document.addEventListener('keydown',e=>e.key==='Escape'&&closeAll());
const toggle=box=>{closeAll(box);box.classList.toggle('open');if(box.classList.contains('open'))setTimeout(()=>box.querySelector('.pop').scrollIntoView({behavior:'smooth',block:'nearest'}),220)};
function drop(box,options,value,pick){
  const show=v=>{const o=options.find(o=>o[0]===v)||options[0];b.innerHTML=(o[2]?icon(o[2]):'')+o[1]};
  box.className='dd';const b=make('<button type="button"></button>'),ul=make('<ul class="pop"></ul>');
  for(const o of options){const li=make(`<li><button type="button">${o[2]?icon(o[2]):''}${o[1]}</button></li>`);li.firstChild.onclick=()=>{box.classList.remove('open');show(o[0]);pick(o[0])};ul.append(li)}
  b.onclick=()=>toggle(box);box.replaceChildren(b,ul);show(value);
}
const hex=(h,s,v)=>'#'+[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*v*(1-s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')}).join('');
function hsv(c){const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b);
  const h=!d?0:v===r?((g-b)/d+6)%6:v===g?(b-r)/d+2:(r-g)/d+4;return[h*60,v?d/v:0,v]}
function picker(box){
  const k=box.dataset.k;let[h,s,v]=hsv(data[k]);
  const sw=make('<button type="button" class="swatch"></button>'),pop=make('<div class="pop picker"><div class="wheel"><i></i></div><input type="range" min="5" max="100" aria-label="Brightness"><input aria-label="HEX colour" maxlength="7"><small></small></div>');
  const[wheel,range,text,small]=pop.children,dot=wheel.firstChild;sw.setAttribute('aria-label','Pick '+box.textContent);box.append(sw,pop);
  const paint=()=>{const c=hex(h,s,v);data[k]=c;sw.style.background=c;text.value=c.toUpperCase();range.value=v*100;
    small.textContent='RGB '+[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(', ');
    const shade=`rgba(0,0,0,${1-v})`;wheel.style.background=`linear-gradient(${shade},${shade}),radial-gradient(closest-side,#fff,#fff0),conic-gradient(from 90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)`;
    dot.style.left=50+Math.cos(h*Math.PI/180)*s*50+'%';dot.style.top=50+Math.sin(h*Math.PI/180)*s*50+'%'};
  const changed=()=>{paint();data.bg='colors';bgDrop();preview()};
  const move=e=>{const r=wheel.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;h=(Math.atan2(y,x)*180/Math.PI+360)%360;s=Math.min(1,Math.hypot(x,y));changed()};
  wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);move(e);wheel.onpointermove=move};wheel.onpointerup=wheel.onpointercancel=()=>wheel.onpointermove=null;
  range.oninput=()=>{v=range.value/100;changed()};
  text.onchange=()=>{if(/^#[0-9a-f]{6}$/i.test(text.value)){[h,s,v]=hsv(text.value);changed()}else{say('Enter a colour like #6FA84A.',true);paint()}};
  sw.onclick=()=>toggle(box);paint();
}
function upload(box){
  const k=box.dataset.k,name=box.textContent;
  const label=make(`<label><input type="file" accept="image/*"><span></span></label>`),del=make('<button type="button" class="btn ghost">Remove</button>');
  const show=()=>{label.style.backgroundImage=data[k]?`url(${data[k]})`:'';label.lastChild.textContent=data[k]?'Change':'Upload';del.hidden=!data[k]};
  label.firstChild.onchange=async e=>{try{
    const img=await createImageBitmap(e.target.files[0]),q=Math.min(1,box.dataset.size/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=img.width*q;c.height=img.height*q;c.getContext('2d').drawImage(img,0,0,c.width,c.height);data[k]=c.toDataURL(k==='logo'?'image/webp':'image/jpeg',.75);
    if(k==='image'){data.bg='image';bgDrop()}show();preview()}catch{say('Could not read that image. Try a JPG or PNG.',true)}};
  del.onclick=()=>{data[k]='';if(k==='image'&&data.bg==='image'){data.bg='brand';bgDrop()}show();preview()};
  box.append(label,del);show();
}
const bgDrop=()=>drop($('#bg'),[['brand','Tritavix green'],['blue','Blue'],['sunset','Sunset'],['dark','Dark'],['colors','My two colours'],['image','My photo']],data.bg||'brand',v=>{data.bg=v;preview()});
async function persist(state,done){say('Saving…');try{await api(state);saved=structuredClone(state);say(done)}catch(e){say(e.message,true)}}
const clean=({saved:_,...l})=>l;
function card(l){
  const el=make('<div class="lk"><button type="button" class="grip" aria-label="Drag to reorder, or use arrow keys">⠿</button><div class="fields"><div></div><input aria-label="Label" maxlength="40"><input aria-label="Link or number"><div class="acts"><button type="button" class="btn ghost">Remove</button><button type="button" class="btn">Save</button></div></div></div>');
  const[grip,fields]=el.children,[type,label,value,acts]=fields.children,[del,save]=acts.children;el.link=l;
  label.value=l.label;value.value=l.value;value.placeholder=TYPES[l.type][1];
  drop(type,Object.entries(TYPES).map(([k,t])=>[k,k[0].toUpperCase()+k.slice(1),k]),l.type,k=>{l.type=k;l.label=label.value=TYPES[k][0];value.placeholder=TYPES[k][1];preview()});
  label.oninput=()=>{l.label=label.value;preview()};value.oninput=()=>{l.value=value.value;preview()};
  del.onclick=()=>{data.links=data.links.filter(x=>x!==l);el.remove();preview();say('Removed. Press Save page to keep this.')};
  save.onclick=async()=>{
    if(!full(l))return say('Add a label and a link or number first.',true);
    const links=data.links.map(x=>x===l?clean(x):x.saved).filter(Boolean);
    await persist({mode:saved.mode,data:{...saved.data,links}},`${l.label} saved`);
    if(!$('#msg').classList.contains('bad'))l.saved=clean(l)};
  const order=()=>{data.links=[...$('#links').children].map(x=>x.link);preview();say('Order changed. Press Save page to keep it.')};
  grip.onkeydown=e=>{const up=e.key==='ArrowUp',other=up?el.previousElementSibling:e.key==='ArrowDown'&&el.nextElementSibling;if(!other)return;e.preventDefault();up?el.after(other):el.before(other);order();el.scrollIntoView({block:'nearest'})};
  grip.onpointerdown=e=>{e.preventDefault();const start=e.pageY,top=el.offsetTop;el.classList.add('drag');
    const move=m=>{
      if(m.clientY<60)scrollBy(0,-12);if(m.clientY>innerHeight-60)scrollBy(0,12);
      const mid=x=>{const r=x.getBoundingClientRect();return r.top+r.height/2},prev=el.previousElementSibling,next=el.nextElementSibling;
      const swap=(x,where)=>{const a=x.offsetTop;el[where](x);x.animate([{transform:`translateY(${a-x.offsetTop}px)`},{transform:'none'}],200)};
      if(prev&&m.clientY<mid(prev))swap(prev,'after');else if(next&&m.clientY>mid(next))swap(next,'before');
      el.style.transform=`translateY(${m.pageY-start-(el.offsetTop-top)}px)`};
    const end=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);el.classList.remove('drag');el.style.transform='';order()};
    addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)};
  return el;
}
$('#add').onclick=()=>{if(data.links.length>=12)return say('You can add up to 12 buttons.',true);
  const l={type:'whatsapp',label:'WhatsApp',value:''};data.links.push(l);const el=card(l);$('#links').append(el);el.scrollIntoView({behavior:'smooth',block:'center'})};
$('#f').onsubmit=e=>{e.preventDefault();const bad=data.links.find(l=>!full(l));
  if(bad){$('#links').children[data.links.indexOf(bad)].scrollIntoView({behavior:'smooth',block:'center'});return say('Fill in or remove the empty button.',true)}
  persist({mode,data:{...data,links:data.links.map(clean)}},'Page saved').then(()=>{if(!$('#msg').classList.contains('bad'))data.links.forEach(l=>l.saved=clean(l))})};
api().then(r=>{
  data={bg:'brand',c1:'#15291c',c2:'#6fa84a',logo:'',image:'',links:[],...r.data};mode=r.mode;
  saved=structuredClone({mode,data});data.links.forEach(l=>l.saved={...l});
  $('#name').textContent=r.card.shop||r.card.code;
  drop($('#mode'),[['direct','Direct: open Google review','google'],['menu','Menu: show mini page','menu']],mode,v=>mode=v);
  bgDrop();document.querySelectorAll('.color').forEach(picker);document.querySelectorAll('.file').forEach(upload);
  $('#links').replaceChildren(...data.links.map(card));preview();
  if(!r.card.review_url)say('Add this card’s review link first, or it stays inactive.',true)}).catch(e=>say(e.message,true));
