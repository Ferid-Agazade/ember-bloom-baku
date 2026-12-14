(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAVE=!!(navigator.connection&&navigator.connection.saveData),PLAY=!RM&&!SAVE;
const money=n=>n.toFixed(2)+' ?';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stage=$('#home'),copy=$('#copy'),MENU=window.MENU||[],MRU=window.MENU_RU||{};
let sp=0,cur=0,inView=true,lang='en';
try{lang=localStorage.getItem('eb-lang')||((navigator.language||'').toLowerCase().startsWith('ru')?'ru':'en')}catch(e){}

/* ---------- interface strings (static text lives in index.html as data-ru attributes) ---------- */
const ST={
 en:{add:'Add to basket',added:'Added',addBtn:'Add',open:'Open menu',close:'Close menu',empty:'Your basket is empty. Add a drink from the menu.',none:'Nothing matches. Try another word or category.',shown:'items shown',less:'Remove one',more:'Add one',addTo:'Add to basket:',flag:'Flagship',sw:'Switch to Russian',show:'Show',title:'Ember & Bloom | Coffee, beyond the ordinary'},
 ru:{add:'В корзину',added:'Добавлено',addBtn:'Добавить',open:'Открыть меню',close:'Закрыть меню',empty:'Корзина пуста. Добавьте напиток из меню.',none:'Ничего не найдено. Попробуйте другое слово или раздел.',shown:'позиций показано',less:'Убрать одну:',more:'Добавить одну:',addTo:'Добавить в корзину:',flag:'Фирменный',sw:'Switch to English',show:'Показать',title:'Ember & Bloom | Кофе за гранью обычного'}
};
const t=k=>ST[lang][k];

/* Flagship drinks. The order must match the <video> order in index.html. ru = [notes, description] */
const D=[
{n:'Cherry Espresso',m:'Cherry Espresso',t:'Dark cherry, cocoa, caramelised crema',d:'A double espresso lifted with dark-cherry syrup and crowned with a glossy cherry.',ru:['Тёмная вишня, какао, карамельная крема','Двойной эспрессо с сиропом из тёмной вишни и глянцевой вишней сверху.'],c1:'#6a0f1c',c2:'#13060a',acc:'#ff4d5e'},
{n:'Mocha',m:'Mocha',t:'Dark chocolate, crema, steamed milk',d:'Espresso folded into dark chocolate and silky steamed milk, warm to the last sip.',ru:['Тёмный шоколад, крема, паровое молоко','Эспрессо с тёмным шоколадом и шелковистым паровым молоком, тёплый до последнего глотка.'],c1:'#5a3320',c2:'#110805',acc:'#e0a070'},
{n:'Iced Latte',m:'Iced Latte',t:'Cold milk, espresso, clear ice',d:'Cold milk and espresso in two clean layers over ice, beaded with condensation.',ru:['Холодное молоко, эспрессо, прозрачный лёд','Холодное молоко и эспрессо двумя чистыми слоями поверх льда, с каплями конденсата.'],c1:'#355868',c2:'#0a1218',acc:'#9fd8ee'},
{n:'Matcha Latte',m:'Classic Matcha Latte',t:'Whisked matcha, steamed milk, light foam',d:'Whisked matcha and steamed milk, bright green and quietly sweet.',ru:['Взбитая матча, паровое молоко, лёгкая пена','Взбитая матча и паровое молоко: яркий зелёный цвет и спокойная сладость.'],c1:'#35591f',c2:'#08110a',acc:'#b4e56c'}
];

/* ---------- video scenes: crossfade between clips ---------- */
const vids=$$('#vids video');
vids.forEach(v=>{v.muted=true;if(!PLAY){v.removeAttribute('autoplay');v.pause()}});
function show(i){
 vids.forEach((v,k)=>{
  if(k===i){v.classList.add('on');if(PLAY&&inView){v.currentTime=0;v.play().catch(()=>{})}}
  else{v.classList.remove('on');setTimeout(()=>{if(k!==cur)v.pause()},1100)}})}
addEventListener('load',()=>setTimeout(()=>vids.forEach(v=>{v.preload='auto'}),600));
new IntersectionObserver(e=>{inView=e[0].isIntersecting;const v=vids[cur];if(PLAY&&v){if(inView)v.play().catch(()=>{});else v.pause()}}).observe(stage);

/* ---------- flagship UI ---------- */
const tabs=$('#tabs');
function drawTabs(){tabs.innerHTML=D.map((c,i)=>`<button type="button" data-i="${i}" aria-label="${t('show')} ${c.n}">${c.n}</button>`).join('')}
function theme(){const c=D[cur];stage.style.setProperty('--c1',c.c1);stage.style.setProperty('--c2',c.c2);stage.style.setProperty('--acc',c.acc)}
function fill(){const c=D[cur],r=lang==='ru'?c.ru:[c.t,c.d];$('#dName').textContent=c.n;$('#dNotes').textContent=r[0];$('#dDesc').textContent=r[1];$$('#tabs button').forEach((b,i)=>b.setAttribute('aria-current',String(i===cur)));copy.classList.remove('swap')}
let lastGo=0;
function go(i){
 i=(i+D.length)%D.length;if(i===cur)return;lastGo=Date.now();
 cur=i;copy.classList.add('swap');setTimeout(fill,RM?0:280);theme();show(cur)}
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)});
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
let sx=null;
stage.addEventListener('pointerdown',e=>{sx=e.target.closest('button,a')?null:e.clientX});
addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>50)go(cur+(dx<0?1:-1))});
stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>40&&Date.now()-lastGo>700)go(cur+(e.deltaX>0?1:-1))},{passive:true});
$('#dAdd').onclick=e=>{addItem(D[cur].m);const b=e.currentTarget;b.textContent=t('added');setTimeout(()=>{b.textContent=t('add')},1200)};

