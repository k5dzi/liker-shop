// Адрес веб-приложения Google Apps Script (вставьте после публикации). Пусто = тестовые товары.
const API='https://script.googleusercontent.com/macros/echo?user_content_key=AUkAhnRW1aPwhJUUOCBuBIR93lH15dlThA4NBdKO_4wv5DHSWx82sn1p2S6rab1beTknMydmwoGIikZsIR3enOYE-rjT0P0LqNgZoijMsvD7i5XWQdfxR4TwK41NgPlwJHgYtkXC8RRX-T7VkRC4Iig_BKl9y08Ca80ak6ZGL5l2T3Fx4GNrgAsJgfHyQ2CvHzJn7GdHDQHUAtBfXEvjQTmHwhmndE7MiMs3KhgnFGjG8BSLU_8V3rl4-30hcKhMqLQKazhYGx90XPODhlQX8e41qt_ypSwZ7w&lib=MwKvvzJTg0GABeQTzNadNpO4p2C8erJv4';
let P=[[1,'Брелок акриловый','Брелки',350,5],[2,'Значок круглый','Значки',150,10],[3,'Набор стикеров','Стикеры',250,8],[4,'Мини-постер','Постеры',300,3],[5,'Набор карточек','Карточки',200,6],[6,'Мягкая игрушка','Игрушки',900,2]];
P.forEach((p,i)=>p.push(['Аниме','Игры','Фэнтези'][i%3]));
const $=i=>document.getElementById(i),c={};let cat='Все';const F=new Set();
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const IC={'Брелки':'<circle cx="8" cy="7" r="4"/><path d="M11 10l8 8m-4-4l-2 2"/>','Значки':'<circle cx="12" cy="12" r="9"/><path d="M12 7l1.5 3.5H17l-3 2 1 4-3-2.5L9 16.5l1-4-3-2h3.5z"/>','Стикеры':'<path d="M4 4h16v10l-6 6H4zM20 14h-6v6"/>','Открытки':'<rect x="3" y="5" width="11" height="15" rx="2"/><path d="M10 3h10v15h-3"/>','x':'<rect x="4" y="6" width="16" height="13" rx="2"/><path d="M4 11h16"/>'};IC['Стикерпаки']=IC['Стикеры'];
function home(){const cs=[...new Set(P.map(p=>p[2]))],fs=[...new Set(P.map(p=>p[5]).filter(Boolean))];
$('tiles').innerHTML=cs.map(n=>`<button type="button" class="tile" data-c="${esc(n)}" data-t="catalog"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]||IC.x}</svg>${esc(n)}</button>`).join('');
$('fans').innerHTML=fs.map(n=>`<button type="button" class="off" data-c="${esc(n)}" data-t="catalog">${esc(n)}</button>`).join('')}
const card=p=>`<div class="card"><div data-o="${p[0]}" style="cursor:pointer;display:flex;flex-direction:column;gap:6px">${p[6]?`<img class="ph" src="${p[6]}" alt="${esc(p[1])}">`:'<div class="pic">Фото</div>'}${esc(p[1])}<small>${esc(p[2])}${p[7]?' · '+esc(p[7]):''}</small></div><b>${p[3]} ₽</b><small>${p[4]>0?'В наличии: '+p[4]:'Нет в наличии'}</small>${c[p[0]]?`<div style="display:flex;align-items:center;justify-content:space-between;gap:4px"><button type="button" data-r="${p[0]}" aria-label="Убрать один">−</button><small>${c[p[0]]} в корзине</small><button type="button" data-a="${p[0]}" aria-label="Добавить один" ${c[p[0]]>=p[4]?'disabled style="opacity:.4"':''}>+</button></div>`:`<button type="button" data-a="${p[0]}" ${p[4]>0?'':'disabled style="opacity:.4"'}>${p[4]>0?'В корзину':'Нет в наличии'}</button>`}<button type="button" class="off" data-f="${p[0]}">${F.has(''+p[0])?'♥ Убрать':'♡ В избранное'}</button></div>`;
let curId=0,from='catalog';
const buy=p=>(c[p[0]]?`<div style="display:flex;align-items:center;justify-content:space-between;gap:4px"><button type="button" data-r="${p[0]}" aria-label="Убрать один">−</button><small>${c[p[0]]} в корзине</small><button type="button" data-a="${p[0]}" aria-label="Добавить один" ${c[p[0]]>=p[4]?'disabled style="opacity:.4"':''}>+</button></div>`:`<button type="button" style="width:100%" data-a="${p[0]}" ${p[4]>0?'':'disabled style="opacity:.4"'}>${p[4]>0?'В корзину':'Нет в наличии'}</button>`)+`<button type="button" class="off" style="width:100%;margin-top:8px" data-f="${p[0]}">${F.has(''+p[0])?'♥ Убрать из избранного':'♡ В избранное'}</button>`;
function renderProd(){const p=P.find(x=>x[0]==curId);if(!p){tab('catalog');return}
$('prod').innerHTML=`<button type="button" class="off" data-t="${from}">← Назад</button>${p[6]?`<img class="ph" style="height:300px;margin-top:10px" src="${esc(p[6])}" alt="${esc(p[1])}">`:'<div class="pic" style="height:300px;margin-top:10px">Фото</div>'}<h1>${esc(p[1])}</h1><b style="font-size:24px">${p[3]} ₽</b><p>${p[4]>0?'В наличии: '+p[4]:'Нет в наличии'}</p>${buy(p)}<h2>Описание</h2><p>${esc(p[8]||'Описание скоро появится.')}</p><p>Категория: ${esc(p[2])}${p[7]?'<br>Размер: '+esc(p[7]):''}</p>${p[5]?`<button type="button" class="off" style="width:100%" data-c="${esc(p[5])}" data-t="catalog">Фандом: ${esc(p[5])} →</button>`:''}`}
function openProd(id){from=[...document.querySelectorAll('section')].find(x=>!x.hidden&&x.id!='prod')?.id||'catalog';curId=id;renderProd();tab('prod')}
function tab(t){for(const x of document.querySelectorAll('section'))x.hidden=x.id!=t;for(const b of document.querySelectorAll('nav button'))b.className=b.dataset.t==t?'on':'';scrollTo(0,0)}
function draw(){
$('cats').innerHTML=[...new Set(['Все',...P.map(p=>p[2]),cat])].map(x=>`<button type="button" class="${x==cat?'':'off'}" data-c="${esc(x)}">${esc(x)}</button>`).join('');
const s=$('q').value.toLowerCase(),L=P.filter(p=>(cat=='Все'||p[2]==cat||p[5]==cat)&&(p[1]+' '+p[5]).toLowerCase().includes(s));
$('list').innerHTML=L.map(card).join('')||'Ничего не найдено';
$('pop').innerHTML=P.slice(0,4).map(card).join('');
$('favs').innerHTML=P.filter(p=>F.has(''+p[0])).map(card).join('')||'Пока пусто. Отметьте товар в каталоге.';
let sum=0;const R=P.filter(p=>c[p[0]]).map(p=>{sum+=p[3]*c[p[0]];return `<div class="row"><span style="flex:1">${esc(p[1])}<br><small>${esc(p[2])}${p[7]?' · '+esc(p[7]):''}</small></span><button type="button" class="off" data-r="${p[0]}" aria-label="Убрать один">−</button>${c[p[0]]}<button type="button" class="off" data-a="${p[0]}" aria-label="Добавить один">+</button></div>`});
const n=Object.values(c).reduce((a,b)=>a+b,0);$('badge').textContent=n;$('badge').hidden=!n;$('favn').textContent=F.size;$('favn').hidden=!F.size;
if(!$('prod').hidden)renderProd();
$('cart').innerHTML=R.length?R.join('')+`<h2>Товары: ${sum} ₽</h2>`:'<p>Корзина пуста. Добавьте товар из каталога.</p>';}
document.addEventListener('click',e=>{const o=e.target.closest('[data-o]');if(o&&!e.target.closest('button')){openProd(o.dataset.o);return}const d=e.target.closest('button')?.dataset||{};if(d.t){tab(d.t);if(d.c){cat=d.c;$('q').value=''}}else if(d.f)F.has(d.f)?F.delete(d.f):F.add(d.f);else if(d.c)cat=d.c;else if(d.a){const p=P.find(p=>p[0]==d.a);c[d.a]=Math.min((c[d.a]||0)+1,p[4])}else if(d.r)c[d.r]--;else return;$('msg').textContent='';draw()});
$('q').oninput=draw;$('hq').onkeydown=e=>{if(e.key=='Enter'){$('q').value=$('hq').value;cat='Все';tab('catalog');draw()}};$('way').onchange=()=>{const x=$('way').value!='p';$('ad').hidden=!x;$('ad').required=x};
$('f').onsubmit=async e=>{e.preventDefault();const items=P.filter(p=>c[p[0]]>0).map(p=>({id:p[0],qty:c[p[0]],name:p[1]}));
if(!items.length){$('msg').textContent='Сначала добавьте товар в корзину.';return}
if(!API){$('msg').textContent='Тест: сервер не подключён.';return}
const u=window.Telegram?.WebApp?.initDataUnsafe?.user||{};
const body={name:$('nm').value,phone:$('ph').value,way:$('way').value,addr:$('ad').value,items,tg:u.id||'',user:u.username||''};
$('msg').textContent='Отправляем...';
try{const r=await(await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body)})).json();
$('msg').textContent=r.ok?'Заказ №'+r.id+' принят! Мы свяжемся с вами.':(r.error||'Ошибка заказа');
if(r.ok){for(const k in c)delete c[k];await load()}}catch(x){$('msg').textContent='Нет связи с сервером. Попробуйте ещё раз.'}};
async function load(){if(API){try{const r=await(await fetch(API)).json();if(!Array.isArray(r))throw new Error(r.error);P=r.map(x=>[x.id,x.name,x.cat,x.price,x.stock,x.fandom||'',x.photo||'',x.size||'',x.desc||''])}catch(e){$('msg').textContent='Не удалось загрузить товары: '+e.message}}home();draw()}
if(!API)home();window.Telegram?.WebApp?.ready();window.Telegram?.WebApp?.expand();load();
