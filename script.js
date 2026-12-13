// Адрес веб-приложения Google Apps Script (вставьте после публикации). Пусто = тестовые товары.
const API='https://script.google.com/macros/s/AKfycby8QKhT6yQT1CCoB5M8J3nGCUrNb51NC88IQkWj3RK3D8-wCB9D5CYgt6WGEsZjggBBHA/exec';
const CV=4; // версия кэша: увеличьте, если меняется состав данных товара
// Контакты поддержки в профиле. login: Telegram-логин без @. Пустой login = кнопка не показывается.
// Чтобы добавить человека, скопируйте строку {name:'...',login:'...'} и поставьте запятую после предыдущей.
let SUPPORT=[
{name:'Администратор: магазин и техническая часть',login:''},
{name:'Товары и наличие',login:''}
];
let P=[[1,'Брелок акриловый','Брелки',350,5],[2,'Значок круглый','Значки',150,10],[3,'Набор стикеров','Стикеры',250,8],[4,'Мини-постер','Постеры',300,3],[5,'Набор карточек','Карточки',200,6],[6,'Мягкая игрушка','Игрушки',900,2]];
P.forEach((p,i)=>{p[5]=['Аниме','Игры','Фэнтези'][i%3];p[6]='';p[7]='';p[8]=''});
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch(_){return[]}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const $=i=>document.getElementById(i),c={},F=new Set(ls.get('liker_f2')),S=new Set(ls.get('liker_s'));let cat='Все',fan='',ready=false,curId=0,from='catalog',tg=window.Telegram?.WebApp;
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const sv=(d,k='ic')=>`<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I={cart:'<path d="M3 4h3l2.5 11h10L21 7H7"/><circle cx="10" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/>',bell:'<path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5z"/><path d="M10 20a2 2 0 0 0 4 0"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'};
const IC={'Брелки':'<circle cx="8" cy="7" r="4"/><path d="M11 10l8 8m-4-4l-2 2"/>','Значки':'<circle cx="12" cy="12" r="9"/><path d="M12 7l1.5 3.5H17l-3 2 1 4-3-2.5L9 16.5l1-4-3-2h3.5z"/>','Стикеры':'<path d="M4 4h16v10l-6 6H4zM20 14h-6v6"/>','Открытки':'<rect x="3" y="5" width="11" height="15" rx="2"/><path d="M10 3h10v15h-3"/>','x':'<rect x="4" y="6" width="16" height="13" rx="2"/><path d="M4 11h16"/>'};IC['Стикерпаки']=IC['Стикеры'];
const ph=(p,h)=>p[6]?`<img class="ph" style="height:${h}px" loading="lazy" decoding="async" src="${esc(p[6])}" alt="${esc(p[1])}">`:`<div class="pic" style="height:${h}px">Фото</div>`;
const key=p=>p[1]+'|'+p[2]+'|'+p[7];
let CS=ls.get('liker_c');
const snap=()=>Object.entries(c).map(([id,q])=>{const p=P.find(x=>x[0]==id);return p?[key(p),q]:null}).filter(Boolean);
function setP(np){const keep=CS.length?CS:snap();P=np;for(const k in c)delete c[k];for(const [k,q] of keep){const p=P.find(x=>key(x)==k);if(p&&p[4]>0)c[p[0]]=Math.min(q,p[4])}CS=[];for(const k of [...S]){const p=P.find(x=>key(x)==k);if(p&&p[4]>0)S.delete(k)}ls.set('liker_s',[...S])}
const note=t=>{try{tg.showAlert(t)}catch(_){alert(t)}};
const ask=async()=>{if(ls.get('liker_wa').length)return;await Promise.race([new Promise(r=>{try{tg.requestWriteAccess(a=>{if(a)ls.set('liker_wa',[1]);r()})}catch(_){r()}}),new Promise(r=>setTimeout(r,8000))])};
async function sub(p){if(!API){note('Тест: сервер не подключён.');return}
const u=tg?.initDataUnsafe?.user;if(!u||!tg.initData){note('Откройте магазин из Telegram, чтобы получать уведомления.');return}
await ask();
try{const r=JSON.parse(await(await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({act:'sub',id:p[0],name:p[1],initData:tg.initData})})).text());
if(r.ok){S.add(key(p));ls.set('liker_s',[...S]);draw();note('Готово: напишем в Telegram, когда товар появится.')}else note(r.error||'Не удалось подписаться')}catch(_){note('Нет связи с сервером')}}
let FESTS=[];
function fillFest(way){const sel=$('fest'),on=way=='На фестивале';sel.hidden=!on;
if(on){const cur=sel.value;sel.innerHTML=FESTS.length?FESTS.map(f=>`<option value="${esc(f.key)}">${esc(f.name)} · ${esc(f.date)}${f.time?' '+esc(f.time):''}</option>`).join(''):'<option value="">Фестивалей пока нет</option>';if(FESTS.some(f=>f.key==cur))sel.value=cur}
const f=FESTS.find(x=>x.key==sel.value);
$('hint').firstChild.textContent=on?(f?HINT[way]+' '+f.addr+(f.table?', стол '+f.table+'.':'. Номер стола сообщим дополнительно.'):'Ближайших фестивалей пока нет. Выберите другой способ.'):(HINT[way]||'')}
const free=w=>w=='Самовывоз'||w=='На фестивале';
const HINT={'Самовывоз':'Бесплатно: Москва, м. Бульвар Рокоссовского. Адрес сообщим в боте.','На фестивале':'Бронь: товар резервируется за вами, оплата и получение на ближайшем фестивале. Номер брони придёт в бот.','Яндекс Маркет':'Укажите пункт выдачи. Доставка по тарифу, платит покупатель.','СДЭК':'Укажите пункт выдачи. Доставка по тарифу, платит покупатель.'};
const ins=(a,b)=>(b[4]>0)-(a[4]>0);
const meta=p=>esc(p[2])+(p[7]?' · '+esc(p[7]):'');
const st=p=>p[4]>0?`<small class="ok"><i class="dot"></i>Осталось ${p[4]} шт.</small>`:'<small class="no">Нет в наличии</small>';
const buy=p=>c[p[0]]?`<div class="step"><button type="button" data-r="${p[0]}" aria-label="Убрать один">−</button><span>${c[p[0]]} в корзине</span><button type="button" data-a="${p[0]}" aria-label="Добавить один" ${c[p[0]]>=p[4]?'disabled':''}>+</button></div>`:p[4]>0?`<button type="button" data-a="${p[0]}">${sv(I.cart)}В корзину</button>`:S.has(key(p))?'<button type="button" class="off" disabled>✓ Сообщим о поступлении</button>':`<button type="button" class="off" data-n="${p[0]}">${sv(I.bell)}Сообщить о поступлении</button>`;
const fav=p=>{const y=F.has(key(p));return `<button type="button" class="off" data-f="${p[0]}">${sv(I.heart,'ic'+(y?' on':''))}${y?'В избранном':'В избранное'}</button>`};
const card=p=>`<div class="card"><div data-o="${p[0]}" class="lk">${ph(p,100)}<span>${esc(p[1])}</span><small>${meta(p)}</small></div><b>${p[3]} ₽</b>${st(p)}${buy(p)}${fav(p)}</div>`;
function similar(p){const sc=x=>(x[5]&&x[5]==p[5])*2+(x[2]==p[2]);const L=P.filter(x=>x[0]!=p[0]&&x[4]>0&&sc(x)>0).sort((a,b)=>sc(b)-sc(a)).slice(0,6);
return L.length?`<h2>Похожие товары</h2><div class="hs">${L.map(x=>`<div class="mini" data-o="${x[0]}">${ph(x,100)}<span>${esc(x[1])}</span><b>${x[3]} ₽</b></div>`).join('')}</div>`:''}
function home(){const cs=[...new Set(P.map(p=>p[2]))],fs=[...new Set(P.map(p=>p[5]).filter(Boolean))],u=n=>encodeURIComponent(n);
$('tiles').innerHTML=cs.map(n=>`<button type="button" class="tile" data-c="${esc(n)}" data-t="catalog">${sv(IC[n]||IC.x,'')}<img class="timg" loading="lazy" src="images/cat/${u(n)}.webp" alt="" hidden onload="this.hidden=false;this.previousElementSibling.style.display='none'" onerror="this.remove()">${esc(n)}</button>`).join('');
$('fans').innerHTML=fs.map(n=>`<button type="button" class="tile fan" data-g="${esc(n)}" data-t="catalog"><img class="timg" loading="lazy" src="images/fan/${u(n)}.webp" alt="" hidden onload="this.hidden=false" onerror="this.remove()">${esc(n)}</button>`).join('')}
function prof(){const u=tg?.initDataUnsafe?.user,nm=u?[u.first_name,u.last_name].filter(Boolean).join(' '):'Гость';
$('prof').innerHTML=`<h1>Профиль</h1><div class="me">${u?.photo_url?`<img class="av" src="${esc(u.photo_url)}" alt="">`:`<div class="av">${esc((nm||'?')[0])}</div>`}<div><b style="color:#f4f7f5;font-size:18px">${esc(nm)}</b><br><small>${u?.username?'@'+esc(u.username):'Telegram'}</small></div></div>
<div class="menu"><button type="button" class="off" disabled>Мои заказы · скоро</button><button type="button" class="off" data-t="fav">${sv(I.heart)}Избранное</button><button type="button" class="off" data-k="about">О магазине</button><p id="about" hidden>LIKER: мерч по любимым фандомам. Самовывоз: Москва, м. Бульвар Рокоссовского, бесплатно. Доставка: СДЭК или ЯМ, оплачивает покупатель.</p></div><h2>Поддержка</h2><div class="menu">${SUPPORT.some(x=>x.login)?SUPPORT.map((x,i)=>x.login?`<button type="button" class="off" data-s="${i}">${esc(x.name)}</button>`:'').join(''):'<p>Контакты поддержки скоро появятся.</p>'}</div>`}
function renderProd(){const p=P.find(x=>x[0]==curId);if(!p){tab('catalog');return}
$('prod').innerHTML=`<button type="button" class="off" data-t="${from}">← Назад</button><div style="margin-top:10px">${p[6]?`<img class="ph" style="height:300px" decoding="async" src="${esc(p[6])}" alt="${esc(p[1])}">`:'<div class="pic" style="height:300px">Фото</div>'}</div><h1>${esc(p[1])}</h1><b style="font-size:26px">${p[3]} ₽</b><p>${st(p)}</p>${buy(p)}<div style="height:8px"></div>${fav(p)}<h2>Описание</h2><p>${esc(p[8]||'Описание скоро появится.')}</p><p><small>Категория: ${esc(p[2])}${p[7]?'<br>Размер: '+esc(p[7]):''}</small></p>${p[5]?`<button type="button" class="off" style="width:100%" data-g="${esc(p[5])}" data-t="catalog">Фандом: ${esc(p[5])} →</button>`:''}${similar(p)}`}
function openProd(id){const v=[...document.querySelectorAll('section')].find(x=>!x.hidden)?.id;if(v&&v!='prod')from=v;curId=id;renderProd();tab('prod')}
function tab(t){for(const x of document.querySelectorAll('section'))x.hidden=x.id!=t;for(const b of document.querySelectorAll('nav button'))b.className=b.dataset.t==t?'on':'';scrollTo(0,0);try{t=='prod'?tg?.BackButton?.show():tg?.BackButton?.hide()}catch(_){}}
function draw(){
const n=Object.values(c).reduce((a,b)=>a+b,0);$('badge').textContent=n;$('badge').hidden=!n;const fc=P.filter(p=>F.has(key(p))).length;$('favn').textContent=fc;$('favn').hidden=!fc;
if(!ready){const k='<div class="card sk"><div class="pic"></div><i></i><i></i></div>'.repeat(4);$('list').innerHTML=k;$('pop').innerHTML=k;return}
ls.set('liker_c',snap());
$('cats').innerHTML=(fan?`<button type="button" data-g="">Фандом: ${esc(fan)} ✕</button>`:'')+[...new Set(['Все',...P.map(p=>p[2])])].map(x=>`<button type="button" class="${x==cat?'':'off'}" data-c="${esc(x)}">${esc(x)}</button>`).join('');
const s=$('q').value.toLowerCase(),only=$('onlyin').checked,so=$('sort').value;
const L=P.filter(p=>(cat=='Все'||p[2]==cat)&&(!fan||p[5]==fan)&&(p[1]+' '+p[5]+' '+p[2]+' '+p[8]).toLowerCase().includes(s)&&(!only||p[4]>0));
if(so=='a')L.sort((a,b)=>a[3]-b[3]);else if(so=='d')L.sort((a,b)=>b[3]-a[3]);else if(so=='n')L.sort((a,b)=>a[1].localeCompare(b[1],'ru'));
L.sort(ins);
$('list').innerHTML=L.map(card).join('')||'Ничего не найдено';
$('pop').innerHTML=[...P].sort(ins).slice(0,4).map(card).join('');
$('favs').innerHTML=P.filter(p=>F.has(key(p))).sort(ins).map(card).join('')||'Пока пусто. Отметьте товар сердечком.';
let sum=0,cnt=0;const way=$('way').value;fillFest(way);
const R=P.filter(p=>c[p[0]]>0).map(p=>{sum+=p[3]*c[p[0]];cnt+=c[p[0]];return `<div class="ci"><div class="th" data-o="${p[0]}">${ph(p,72)}</div><div class="in"><span>${esc(p[1])}</span><small>${meta(p)}</small><b>${p[3]} ₽</b>${buy(p)}</div><button type="button" class="x" data-x="${p[0]}" aria-label="Удалить">✕</button></div>`});
$('cart').innerHTML=R.length?R.join('')+`<div class="sum"><div><span>Товары (${cnt})</span><span>${sum} ₽</span></div><div><span>Доставка</span><span>${free(way)?'0 ₽':'по тарифу, платит покупатель'}</span></div><div class="tot"><span>Итого</span><span>${sum} ₽</span></div></div>`:'<p>Корзина пуста. Добавьте товар из каталога.</p>';
if(!$('prod').hidden)renderProd()}
document.addEventListener('click',e=>{const o=e.target.closest('[data-o]');if(o&&!e.target.closest('button')){openProd(o.dataset.o);return}
const d=e.target.closest('button')?.dataset||{};
if(d.k=='about'){$('about').hidden=!$('about').hidden;return}
if(d.s!==undefined){const l='https://t.me/'+String(SUPPORT[d.s].login).trim().replace(/^(https?:\/\/)?(t\.me\/)?@?/,'');tg?.openTelegramLink?tg.openTelegramLink(l):open(l);return}
if(d.t){tab(d.t);if(d.c!==undefined){cat=d.c;fan='';$('q').value=''}if(d.g!==undefined){fan=d.g;cat='Все';$('q').value=''}if(d.fl)$('flt').hidden=false}
else if(d.g!==undefined)fan=d.g;
else if(d.fl)$('flt').hidden=!$('flt').hidden;
else if(d.n){sub(P.find(p=>p[0]==d.n));return}
else if(d.f){const p=P.find(x=>x[0]==d.f),k=key(p),was=F.has(k);was?F.delete(k):F.add(k);ls.set('liker_f2',[...F]);if(!was&&p[4]<=0&&!S.has(k))sub(p)}
else if(d.c)cat=d.c;
else if(d.x)delete c[d.x];
else if(d.a){const p=P.find(p=>p[0]==d.a);c[d.a]=Math.min((c[d.a]||0)+1,p[4])}
else if(d.r){c[d.r]--;if(c[d.r]<1)delete c[d.r]}
else return;
$('msg').textContent='';draw()});
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault()));
$('q').oninput=draw;$('onlyin').onchange=$('sort').onchange=draw;
$('hq').onkeydown=e=>{if(e.key=='Enter'){$('q').value=$('hq').value;cat='Все';fan='';tab('catalog');draw()}};
$('fest').onchange=draw;
$('way').onchange=()=>{const x=!free($('way').value);$('ad').hidden=!x;$('ad').required=x;draw()};
const normPhone=v=>{let d=String(v).replace(/\D/g,'');if(d.length==11&&(d[0]=='7'||d[0]=='8'))d=d.slice(1);return d.length==10?'+7'+d:''};
$('ph').oninput=e=>{let d=e.target.value.replace(/\D/g,'');if(d[0]=='7'||d[0]=='8')d=d.slice(1);d=d.slice(0,10);let s='+7';if(d.length)s+=' ('+d.slice(0,3);if(d.length>=3)s+=')';if(d.length>3)s+=' '+d.slice(3,6);if(d.length>6)s+='-'+d.slice(6,8);if(d.length>8)s+='-'+d.slice(8,10);e.target.value=d.length?s:''};
let sending=false,oid='';
$('f').onsubmit=async e=>{e.preventDefault();if(sending)return;const M=t=>$('msg').textContent=t;
const items=P.filter(p=>c[p[0]]>0).map(p=>({id:p[0],qty:c[p[0]],name:p[1]}));
if(!items.length){M('Сначала добавьте товар в корзину.');return}
if($('way').value=='На фестивале'&&!$('fest').value){M('Ближайших фестивалей пока нет. Выберите другой способ получения.');return}
const phone=normPhone($('ph').value);if(!phone){M('Введите российский номер: +7 (XXX) XXX-XX-XX');return}
if(!API){M('Тест: сервер не подключён.');return}
if(!tg?.initData){M('Откройте магазин из Telegram, чтобы оформить заказ.');return}
sending=true;$('go').disabled=true;oid=oid||Date.now().toString(36)+Math.random().toString(36).slice(2,8);
try{await ask();M('Отправляем...');
const body={name:$('nm').value.trim(),phone,way:$('way').value,fest:$('fest').value,addr:$('ad').value.trim(),items,oid,initData:tg.initData};
const t=await(await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body)})).text();let r;try{r=JSON.parse(t)}catch(_){throw new Error('ответ сервера: '+t.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,150))}
oid='';
if(r.ok){M((r.booking?'Бронь №':'Заказ №')+r.id+(r.booking?' оформлена! Подробности пришлём в бот.':' принят! Мы свяжемся с вами.'));for(const k in c)delete c[k]}
else M(r.error||'Ошибка заказа');
await load()}catch(x){M('Нет связи с сервером: '+x.message)}
finally{sending=false;$('go').disabled=false}};
const map=r=>r.map(x=>[x.id,x.name,x.cat,x.price,x.stock,x.fandom||'',(x.photo&&!/^(https?:)?\/\//.test(x.photo)&&!String(x.photo).startsWith('images/')?'images/'+x.photo:x.photo||''),(x.size&&x.size!='-'?x.size:''),x.desc||'']);
async function load(){
if(!API){setP(P);ready=true;home();draw();prof();return}
if(!ready)try{const k=JSON.parse(localStorage.getItem('liker_p3')||'null');if(k&&k.v==CV){FESTS=k.f||[];setP(k.p);ready=true;home();draw()}}catch(_){}
try{const r=await(await fetch(API)).json();const arr=Array.isArray(r)?r:r.products;if(!Array.isArray(arr))throw new Error(r.error||'неверный ответ');if(r.contacts)SUPPORT=r.contacts;FESTS=r.fests||[];setP(map(arr));ready=true;try{localStorage.setItem('liker_p3',JSON.stringify({v:CV,p:P,f:FESTS}))}catch(_){}}
catch(e){if(!ready){$('list').innerHTML=$('pop').innerHTML='Не удалось загрузить товары: '+esc(e.message);return}}
home();draw();prof()}
try{tg?.BackButton?.onClick(()=>tab(from))}catch(_){}
try{tg?.ready();tg?.expand();tg?.setBackgroundColor?.('#12151c');tg?.setHeaderColor?.('#12151c')}catch(_){}
draw();prof();load();
