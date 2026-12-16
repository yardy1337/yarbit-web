'use strict';
const $=id=>document.getElementById(id)
const esc=x=>String(x??'').replace(/[<>"'&]/g,s=>'&#'+s.charCodeAt(0)+';')
const icon=(n,s=19)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`
const btn=(a,t,n='',c='btn',title=t)=>`<button type="button" class="${c}" data-action="${esc(a)}" aria-label="${esc(title)}" title="${esc(title)}">${n?icon(n):''}${esc(t)}</button>`
const options=(a,v)=>a.map(x=>`<option ${v===x?'selected':''}>${esc(x)}</option>`).join('')
const days=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const human=(v,opt={day:'numeric',month:'long'})=>new Date(v+'T12:00:00').toLocaleDateString('ru-RU',opt)
const money=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽'
const stages=['Новая','Контакт','Горячий лид','Переговоры','Предложение','В работе','Оплачено','Отказ']
const colors=['#a4c6ff','#c6b6ff','#f6af88','#eccc94','#edd6fb','#9cdde0','#97dbb8','#ef969a']
const nav=[['Обзор','layout-grid','Обзор продаж'],['Компании','building-2'],['Диалоги','message-circle'],['Задачи','list-checks'],['Журнал','activity'],['Настройки','settings-2'],['Профиль','user-round']]
const brand='<div class="brand"><img alt="" src="assets/logo.svg">Yarbit</div>'
const uid=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
const emptyLead=()=>({id:uid(),name:'',kind:'Строительство домов',phone:'',tg:'',website:'',city:'',created:days(),service:'Автоматизация',stage:'Новая',paid:'',amount:0,notes:'',draft:'',due:'',task:'',archived:false,messages:[]})
function demoData(){
 const names=['СеверСтрой','Архитектура Плюс','Гранит Групп','ДомПроект','Студия Линия','Окна Профи','Вектор','Кедр','Мастерская форм','Дом на холме','Лес и камень','Контур дома','Модуль','Основа','Каркас','Форма','Высота','Сфера','Атлас','Маяк','Горизонт','Стандарт']
 const sectors=['Строительство домов','Проектирование','Отделка помещений','Строительство домов','Дизайн интерьера','Установка окон']
 const citiesList=['Казань','Санкт-Петербург','Краснодар','Екатеринбург','Тюмень','Москва','Воронеж','Уфа','Пермь','Брянск','Самара','Челябинск','Новосибирск','Красноярск','Ростов-на-Дону']
 const groups=['Новая','Переговоры','В работе','Горячий лид','Контакт','Предложение']
 const counts=[1,3,2,4,3,2,4,6,5,3,2,4,3,6,5,4,6,8,7,5,4,3,4,6,5,7,9,6,4,7]
 const dates=counts.flatMap((n,i)=>Array(n).fill(days(i-29))).reverse()
 let clients=Array.from({length:129},(_,i)=>{
 const num=Math.floor(i/names.length),city=citiesList[i%15],name=names[i%names.length]+(num?' · '+city:'')
 const x={...emptyLead(),name,city,kind:sectors[i%6],created:dates[i]||days(-32),stage:i<6?groups[i]:i%10<5?'Новая':i%10<7?'Контакт':i%10===7?'Предложение':i%10===8?'Переговоры':'В работе',service:['Автоматизация','Сайт','CRM'][i%3]}
 if(i>=122&&i<=128){
  x.stage='Оплачено';x.amount=[42000,32500,63827,25000,49000,38000,37000][i-122];x.paid=days(-[0,2,5,9,15,20,25][i-122]);x.created=days(-30-i%9)
 }
 if(i<5){
  x.task=['Согласовать смету','Отправить предложение','Уточнить сроки проекта','Обсудить интеграцию','Подготовить макет'][i]
  x.due=days(Math.max(0,i-2))
 }
 if(i>0&&i<5)x.messages=[{mine:true,body:'Здравствуйте! Как сейчас обрабатываете заявки?',time:days()},{mine:false,body:['','Ведём в таблице. Можно связать её с сайтом?','Нужно обсудить сроки.','Хотим автоматизировать расчёт смет.','Получаем заявки из нескольких каналов.'][i],time:days()}]
 return x
 })
 return {clients,logs:['Подготовлены демонстрационные данные'],profile:{name:'Алексей',role:'Веб-разработка'}}
}
const prefix='yarbit.web.v1:'+location.pathname.replace(/index\.html$/,'')
let demo=localStorage.getItem(prefix+'mode')!=='work'
const key=()=>prefix+(demo?'demo':'work')
function load(){
 const raw=localStorage.getItem(key())
 if(raw)return JSON.parse(raw)
 return demo?demoData():{clients:[],logs:[],profile:{name:'Алексей',role:'Веб-разработка'}}
}
let db=load(),page=0,filter='Все этапы',query='',period=30,metric='Новые компании',limit=30,taskFilter='Все',toastTimer
let saved=localStorage.getItem(key())
function persist(message){
 if(saved!==localStorage.getItem(key())){location.reload();throw Error('База изменена в другой вкладке.')}
 if(message)db.logs.unshift(new Date().toLocaleString('ru-RU')+' · '+message)
 db.logs=db.logs.slice(0,400)
 try{const json=JSON.stringify(db);localStorage.setItem(key(),json);saved=json}
 catch{db=load();throw Error('Не удалось сохранить данные. Проверьте свободное место в браузере.')}
}
function inform(msg){
 if($('modal').open){$('err').textContent=msg;return}
 $('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('toast').hidden=true,3500)
}
function navigate(i,f='Все этапы'){
 page=i;filter=f;query='';limit=30;taskFilter='Все';$('modal').close();render();window.scrollTo(0,0)
}
function changeMode(){
 demo=!demo;localStorage.setItem(prefix+'mode',demo?'demo':'work')
 saved=localStorage.getItem(key());db=load();navigate(0)
 inform(demo?'Открыта демобаза':'Рабочая база · данные сохраняются в этом браузере')
}
const live=()=>db.clients.filter(x=>!x.archived)
const recentPaid=()=>live().filter(x=>x.stage==='Оплачено'&&x.paid>=days(-29)&&x.paid<=days())
const tasks=()=>live().filter(x=>x.task).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'))
const todayTasks=()=>tasks().filter(x=>x.due&&x.due<=days())
const find=id=>db.clients.find(x=>x.id===id)
const avatar=()=>db.profile.photo?'<img class="round portrait" alt="" src="'+esc(db.profile.photo)+'">':'<span class="avatar round gold line" style="justify-content:center">'+esc(db.profile.name[0].toUpperCase())+'</span>'
function render(){
 const count=todayTasks().length
 const navItem=i=>`<button title="${nav[i][0]}" aria-label="${nav[i][0]}" data-action="go:${i}" class="${page===i?'active':''}">${icon(nav[i][1],21)}<span class="label">${nav[i][0]}</span>${i===3&&count?'<span class="badge desktop">'+count+'</span>':''}</button>`
 $('rail').innerHTML=brand+[0,1,2,3,4].map(navItem).join('')+`<div class="bottom">${navItem(5)}<button class="account" data-action="go:6" title="Профиль">${avatar()}<div>${esc(db.profile.name)}<small class="clip">${esc(db.profile.role)}</small></div>${icon('chevron-right',16)}</button></div>`
 $('dock').innerHTML=[0,1,2,3,4].map(navItem).join('')
 const title=nav[page][2]||nav[page][0]
 document.title='Yarbit · '+title
 const sub=['Сегодня, '+human(days(),{day:'numeric',month:'long',year:'numeric'}),live().length+' в базе','Локальная история и черновики','На сегодня и ранее · '+count,'История действий','Данные и перенос базы',db.profile.role][page]
 const menu=btn('due','','bell','btn round '+(count?'circle':''),'Задачи на сегодня')+btn('go:5','','sliders-horizontal','btn round','Настройки')+`<button data-action="go:6" title="Профиль">${avatar()}</button>`
 const mode=btn('mode',demo?'Демо':'Моя база','','demo')
 $('head').innerHTML=`<div class="row mobile">${brand}<div class="line">${menu}</div></div><div class="heading"><div><h1>${title}</h1><p>${esc(sub)}</p></div><div class="tools desktop">${mode}${menu}</div><div class="mobile">${mode}</div></div>`
 $('view').innerHTML=[dashboard,companies,conversations,tasksView,logView,settings,profile][page]()
 if(page===1)listCompanies()
 if(page===0)draw()
}
const filtered=(arr,v)=>arr.filter(x=>x.stage===v)
function points(values,w,h,max){
 let coords=values.map((v,i)=>[i*w/(values.length-1),h-v*h/max])
 let d='M'+coords[0].join(',')
 for(let i=1;i<coords.length;i++){
  const [x,y]=coords[i],[x0,y0]=coords[i-1],m=(x0+x)/2
  d+=' C'+[m,y0,m,y,x,y].join(' ')
 }
 return {d,coords}
}
function spark(values,id,color){
 const {d}=points(values,110,40,Math.max(1,...values))
 return `<svg viewBox="-1 -4 112 46" class="mini"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".25"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d} L110,40 H0 Z" fill="url(#${id})"/><path d="${d}" stroke="${color}" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`
}
const series=(rows,field,n,sum=false)=>Array.from({length:n},(_,i)=>days(i+1-n)).map(day=>rows.reduce((v,x)=>v+(x[field]===day?(sum?Number(x.amount):1):0),0))
function dashboard(){
 const rows=live(),paid=recentPaid(),done=paid.reduce((v,x)=>v+x.amount,0)
 const stat=(action,cls,label,ico,v,sub,s='')=>`<button class="panel metric ${cls}" data-action="${action}"><div class="row"><h3>${icon(ico)}${label}</h3>${icon('arrow-up-right',19)}</div><span class="value">${v}</span><small>${sub}</small>${s}</button>`
 const parts=[['Новые',[0]],['На связи',[1,2]],['Переговоры',[3,4]],['В работе',[5]],['Оплачено',[6]]]
 const totals=parts.map(([,a])=>rows.filter(x=>a.includes(stages.indexOf(x.stage))).length)
 const bars=parts.map(([name],i)=>`<button class="bar" data-action="group:${i}"><div class="row"><span>${name}</span><b>${totals[i]}</b></div><div class="track"><div style="width:${100*totals[i]/Math.max(...totals,1)}%;background:${['#f5d6a9','#dfb788','#bd926c','#99745d','#82b8a2'][i]}"></div></div></button>`).join('')
 const recent=rows.slice().sort((a,b)=>b.created.localeCompare(a.created)).slice(0,5)
 return `<div class="grid"><section class="stats">
 ${stat('paid','income','Доходы','wallet',money(done),'За 30 дней')}
 ${stat('go:1','','В базе','building-2',rows.length,'Всего компаний',spark(series(rows,'created',12),'leads','#f2ca97'))}
 ${stat('paid','','Оплачено','circle-check',paid.length,'Сделок за 30 дней',spark(series(paid,'paid',12),'payments','#99dabe'))}
 </section>
 <section class="middle"><article class="panel"><div class="chartHead"><h2>Динамика</h2><div class="cluster"><select id="measure" aria-label="Показатель">${options(['Новые компании','Доходы','Оплачено'],metric)}</select><div class="seg">${[7,14,30].map(n=>btn('period:'+n,n+' дн.','',n===period?'active':'')).join('')}</div></div></div><div class="chartBox" id="chart"></div></article>
 <article class="panel funnel"><div class="row"><h2>Воронка продаж</h2>${btn('go:1','В базу','arrow-up-right','link')}</div>${bars}</article></section>
 <section class="lower"><article class="panel"><div class="row"><h2>Последние компании</h2>${btn('new','Компания','plus','link')}</div>${recent.map(x=>company(x,true)).join('')||empty('Добавьте первую компанию','new','Добавить')}</article>
 <article class="panel"><div class="row"><h2>Задачи на сегодня</h2>${btn('go:3','Все','arrow-up-right','link')}</div>${todayTasks().slice(0,4).map(task).join('')||empty('На сегодня задач нет','addTask','Добавить задачу')}</article></section></div>`
}
function draw(){
 const el=$('chart');if(!el)return
 const w=el.clientWidth,h=el.clientHeight-32,arr=series(live(),metric==='Новые компании'?'created':'paid',period,metric==='Доходы')
 const max=Math.ceil(Math.max(4,...arr)/4)*4
 const left=metric==='Доходы'?54:25,width=w-left-14
 const {d,coords}=points(arr,width,h-5,max)
 const ticks=Math.min(w<440?5:7,period)
 const grid=Array.from({length:5},(_,i)=>{
  let y=(h-5)*i/4,v=max*(4-i)/4
  return `<text x="-10" y="${y+4}" text-anchor="end">${v>=1000?Math.round(v/100)/10+'к':v}</text><path d="M0 ${y}H${width}" stroke="#ffffff1c"/>`
 }).join('')
 const labels=Array.from({length:ticks},(_,i)=>{
  const j=Math.round(i*(period-1)/(ticks-1))
  return `<text x="${coords[j][0]}" y="${h+20}" text-anchor="${i===ticks-1?'end':i?'middle':'start'}">${days(j-period+1).slice(5).split('-').reverse().join('.')}</text>`
 }).join('')
 el.innerHTML=`<svg role="img" aria-label="${metric} за ${period} дней"><defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#f4c38e" stop-opacity=".29"/><stop offset="1" stop-color="#f4c38e" stop-opacity="0.015"/></linearGradient></defs><g transform="translate(${left},6)">${grid+labels}<path d="${d} L${width},${h-5} H0Z" fill="url(#fill)"/><path d="${d}" stroke="#ffdaad" stroke-width="2.4" fill="none" stroke-linecap="round"/>${coords.map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="${period===30?2.3:3.5}" fill="#ffdfb1"/>`).join('')}<circle id="spot" r="5" fill="#ffdfb1" stroke="#18181a" stroke-width="2" opacity="0"/></g></svg><div class="tip" hidden></div>`
 const tip=el.querySelector('.tip')
 el.onpointermove=el.onpointerdown=e=>{
  const j=Math.max(0,Math.min(period-1,Math.round((e.clientX-el.getBoundingClientRect().left-left)/width*(period-1))))
  const [x,y]=coords[j]
  tip.hidden=false;tip.textContent=human(days(j-period+1))+' · '+(metric==='Доходы'?money(arr[j]):arr[j])
  tip.style.left=Math.max(tip.offsetWidth/2,Math.min(w-tip.offsetWidth/2,left+x))+'px';tip.style.top=(y<34?y+18:y-34)+'px'
  $('spot').setAttribute('cx',x);$('spot').setAttribute('cy',y);$('spot').setAttribute('opacity',1)
 }
 el.onpointerleave=()=>{tip.hidden=true;$('spot').setAttribute('opacity',0)}
}
function empty(text,action,label){return '<div class="empty">'+esc(text)+(action?btn(action,label,'plus','btn gold'):'')+'</div>'}
function company(x,compact=false){
 const name=`<span class="line"><span class="symbol">${esc(x.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase())}</span><span class="grow"><span class="clip">${esc(x.name)}</span><small class="clip">${esc([x.city,compact?x.kind:''].filter(Boolean).join(' · ')||'Город не указан')}</small></span></span>`
 const status=`<span><span class="status" style="color:${colors[stages.indexOf(x.stage)]}">${esc(x.stage)}</span></span>`
 return `<button class="item ${compact?'':'company'}" data-action="edit:${esc(x.id)}">${compact?'<span class="grow">'+name+'</span>':name+'<span class="clip muted">'+esc(x.kind)+'</span><span class="clip">'+esc(x.phone||x.tg||'—')+'</span>'}${status}${compact?'':icon('chevron-right',16)}</button>`
}
function companies(){
 return `<div class="stack"><div class="toolbar"><div class="search">${icon('search',17)}<input type="search" id="find" aria-label="Поиск по базе" placeholder="Поиск по базе" value="${esc(query)}"></div><select id="filter" aria-label="Этап">${options([...new Set(['Все этапы',...stages,'Архив',filter])],filter)}</select>${btn('import','Импорт','upload')}${btn('prospect','Поиск в 2ГИС','search')}${btn('new','Компания','plus','btn gold')}</div><article class="panel"><div class="tableHead"><span>Компания</span><span>Направление</span><span>Контакт</span><span>Этап</span></div><div id="rows"></div></article></div>`
}
function listCompanies(){
 const result=db.clients.filter(x=>{
  if(x.archived!==(filter==='Архив'))return false
  if(filter==='Оплачено за 30 дней'){if(x.stage!=='Оплачено'||x.paid<days(-29)||x.paid>days())return false}
  else if(filter==='На связи'){if(![stages[1],stages[2]].includes(x.stage))return false}
  else if(filter==='Переговоры и предложения'){if(![stages[3],stages[4]].includes(x.stage))return false}
  else if(stages.includes(filter)&&filter!==x.stage)return false
  return [x.name,x.phone,x.tg,x.kind,x.city,x.service].join(' ').toLowerCase().includes(query.trim().toLowerCase())||Boolean(digits(query)&&digits(x.phone).includes(digits(query)))
 })
 $('rows').innerHTML=result.slice(0,limit).map(x=>company(x)).join('')+(result.length>limit?btn('more','Показать ещё · '+(result.length-limit),'chevron-down'):'')||empty('По этим условиям компаний нет','new','Новая компания')
}
function task(x){
 const when=x.due===days()?'Сегодня':x.due?human(x.due):'Без срока'
 return `<div class="task">${btn('done:'+x.id,'','check','tick','Выполнено')}<button class="item grow" data-action="edit:${esc(x.id)}"><span class="grow"><span class="clip">${esc(x.task)}</span><small class="clip">${esc(x.name)}</small></span><small style="color:${x.due&&x.due<days()?'var(--red)':'var(--gold)'}">${when}</small></button></div>`
}
function tasksView(){
 let items=taskFilter==='Все'?tasks():todayTasks()
 return `<article class="panel"><div class="row blockHead"><div class="seg">${['Все','На сегодня'].map(v=>btn('taskFilter:'+v,v,'',v===taskFilter?'active':'')).join('')}</div>${btn('addTask','Задача','plus','btn gold')}</div>${items.map(task).join('')||empty('Задач пока нет')}</article>`
}
function conversations(){
 return '<article class="panel"><div class="row blockHead"><h2>Переписка</h2>'+btn('chooseChat','Диалог','plus','btn gold')+'</div>'+ (live().filter(x=>x.messages.length||x.draft).map(x=>`<button class="item" data-action="chat:${esc(x.id)}"><span class="symbol">${icon('message-circle')}</span><span class="grow"><span class="clip">${esc(x.name)}</span><small class="clip">${esc(x.messages.at(-1)?.body||x.draft)}</small></span>${icon('chevron-right')}</button>`).join('')||empty('Здесь будут черновики и сохранённые реплики'))+'</article>'
}
function logView(){return '<article class="panel">'+(db.logs.map(x=>'<div class="item wrap">'+icon('activity')+esc(x)+'</div>').join('')||empty('Событий пока нет'))+'</article>'}
function settings(){return `<section class="stack"><article class="panel stack"><h2>${demo?'Демонстрационная база':'Рабочая база'}</h2><p class="muted">Данные хранятся в этом браузере. Для переноса на другое устройство сохраните резервную копию. При очистке данных сайта локальная база удалится.</p><div class="cluster">${btn('switch',demo?'Перейти в рабочую базу':'Открыть демо','database','btn gold')}${btn('go:6','Профиль','user-round')}</div></article><article class="panel stack"><h2>Перенос данных</h2><div class="cluster">${btn('import','Импорт JSON или CSV','upload')}${btn('backup','Скачать JSON','file-json')}${btn('csv','Экспорт CSV','file-spreadsheet')}</div><p class="muted">Поддерживаются резервные копии Yarbit и CSV из настольной версии. В CSV нет переписки. Копии могут содержать персональные данные, храните их приватно.</p></article><article class="panel stack"><h2>Интеграции</h2><p class="muted">Поиск открывает 2ГИС. Диалоги хранятся локально. Отправка через Telegram выполняется в самом мессенджере.</p><div>${btn('prospect','Поиск в 2ГИС','search')}</div></article></section>`}
function profile(){
 const paid=recentPaid()
 return `<article class="panel stack"><div class="line">${avatar()}<div class="grow"><h2 class="clip">${esc(db.profile.name)}</h2><p class="muted clip">${esc(db.profile.role)}</p></div>${btn('photo','','upload','btn round','Загрузить фото')}${btn('profile','','pencil','btn round','Редактировать')}</div><h3>За последние 30 дней</h3><div class="split"><div>Оплачено сделок<h2>${paid.length}</h2></div><div>Доходы<h2>${money(paid.reduce((s,x)=>s+x.amount,0))}</h2></div></div><div>${btn('paid','Открыть оплаты','arrow-up-right')}</div></article>`
}
const field=(key,title,val='',type='text',extra='')=>`<label>${title}<input name="${key}" type="${type}" value="${esc(val)}" ${extra}></label>`
const area=(key,title,val='',extra='')=>`<label>${title}<textarea name="${key}" ${extra}>${esc(val)}</textarea></label>`
const select=(key,title,values,val)=>`<label>${title}<select name="${key}">${options(values,val)}</select></label>`
const dataList=(key,list)=>`<datalist id="${key}">${list.map(v=>'<option value="'+esc(v)+'">').join('')}</datalist>`
const modal=$('modal')
function popup(title,body,ok='',onSave=null){
 modal.innerHTML=`<form class="stack"><div class="row"><h2 class="clip">${esc(title)}</h2>${btn('close','','x','btn round','Закрыть')}</div>${body}<div role="alert" id="err"></div>${ok?'<div class="actions cluster"><button type="submit" class="btn gold">'+esc(ok)+'</button>'+btn('close','Отмена')+'</div>':''}</form>`
 modal.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const values=Object.fromEntries(new FormData(e.target))
  try{onSave?.(Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v.trim()])))}catch(e){inform(e.message)}
 }
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function finish(msg){persist(msg);modal.close();render();inform(msg)}
function editor(id){
 const x=find(id)||emptyLead()
 const paid=x.stage==='Оплачено'
 popup(id?x.name:'Новая компания',`
 ${field('name','Компания',x.name,'text','required maxlength="160"')}
 <div class="split">${field('city','Город',x.city,'text','list="cities"')}${field('kind','Направление',x.kind,'text','list="kinds"')}</div>
 ${dataList('cities',Object.keys(cities))}${dataList('kinds',kinds)}
 <div class="split">${field('phone','Телефон',x.phone,'tel')}${field('tg','Telegram',x.tg,'text','placeholder="@username"')}</div>
 ${field('website','Сайт',x.website)}
 <div class="split">${select('stage','Этап',stages,x.stage)}${field('service','Услуга',x.service)}</div>
 <div class="split">${field('amount','Сумма, ₽',x.amount||'','number','min="0" max="999999999999" step="0.01"')}${field('paid','Дата оплаты',x.paid,'date','max="'+days()+'" '+(paid?'required':'disabled'))}</div>
 <div class="split">${field('task','Следующая задача',x.task)}${field('due','Срок',x.due,'date')}</div>
 ${area('notes','Заметки',x.notes)}
 ${id?'<div class="cluster">'+(x.archived?'':btn('chat:'+id,'Диалог','message-circle'))+btn('archive:'+id,x.archived?'Восстановить':'В архив',x.archived?'archive-restore':'archive')+'</div>':''}`, 'Сохранить',v=>{
  if(!v.name)return inform('Укажите название компании.')
  if(v.stage==='Оплачено'&&(!v.paid||!Number(v.amount)))return inform('Укажите дату и сумму оплаты.')
  if(v.due&&!v.task)return inform('Добавьте задачу или очистите срок.')
  Object.assign(x,v,{paid:v.stage==='Оплачено'?v.paid:'',amount:Number(v.amount)||0})
  if(!id){db.clients.unshift(x);query='';filter='Все этапы'}
  finish((id?'Сохранено · ':'Добавлено · ')+x.name)
 })
 const f=modal.querySelector('form').elements
 f.stage.onchange=()=>{
  const paid=f.stage.value==='Оплачено'
  f.paid.disabled=!paid;f.paid.required=paid
  if(paid&&!f.paid.value)f.paid.value=days()
 }
}
function choose(next){
 if(!live().length)return editor()
 popup('Выберите компанию','<label>Компания<select name="id">'+live().map(x=>`<option value="${esc(x.id)}">${esc(x.name)} · ${esc(x.city)}</option>`).join('')+'</select></label>','Далее',v=>next(v.id))
}
function newTask(id){
 const x=find(id)
 popup('Задача · '+x.name,field('task',x.task?'Заменить текущую задачу':'Что сделать',x.task,'text','required')+field('due','Срок',x.due||days(),'date','required'),'Сохранить',v=>{
  if(!v.task)return inform('Введите задачу.')
  Object.assign(x,v);finish('Задача сохранена · '+x.name)
 })
}
function chat(id){
 const x=find(id)
 const username=(x.tg||'').trim().match(/^(?:@|(?:https?:\/\/)?t\.me\/)?([a-zA-Z][a-zA-Z0-9_]{3,31})\/?$/)?.[1]
 const phone=digits(x.phone)
 const target=username||(/^[1-9]\d{9,14}$/.test(phone)?'+'+phone:'')
 const history=x.messages.map(m=>`<div class="bubble ${m.mine?'mine':''}">${esc(m.body)}<br><small>${esc(m.time)}</small></div>`).join('')
 popup(x.name,`<div class="row"><small>Локальные записи · без синхронизации</small>${btn('edit:'+id,'Карточка','arrow-up-right','link')}</div>
 ${history?'<div id="messages">'+history+'</div>':''}
 ${area('draft','Текст сообщения',x.draft)}
 <div class="cluster">${btn('copy','Скопировать','copy')}${target?'<a class="btn" target="_blank" rel="noopener noreferrer" id="tgLink" href="https://t.me/'+target+'">'+icon('send')+'Открыть Telegram</a>':'<small>Добавьте Telegram или телефон в карточку.</small>'}</div>
 ${select('type','Сохранить как',['Черновик','Входящее','Исходящее'],'Черновик')}`,'Сохранить запись',v=>{
  if(v.type==='Черновик')x.draft=v.draft
  else{
   if(!v.draft)return inform('Введите текст.')
   x.messages.push({body:v.draft,mine:v.type==='Исходящее',time:days()})
   if(v.draft===x.draft)x.draft=''
  }
  finish('Запись сохранена · '+x.name)
 })
 if($('messages'))$('messages').scrollTop=$('messages').scrollHeight
}
function prospect(){
 popup('Поиск клиентов',select('city','Город',Object.keys(cities).sort(),'Казань')+field('kind','Направление','Строительство домов','text','list="kinds" required')+dataList('kinds',kinds)+'<p class="muted">Результаты откроются на сайте 2ГИС в отдельной вкладке. Для переноса в базу добавьте компанию вручную или импортируйте готовый файл.</p>','Открыть 2ГИС',v=>{
  if(!cities[v.city]||!v.kind)return
  window.open('https://2gis.ru/'+cities[v.city]+'/search/'+encodeURIComponent(v.kind),'_blank','noopener,noreferrer')
  modal.close()
 })
}
function download(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type}))
 const a=document.createElement('a');a.href=url;a.download='Yarbit-'+(demo?'demo-':'')+days()+'.'+name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
const columns={'Компания':'name','Город':'city','Ниша':'kind','Телефон':'phone','Telegram':'tg','Этап':'stage','Услуга':'service','Сумма':'amount','Оплачено':'paid','Задача':'task','Срок':'due','Сайт':'website','Заметки':'notes','Создано':'created','Черновик':'draft'}
function csv(){
 const quote=v=>'"'+(/^[=+@-]/.test(String(v).trim())?"'":'')+String(v??'').replaceAll('"','""')+'"'
 download('csv','\uFEFF'+[Object.keys(columns).join(';'),...live().map(x=>Object.values(columns).map(k=>quote(x[k])).join(';'))].join('\r\n'),'text/csv;charset=utf-8')
}
function parseCSV(s){
 const rows=[];let row=[],v='',quoted=false
 for(let i=0;i<s.length;i++){
  const ch=s[i]
  if(ch==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++}else quoted=!quoted}
  else if(!quoted&&ch===';'){row.push(v);v=''}
  else if(!quoted&&ch==='\n'){row.push(v.replace(/\r$/,''));rows.push(row);row=[];v=''}
  else v+=ch
 }
 if(quoted)throw Error('Незакрытые кавычки в CSV.')
 if(v||row.length)rows.push(row.concat(v))
 const header=rows.shift()||[]
 if(!header.includes('Компания'))throw Error('Нужен CSV Yarbit с разделителем «;» и колонкой «Компания».')
 return rows.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(header.flatMap((h,i)=>Object.hasOwn(columns,h)?[[columns[h],(r[i]||'').replace(/^'(?=[=+@-])/,'')]]:[])))
}
function digits(v){let n=String(v||'').replace(/\D/g,'');return n.replace(/^8(?=\d{10}$)/,'7').replace(/^(?=9\d{9}$)/,'7')}
function prepare(raw){
 const x={...emptyLead(),kind:'',service:''}
 if(!raw||typeof raw.name!=='string'||!raw.name.trim())throw Error('В файле есть строка без названия компании.')
 for(const k of Object.keys(x)){
  if(typeof x[k]==='string'&&raw[k]!=null)x[k]=String(raw[k]).trim()
 }
 if(Array.isArray(raw.contact_groups)){
  const contacts=raw.contact_groups.flatMap(g=>g?.contacts||[]).filter(c=>c?.type)
  const value=c=>String(c.value||c.url||'').trim()
  const phones=contacts.filter(c=>c.type==='phone').map(value).filter(n=>digits(n).length>=10)
  x.phone=x.phone||phones.find(n=>digits(n).startsWith('79'))||phones[0]||''
  x.tg=x.tg||String(raw.telegram||'')||value(contacts.find(c=>['telegram','tg','telegram_messenger'].includes(c.type)||value(c).includes('t.me/'))||{})
  x.website=x.website||String(raw.site||'')||value(contacts.find(c=>['web_site','website','site'].includes(c.type))||{})
 }
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(x.id))x.id=uid()
 if(!stages.includes(x.stage))throw Error('Неизвестный этап у компании '+x.name)
 x.archived=raw.archived===true
 x.amount=Number(String(raw.amount||'0').replace(/\s/g,'').replace(',','.'))
 if(!Number.isFinite(x.amount)||x.amount<0)throw Error('Проверьте сумму у компании '+x.name)
 for(const k of ['created','due','paid'])if(x[k]&&!/^\d{4}-\d{2}-\d{2}$/.test(x[k]))throw Error('Проверьте даты у компании '+x.name)
 if(Array.isArray(raw.messages))x.messages=raw.messages.filter(m=>typeof m?.body==='string').map(m=>({body:m.body,mine:m.mine===true,time:String(m.time||'')}))
 return x
}
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return
 try{
  if(file.size>5e6)throw Error('Для этой версии нужен файл до 5 МБ.')
  const s=(await file.text()).replace(/^\uFEFF/,'')
  const obj=/\.csv$/i.test(file.name)?parseCSV(s):JSON.parse(s)
  const rows=Array.isArray(obj)?obj:obj.clients
  if(!Array.isArray(rows))throw Error('Ожидается резервная копия Yarbit или список компаний.')
  const set=new Set(),add=[]
  function mark(x){
   const keys=['id'+x.id]
   if(!digits(x.phone))keys.push('name'+x.name.toLowerCase()+'|'+x.city.toLowerCase())
   if(digits(x.phone))keys.push('tel'+digits(x.phone))
   if(keys.some(k=>set.has(k)))return false
   keys.forEach(k=>set.add(k));return true
  }
  db.clients.forEach(mark)
  for(const raw of rows){const x=prepare(raw);if(mark(x))add.push(x)}
  const details=rows.some(x=>x.contact_groups)?'<div class="split">'+field('city','Город')+field('kind','Направление')+'</div>':''
  popup('Проверка импорта',details+`<p>В файле компаний — ${rows.length}. Новых — ${add.length}. Совпадений — ${rows.length-add.length}.</p><p class="muted">Существующие карточки сохранятся. Повторы проверены по ID, телефону и названию с городом.</p>`,add.length?'Добавить в мою базу':'Закрыть',v=>{
   if(add.length){
    if(v.city||v.kind)for(const x of add){x.city||=v.city;x.kind||=v.kind}
    db.clients=add.concat(db.clients)
    finish('Импортировано компаний · '+add.length);navigate(1)
   }else modal.close()
  })
 }catch(err){inform('Импорт не выполнен. '+err.message)}
}
$('photo').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return
 try{
  if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>10000000)throw Error('Выберите PNG, WebP или JPG до 10 МБ.')
  const img=await createImageBitmap(file),size=Math.min(img.width,img.height)
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192
  canvas.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,192,192)
  img.close();db.profile.photo=canvas.toDataURL('image/jpeg',.9);finish('Аватар обновлён')
 }catch(err){inform(err.message)}
}
const actions={
 go:i=>navigate(+i),group:i=>navigate(1,['Новая','На связи','Переговоры и предложения','В работе','Оплачено'][i]),paid:()=>navigate(1,'Оплачено за 30 дней'),
 mode:()=>popup(demo?'Демонстрационная база':'Рабочая база','<p>'+(demo?'Компании и суммы вымышлены. Для своих сделок перейдите в рабочую базу.':'Ваши данные сохранены в этом браузере. Демо открывается отдельно.')+'</p>',demo?'Перейти в рабочую базу':'Открыть демо',changeMode),
 switch:changeMode,new:()=>editor(),edit:editor,chat,chooseChat:()=>choose(chat),addTask:()=>choose(newTask),
 due:()=>{navigate(3);taskFilter='На сегодня';render()},
 taskFilter:v=>{taskFilter=v;render()},
 period:p=>{period=+p;render()},more:()=>{limit+=30;listCompanies()},
 done:id=>{const x=find(id);const msg='Выполнено · '+x.name+' · '+x.task;x.task='';x.due='';finish(msg)},
 archive:id=>{const x=find(id);x.archived=!x.archived;finish((x.archived?'В архиве · ':'Восстановлено · ')+x.name)},
 close:()=>modal.close(),prospect,csv,
 photo:()=>$('photo').click(),
 profile:()=>popup('Профиль',field('name','Имя',db.profile.name,'text','required maxlength=40')+field('role','Направление',db.profile.role,'text','maxlength=80'),'Сохранить',v=>{if(v.name){Object.assign(db.profile,v);finish('Профиль обновлён')}}),
 import:()=>{if(demo)popup('Импорт в рабочую базу','<p>Импортируемые компании будут храниться отдельно от демонстрационных данных.</p>','Перейти и выбрать файл',()=>{changeMode();$('file').click()});else $('file').click()},
 backup:()=>download('json',JSON.stringify({version:'Yarbit2',clients:db.clients},null,2),'application/json'),
 copy:async()=>{const t=modal.querySelector('textarea');try{await navigator.clipboard.writeText(t.value);inform('Скопировано')}catch{t.select();inform('Скопируйте выделенный текст.')}}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return
 const [a,v]=b.dataset.action.split(':')
 try{actions[a]?.(v)}catch(err){inform(err.message)}
})
document.addEventListener('input',e=>{if(e.target.id==='find'){query=e.target.value;limit=30;listCompanies()}})
document.addEventListener('change',e=>{
 if(e.target.id==='filter'){filter=e.target.value;limit=30;listCompanies()}
 if(e.target.id==='measure'){metric=e.target.value;draw()}
})
window.addEventListener('resize',draw)
window.addEventListener('storage',e=>{if(e.key===key()){if(modal.open)inform('База изменилась в другой вкладке. Обновите страницу.');else{db=load();saved=e.newValue;render()}}})
render()