/* ---------- menu cards ---------- */
const CATS=[['all','All','Все'],['classic','Classic','Классика'],['signature','Signature','Авторские'],['iced','Iced','Холодные'],['matcha','Matcha & more','Матча и другое'],['bakery','Bakery','Выпечка']];
const IC={
 cup:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 18h24v8a12 12 0 0 1-24 0z"/><path d="M34 21h3a4 4 0 0 1 0 8h-4"/><path d="M8 42h28"/><path d="M18 6c-2 3 2 4 0 8M26 6c-2 3 2 4 0 8"/></svg>',
 glass:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 8h20l-3 32H17z"/><path d="M15 18h18"/><rect x="19" y="22" width="7" height="7" rx="1"/><path d="M28 12l5-6"/></svg>',
 bowl:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 22h32a16 16 0 0 1-32 0z"/><path d="M14 42h20"/><path d="M20 10c0 3 4 3 4 7M28 10c0 3 4 3 4 7"/></svg>',
 bake:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 32c0-12 8-20 18-20s18 8 18 20l-6-2-6 4-6-3-6 3-6-4z"/><path d="M16 17l4 12M24 13v16M32 17l-4 12"/></svg>'
};
const ICON={classic:IC.cup,signature:IC.cup,iced:IC.glass,matcha:IC.bowl,bakery:IC.bake};
let cat='all',q='';
function drawChips(){$('#chips').innerHTML=CATS.map(c=>`<button type="button" data-c="${c[0]}" aria-pressed="${c[0]===cat}">${esc(lang==='ru'?c[2]:c[1])}</button>`).join('')}
function card(m,i){
 const n=m[1],desc=(lang==='ru'&&MRU[n])||m[2],img=m[5];
 const SP=window.MENU_SPRITE,cell=SP&&SP.cells[n];
 const vis=img?`<img src="${esc(img)}" alt="${esc(n)}" loading="lazy" style="object-position:${+m[6]||50}% 50%">`:cell?`<span class="sp" role="img" aria-label="${esc(n)}" style="background-image:url(${esc(SP.file)});background-size:${SP.cols*100}% ${SP.rows*100}%;background-position:${cell[0]*100/(SP.cols-1)}% ${cell[1]*100/(SP.rows-1)}%"></span>`:ICON[m[0]]||'';
 return `<li class="card${m[4]?' feat':''}" style="--i:${i}"><div class="ph ${m[0]}">${vis}${m[4]?`<span class="tag">${t('flag')}</span>`:''}</div><div class="cb"><div class="cr"><h3>${esc(n)}</h3><span class="pr">${money(m[3])}</span></div><p>${esc(desc)}</p><button class="add" type="button" data-n="${esc(n)}" aria-label="${t('addTo')} ${esc(n)}">${t('addBtn')}</button></div></li>`}
