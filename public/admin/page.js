const $=s=>document.querySelector(s),f=$('#f'),code=new URLSearchParams(location.search).get('code');
const TYPES=[['whatsapp','WhatsApp','Number or link'],['instagram','Instagram','@handle or link'],['website','Website','https://'],['location','Get directions','Google Maps link'],['phone','Call us','Phone number'],['menu','See our menu','https://'],['facebook','Facebook','https://'],['youtube','YouTube','https://'],['upi','Pay with UPI','name@bank'],['link','Custom link','https://']];
let data={links:[]},timer;
const say=(t,bad)=>{$('#msg').textContent=t;$('#msg').classList.toggle('bad',!!bad)};
async function api(body){
  const r=await fetch('/api/page'+(body?'':'?code='+code),body&&{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,...body})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Request failed. Check that migration4.sql has been run.');return d;
}
const current=()=>Object.assign(data,{bg:f.bg.value,c1:f.c1.value,c2:f.c2.value});
function preview(){clearTimeout(timer);timer=setTimeout(async()=>{try{$('#view').srcdoc=(await api({preview:true,data:current()})).html;say('')}catch(e){say(e.message,true)}},500)}
function draw(){
  $('#links').replaceChildren(...data.links.map((l,i)=>{
    const box=document.createElement('div');box.className='link';
    box.innerHTML=`<select aria-label="Type">${TYPES.map(t=>`<option value="${t[0]}">${t[0]}</option>`).join('')}</select><input aria-label="Label" maxlength="40"><input aria-label="Link or number"><div class="tools"><button type="button" class="btn ghost">Up</button><button type="button" class="btn ghost">Down</button><button type="button" class="btn ghost">Remove</button></div>`;
    const[s,label,value]=box.querySelectorAll('select,input'),[up,down,del]=box.querySelectorAll('button');
    s.value=l.type;label.value=l.label;value.value=l.value;value.placeholder=TYPES.find(t=>t[0]===l.type)[2];
    s.onchange=()=>{const t=TYPES.find(t=>t[0]===s.value);Object.assign(l,{type:t[0],label:t[1]});draw();preview()};
    label.oninput=()=>l.label=label.value;value.oninput=()=>l.value=value.value;
    const move=d=>{const j=i+d;if(j<0||j>=data.links.length)return;[data.links[i],data.links[j]]=[data.links[j],l];draw();preview()};
    up.onclick=()=>move(-1);down.onclick=()=>move(1);del.onclick=()=>{data.links.splice(i,1);draw();preview()};
    return box;
  }));
}
async function shrink(file,size,type){
  const img=await createImageBitmap(file),k=Math.min(1,size/Math.max(img.width,img.height)),c=document.createElement('canvas');
  c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL(type,.75);
}
for(const[id,size,type]of[['image',1200,'image/jpeg'],['logo',256,'image/webp']])$('#'+id).onchange=async e=>{
  try{data[id]=await shrink(e.target.files[0],size,type);if(id==='image')f.bg.value='image';preview()}catch{say('Could not read that image. Try a JPG or PNG.',true)}};
$('#add').onclick=()=>{data.links.push({type:'whatsapp',label:'WhatsApp',value:''});draw()};
f.addEventListener('change',preview);
f.onsubmit=async e=>{e.preventDefault();say('Saving…');try{await api({mode:f.mode.value,data:current()});say('Saved')}catch(x){say(x.message,true)}};
api().then(r=>{data={links:[],...r.data};$('#name').textContent=r.card.shop||r.card.code;f.mode.value=r.mode;for(const k of['bg','c1','c2'])if(data[k])f[k].value=data[k];draw();preview();
  if(!r.card.review_url)say('Add this card’s review link first, or it stays inactive.',true)}).catch(e=>say(e.message,true));
