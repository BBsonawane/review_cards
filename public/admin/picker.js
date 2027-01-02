const $=s=>document.querySelector(s);
const make=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstChild};
const closeAll=keep=>document.querySelectorAll('.open').forEach(x=>x!==keep&&x.classList.remove('open'));
document.addEventListener('pointerdown',e=>closeAll(e.target.closest('.open')));
document.addEventListener('keydown',e=>e.key==='Escape'&&closeAll());
const toggle=box=>{closeAll(box);box.classList.toggle('open');if(box.classList.contains('open'))setTimeout(()=>box.querySelector('.pop').scrollIntoView({behavior:'smooth',block:'nearest'}),220)};
const to2=n=>Math.round(n).toString(16).padStart(2,'0');
const rgbOf=(h,s,v)=>[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*v*(1-s*Math.max(0,Math.min(k,4-k,1))))});
function hsv(r,g,b){r/=255;g/=255;b/=255;const v=Math.max(r,g,b),d=v-Math.min(r,g,b);
  const h=!d?0:v===r?((g-b)/d+6)%6:v===g?(b-r)/d+2:(r-g)/d+4;return[h*60,v?d/v:0,v]}
const parse=c=>/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c)?[1,3,5,7].map(i=>i<c.length?parseInt(c.slice(i,i+2),16):255):null;
function toHsl(h,s,v){const l=v*(1-s/2),m=Math.min(l,1-l);return[h,m?(v-l)/m*100:0,l*100]}
function fromHsl(h,s,l){s/=100;l/=100;const v=l+s*Math.min(l,1-l);return[h,v?2*(1-l/v):0,v]}
function picker(box){
  const k=box.dataset.k,start=parse(data[k]);
  let[h,s,v]=hsv(...(start||[21,41,28]).slice(0,3)),al=start?start[3]/255:1,none=!start,tab=0;
  const sw=make('<button type="button" class="swatch"></button>');
  const pop=make(`<div class="pop picker"><div class="tabs"><i></i>${['Hex','RGB','HSL','Null'].map(t=>`<button type="button">${t}</button>`).join('')}</div><div class="area"><b></b></div><div class="sliders"><button type="button" class="eye" aria-label="Pick a colour from the screen"><svg class="i" viewBox="0 0 24 24"><path d="M14 4l3-1 4 4-1 3-2 1-6-6zM13 7l4 4-9 9-4 1 1-4z"/></svg></button><input type="range" class="hue" max="360" aria-label="Hue"><input type="range" class="alpha" max="100" aria-label="Opacity"></div><div class="vals"></div></div>`);
  const[tabs,area,sl,vals]=pop.children,[eye,hue,alpha]=sl.children,dot=area.firstChild,btns=[...tabs.querySelectorAll('button')];
  sw.setAttribute('aria-label','Pick '+box.textContent);box.append(sw,pop);
  const value=()=>none?'transparent':'#'+rgbOf(h,s,v).map(to2).join('')+(al<1?to2(al*255):'');
  const paint=()=>{const c=value(),solid='#'+rgbOf(h,s,v).map(to2).join('');
    sw.style.setProperty('--c',c);area.style.background=`linear-gradient(#0000,#000),linear-gradient(90deg,#fff,${'#'+rgbOf(h,1,1).map(to2).join('')})`;
    dot.style.left=s*100+'%';dot.style.top=(1-v)*100+'%';dot.style.background=solid;hue.value=h;alpha.value=al*100;alpha.style.setProperty('--c',solid);
    tabs.firstChild.style.transform=`translateX(${tab*100}%)`;pop.classList.toggle('null',tab===3);fields()};
  const apply=()=>{data[k]=value();data.bg='colors';bgDrop();paint();preview()};
  const field=(label,val,set)=>{const l=make(`<label><span>${label}</span><input value="${val}" aria-label="${label||'Opacity'}"></label>`),i=l.lastElementChild;i.onchange=()=>set(i.value.trim());return l};
  function fields(){
    if(tab===3)return vals.replaceChildren('No colour: the dark base shows through.');
    const pct=field('',Math.round(al*100)+'%',x=>{al=Math.min(1,Math.max(0,(parseFloat(x)||0)/100));none=false;apply()});
    if(tab===0){vals.className='vals hexv';return vals.replaceChildren(field('#',rgbOf(h,s,v).map(to2).join('').toUpperCase(),x=>{const p=parse('#'+x.replace('#',''));if(!p)return say('Enter a colour like 6FA84A.',true);[h,s,v]=hsv(...p.slice(0,3));none=false;apply()}),pct);}
    vals.className='vals';
    const nums=(tab===1?rgbOf(h,s,v):toHsl(h,s,v)).map(Math.round),max=tab===1?[255,255,255]:[360,100,100];
    vals.replaceChildren(...[...(tab===1?'RGB':'HSL')].map((n,i)=>field(n,nums[i],x=>{nums[i]=Math.min(max[i],Math.max(0,+x||0));[h,s,v]=tab===1?hsv(...nums):fromHsl(...nums);none=false;apply()})),pct);
  }
  btns.forEach((b,i)=>b.onclick=()=>{tab=i;if(i===3){none=true;apply()}else{if(none){none=false;apply()}else paint()}});
  const move=e=>{const r=area.getBoundingClientRect();s=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));v=1-Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));none=false;if(tab===3)tab=0;apply()};
  area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);move(e);area.onpointermove=move};area.onpointerup=area.onpointercancel=()=>area.onpointermove=null;
  hue.oninput=()=>{h=+hue.value;none=false;apply()};alpha.oninput=()=>{al=alpha.value/100;none=false;apply()};
  eye.hidden=!window.EyeDropper;eye.onclick=async()=>{try{const{sRGBHex}=await new EyeDropper().open();[h,s,v]=hsv(...parse(sRGBHex).slice(0,3));none=false;apply()}catch{}};
  sw.onclick=()=>toggle(box);if(none)tab=3;paint();
}