function render(){
 const list=MENU.filter(m=>(cat==='all'||m[0]===cat)&&(m[1]+' '+m[2]+' '+(MRU[m[1]]||'')).toLowerCase().includes(q));
 $('#items').innerHTML=list.map(card).join('')||`<li class="none">${t('none')}</li>`;
 $('#found').textContent=list.length+' '+t('shown')}
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;$$('#chips button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()});
$('#q').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();render()});
$('#items').addEventListener('click',e=>{const b=e.target.closest('.add');if(b)addItem(b.dataset.n)});

/* ---------- basket (demo only) ---------- */
const cart=new Map(),cartEl=$('#cart'),scrim=$('#scrim');
function addItem(n){const m=MENU.find(x=>x[1]===n);if(!m)return;const c=cart.get(n)||{p:m[3],q:0};c.q++;cart.set(n,c);drawCart();const b=$('#cartOpen');b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')}
function drawCart(){
 let n=0,s=0;
 $('#cartList').innerHTML=[...cart].map(([name,c])=>{n+=c.q;s+=c.p*c.q;const e=esc(name);return`<li><span>${e}</span><span class="q"><button type="button" data-a="-1" data-n="${e}" aria-label="${t('less')} ${e}">&minus;</button><span>${c.q}</span><button type="button" data-a="1" data-n="${e}" aria-label="${t('more')} ${e}">+</button></span><span>${money(c.p*c.q)}</span></li>`}).join('')||`<li class="empty">${t('empty')}</li>`;
 $('#sub').textContent=money(s);$('#cartCount').textContent=n}
$('#cartList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=cart.get(b.dataset.n);if(!c)return;c.q+=+b.dataset.a;if(c.q<1)cart.delete(b.dataset.n);drawCart()});
$('#clear').onclick=()=>{cart.clear();drawCart()};
function setCart(o){
 cartEl.classList.toggle('open',o);cartEl.inert=!o;scrim.hidden=!o;document.body.classList.toggle('lock',o);
 ['main','header','footer'].forEach(s=>{$(s).inert=o});
 (o?$('#cartClose'):$('#cartOpen')).focus()}
$('#cartOpen').onclick=()=>setCart(true);$('#cartClose').onclick=scrim.onclick=()=>setCart(false);

/* ---------- navigation ---------- */
const burger=$('#burger'),nav=$('#nav'),isOpen=()=>document.body.classList.contains('navopen');
function setNav(o){
 document.body.classList.toggle('navopen',o);document.body.classList.toggle('lock',o);
 burger.setAttribute('aria-expanded',String(o));burger.setAttribute('aria-label',o?t('close'):t('open'));
 if(o)nav.querySelector('a').focus()}
burger.onclick=()=>setNav(!isOpen());
nav.addEventListener('click',e=>{if(e.target.closest('a'))setNav(false)});
matchMedia('(min-width:821px)').addEventListener('change',e=>{if(e.matches&&isOpen())setNav(false)});
document.addEventListener('keydown',e=>{
 const typing=/INPUT|TEXTAREA/.test(e.target.tagName);
 if(e.key==='Escape'){if(cartEl.classList.contains('open'))setCart(false);else if(isOpen()){setNav(false);burger.focus()}}
 else if(e.key==='Tab'&&isOpen()){const f=[...nav.querySelectorAll('a'),$('#lang'),$('#cartOpen'),burger],a=f.indexOf(document.activeElement);if(e.shiftKey&&a<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f.length-1){e.preventDefault();f[0].focus()}}
 else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&inView&&!typing&&!cartEl.classList.contains('open'))go(cur+(e.key==='ArrowRight'?1:-1))});

/* ---------- language (RU / EN) ---------- */
function applyStatic(){
 document.documentElement.lang=lang;document.title=t('title');
 $$('[data-ru]').forEach(e=>{if(e.dataset.en===undefined)e.dataset.en=e.textContent;e.textContent=lang==='ru'?e.dataset.ru:e.dataset.en});
 $$('[data-ru-aria]').forEach(e=>{if(e.dataset.enAria===undefined)e.dataset.enAria=e.getAttribute('aria-label');e.setAttribute('aria-label',lang==='ru'?e.dataset.ruAria:e.dataset.enAria)});
 $$('[data-ru-ph]').forEach(e=>{if(e.dataset.enPh===undefined)e.dataset.enPh=e.getAttribute('placeholder');e.setAttribute('placeholder',lang==='ru'?e.dataset.ruPh:e.dataset.enPh)})}
function applyAll(){
 applyStatic();drawTabs();fill();drawChips();render();drawCart();
 $('#dAdd').textContent=t('add');burger.setAttribute('aria-label',isOpen()?t('close'):t('open'));
 const lb=$('#lang');lb.textContent=lang==='en'?'RU':lang==='ru'?'AZ':'EN';lb.setAttribute('aria-label',t('sw'))}
$('#lang').onclick=()=>{lang=lang==='en'?'ru':lang==='ru'?'az':'en';try{localStorage.setItem('eb-lang',lang)}catch(e){}applyAll()};
theme();applyAll();

/* ---------- reveal + parallax ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
$$('.rv').forEach(e=>io.observe(e));
let tick=false;
function onScroll(){
 tick=false;const y=scrollY;sp=Math.min(y/innerHeight,1);if(!RM)stage.style.setProperty('--sp',sp.toFixed(3));$('#top').classList.toggle('solid',y>40);
 if(!RM)$$('[data-par]').forEach(e=>{const b=e.parentElement.getBoundingClientRect();e.style.transform=`translateY(${(b.top-innerHeight/2)*e.dataset.par}px)`})}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();
})();


(()=>{
  const modal=document.getElementById('custModal');
  if(!modal) return;
  let selName='', basePrice=0;
  const getSel=(id)=>{const b=document.querySelector('#'+id+' button.act');return b?{v:b.dataset.v,p:+b.dataset.p}:{v:'',p:0}};
  const updBtn=()=>{
    const tot=basePrice+getSel('optSize').p+getSel('optMilk').p+getSel('optExtra').p;
    document.getElementById('custConfirm').textContent='???????? ?? '+tot.toFixed(2)+' ?';
  };
  ['optSize','optMilk','optExtra'].forEach(id=>{
    document.getElementById(id).addEventListener('click',e=>{
      const b=e.target.closest('button'); if(!b) return;
      document.querySelectorAll('#'+id+' button').forEach(x=>x.classList.remove('act'));
      b.classList.add('act'); updBtn();
    });
  });
  document.getElementById('items').addEventListener('click',e=>{
    const b=e.target.closest('.add'); if(!b) return;
    e.stopImmediatePropagation();
    selName=b.dataset.n;
    const item=(window.MENU||[]).find(x=>x[1]===selName);
    basePrice=item?item[3]:5.0;
    document.getElementById('custTitle').textContent=selName;
    updBtn();
    modal.hidden=false;
  },true);
  document.getElementById('custClose').onclick=()=>{modal.hidden=true};
  modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true});
  document.getElementById('custConfirm').onclick=()=>{
    const s=getSel('optSize'), m=getSel('optMilk'), ex=getSel('optExtra');
    const extras=[s.v,m.v,ex.v].filter(Boolean).join(', ');
    const fullName=extras?`${selName} (${extras})`:selName;
    const finalPrice=basePrice+s.p+m.p+ex.p;
    if(!(window.MENU||[]).find(x=>x[1]===fullName)){
      window.MENU.push(['custom',fullName,'Custom drink',finalPrice]);
    }
    const fakeBtn=document.createElement('button');
    fakeBtn.className='add'; fakeBtn.dataset.n=fullName;
    document.getElementById('items').appendChild(fakeBtn);
    fakeBtn.click();
    fakeBtn.remove();
    modal.hidden=true;
  };
  const cartEl=document.getElementById('cart');
  if(cartEl && !document.getElementById('waOrderBtn')){
    const waBtn=document.createElement('button');
    waBtn.id='waOrderBtn'; waBtn.type='button'; waBtn.className='wa-btn';
    waBtn.textContent='???????? ????? ? WhatsApp (????)';
    waBtn.onclick=()=>{
      const rows=[...document.querySelectorAll('#cartList li')].map(li=>li.innerText.replace(/
+/g,' ')).join('%0A');
      const total=document.getElementById('sub')?.textContent||'';
      window.open('https://wa.me');
    };
    cartEl.appendChild(waBtn);
  }
})();
