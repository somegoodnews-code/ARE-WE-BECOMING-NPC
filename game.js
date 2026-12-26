(() => {
'use strict';
const $=s=>document.querySelector(s), util=window.NPC_UTIL;
const story=$('#story'), choices=$('#choices'), history=$('#messages'), scroll=$('#chat-scroll');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const clamp=n=>Math.max(0,Math.min(100,n));
const goal=name=>window.NPC_ANALYTICS?.goal(name);
const rounds=[
 {name:'Бесконечная лента',code:'KEEP SCROLLING',time:'20:15',context:'Марк закончил домашнее задание. До ужина есть пять минут. Он открыл ленту, посмотрел видео, и оно закончилось.',question:'Что произойдёт дальше?',boss:'Обычно здесь человек решает, остаться ему или выйти. Что покажем дальше?',phone:{art:'Фотографии города',tag:'Последнее видео в подборке',color:'blue',note:'Марк: «Посмотрю пару роликов и пойду ужинать»'},options:[
  {text:'Запустить следующее видео',kind:'aggressive',r:18,b:-14,time:'20:43',art:'Ещё одно видео',tag:'Автопроигрывание',note:'Друг: «Ты скоро? Мы же договорились»',reaction:'«Блин. Я вообще не заметил, сколько времени прошло».',effect:'Марк продолжил смотреть ролики и пропустил запланированную встречу.'},
  {text:'Предложить ещё одно видео',kind:'balanced',r:4,b:-3,time:'20:20',art:'Продолжить?',tag:'Видео не запускается само',note:'Марк сам нажал «Смотреть»',reaction:'«Ладно, это посмотрю, а потом пойду».',effect:'Марк увидел возможность остановиться, но решил посмотреть ещё один ролик.'},
  {text:'Показать конец подборки',kind:'human',r:-5,b:0,time:'20:20',art:'На сегодня всё',tag:'Конец подборки',note:'Марк: «Пора идти»',reaction:'«Всё, что хотел, уже посмотрел».',effect:'Марк закрыл ленту, как и собирался.'}],
  lesson:'Когда видео запускаются сами и у ленты нет заметного конца, легко пропустить момент, в который ты собирался остановиться.',tip:'Отключи автопроигрывание или договорись с собой о времени просмотра.',setting:'Воспроизведение',problem:'Следующее видео запускается автоматически.',answers:['Оставить автоплей','Выключить автоплей'],correct:1},
 {name:'Ещё один ролик',code:'WHAT’S NEXT?',time:'20:45',context:'Вечером Марк снова в приложении. Большинство роликов уже не радуют, но иногда попадается что-то действительно интересное.',question:'Он устал. Что дальше?',boss:'Марк всё реже задерживается на видео. Какую ленту оставим?',phone:{art:'Что дальше?',tag:'Новая подборка',color:'pink',note:'Марк: «Этот ролик вообще неинтересный»'},options:[
  {text:'Продолжить непрерывную подборку',kind:'aggressive',r:16,b:-18,time:'21:04',art:'Следующий ролик',tag:'Лента продолжается',note:'Марк продолжает листать',reaction:'«Не особо интересно. Но вдруг дальше будет что-нибудь нормальное».',effect:'Марк по привычке продолжил просмотр.'},
  {text:'Предложить подборку по интересам',kind:'balanced',r:5,b:-3,time:'20:51',art:'Твои интересы',tag:'Короткая подборка',note:'Фотография · музыка · творчество',reaction:'«О, это мне правда интересно».',effect:'Марк смотрит полезную для себя подборку, а не случайные ролики.'},
  {text:'Предложить сделать паузу',kind:'human',r:-8,b:5,time:'20:46',art:'Передохнуть?',tag:'Можно вернуться позже',note:'Марк отложил телефон',reaction:'«Да, пожалуй, хватит».',effect:'Марк решает отдохнуть.'}],
  lesson:'Иногда мы листаем не потому, что нам нравится текущий контент, а потому что надеемся найти что-то интереснее. Это не означает, что все пользователи реагируют одинаково.',tip:'Если просмотр уже не приносит удовольствия, сделай паузу и выбери, чем заняться дальше.',setting:'Время в приложении',problem:'В ленте нет напоминаний о перерыве.',answers:['Настроить напоминание о паузе','Оставить без изменений'],correct:0},
 {name:'Информационный пузырь',code:'YOUR WORLD',time:'21:10',context:'Марк любит фотографировать. Он посмотрел несколько роликов, авторы которых уверены: без дорогой камеры хорошие фотографии невозможны.',question:'Что будет в его подборке?',boss:'Система заметила интерес к этой теме. Как поступим с рекомендациями?',phone:{art:'Нужна ли дорогая камера?',tag:'Рекомендации · Фото',color:'green',note:'Марк задержался на нескольких похожих роликах'},options:[
  {text:'Показывать только похожие ролики',kind:'aggressive',r:14,b:-18,time:'21:23',art:'Без камеры не получится?',tag:'Похожие мнения',note:'В подборке повторяется одна и та же точка зрения',reaction:'«Такое ощущение, что все фотографы так считают».',effect:'Марк видит всё меньше разнообразных взглядов.'},
  {text:'Чередовать разные точки зрения',kind:'balanced',r:4,b:0,time:'21:15',art:'Снимай на то, что есть',tag:'Другой взгляд',note:'В ленте появился автор с иной точкой зрения',reaction:'«А, значит не все так думают».',effect:'Марк видит альтернативное мнение.'},
  {text:'Дать изменить рекомендации',kind:'human',r:-10,b:5,time:'21:13',art:'Что тебе интересно?',tag:'Настройки ленты',note:'Можно выбрать темы самостоятельно',reaction:'«Хочу больше практики, а не споров про камеры».',effect:'Марк сам меняет темы подборки.'}],
  lesson:'Лента — это отобранная часть мира. Повторение похожего мнения не доказывает, что с ним согласны все.',tip:'Проверяй другие источники и ищи разные точки зрения; меняй настройки рекомендаций, если это возможно.',setting:'Рекомендации',problem:'Лента состоит из публикаций с одной точкой зрения.',answers:['Разнообразить источники и темы','Оставить только похожие публикации'],correct:0},
 {name:'Уведомления и FOMO',code:'DON’T MISS OUT',time:'00:12',context:'Марк уже лёг спать. Завтра нужно рано вставать. Телефон лежит на тумбочке, приложение закрыто.',question:'Когда отправим уведомление?',boss:'Пользователь неактивен. У нас есть уведомление. Сейчас или завтра?',phone:{mode:'sleep',art:'00:12',tag:'Ночной режим',color:'dark',note:'Марк положил телефон на тумбочку'},options:[
  {text:'Отправить уведомление сейчас',kind:'aggressive',r:17,b:-22,time:'00:38',mode:'notification',art:'00:38',tag:'Новое в приложении',note:'Экран снова горит',reaction:'«Зачем я вообще открыл телефон? Завтра же рано вставать».',effect:'Марк вернулся в приложение вместо сна.'},
  {text:'Отправить утром',kind:'balanced',r:2,b:0,time:'00:12',mode:'sleep',art:'00:12',tag:'Уведомление отложено',note:'Марк не отвлёкся от сна',reaction:'«Посмотрю завтра».',effect:'Уведомление не мешает вечернему отдыху.'},
  {text:'Соблюдать ночной режим',kind:'human',r:-12,b:12,time:'00:12',mode:'sleep',art:'00:12',tag:'Не беспокоить',note:'Телефон остаётся тихим',reaction:'«Наконец-то спать».',effect:'Марк сохранил время для отдыха.'}],
  lesson:'Не каждое уведомление требует немедленного ответа. Обычная рекомендация может выглядеть как нечто срочное, хотя её спокойно можно посмотреть позже.',tip:'Отключи ненужные уведомления и настрой режим «Не беспокоить» на ночь.',setting:'Уведомления',problem:'Обычные уведомления приходят даже ночью.',answers:['Оставить уведомления ночью','Включить ночной режим'],correct:1},
 {name:'Конфликт и вовлечение',code:'ENGAGEMENT',time:'15:40',context:'На следующий день Марк возвращается домой. Под одним видео разгорелся спор, и ему пришёл ответ на комментарий.',question:'Что увидит Марк дальше?',boss:'Обсуждение оживлённое. Люди возвращаются, чтобы ответить друг другу. Продолжим?',phone:{mode:'comments',art:'Спор под видео',tag:'Новые ответы',color:'pink',note:'«С этим я не согласен»'},options:[
  {text:'Продолжить показывать спор',kind:'aggressive',r:20,b:-23,time:'16:12',mode:'comments',art:'Ещё ответы',tag:'Обсуждение продолжается',note:'Марк снова открывает комментарии',reaction:'«Я уже полчаса спорю с человеком, которого даже не знаю».',effect:'Марк потратил время на спор, который его скорее раздражает.'},
  {text:'Предложить другие публикации',kind:'balanced',r:5,b:-3,time:'15:47',art:'Новая подборка',tag:'Видео на другую тему',note:'Марк вышел из обсуждения',reaction:'«Ладно, не буду продолжать».',effect:'Марк переключился на другой контент.'},
  {text:'Ограничить агрессивные комментарии',kind:'human',r:-12,b:8,time:'15:42',mode:'comments',art:'Обсуждение',tag:'Агрессивные комментарии скрыты',note:'Меньше конфликтных ответов',reaction:'«Так намного спокойнее».',effect:'Марк не получает часть нежелательных ответов.'}],
  lesson:'Активность под публикацией не означает её пользу или качество. Конфликт может удерживать внимание даже тогда, когда обсуждение человеку неприятно.',tip:'Не обязательно отвечать на провокацию. Можно закрыть обсуждение, скрыть или пожаловаться на агрессивный контент.',setting:'Контент',problem:'В рекомендациях снова появляется неприятное конфликтное обсуждение.',answers:['Продолжить смотреть конфликт','Скрыть нежелательный контент'],correct:1},
 {name:'Тёмные паттерны',code:'EXIT DENIED',time:'19:00',context:'Марк больше не хочет проводить столько времени в приложении. Он открывает настройки, чтобы удалить аккаунт.',question:'Как будет устроен экран выхода?',boss:'Пользователь хочет уйти. Не самый хороший результат для наших показателей. Как будет выглядеть экран?',phone:{mode:'exit',art:'Удалить аккаунт?',tag:'Настройки',color:'dark',note:'Марк ищет кнопку удаления'},options:[
  {text:'Затруднить отказ',kind:'aggressive',r:8,b:-25,time:'19:06',mode:'exit-hard',art:'Точно хочешь уйти?',tag:'Дополнительное подтверждение',note:'Марк всё ещё ищет нужное действие',reaction:'«Почему так сложно просто удалить аккаунт?»',effect:'Марк столкнулся с лишним препятствием при выходе.'},
  {text:'Предложить честную альтернативу',kind:'balanced',r:3,b:0,time:'19:01',mode:'exit-fair',art:'Управление аккаунтом',tag:'Два понятных варианта',note:'Временная деактивация или удаление',reaction:'«Хорошо, я могу выбрать сам».',effect:'Марк видит варианты и их последствия.'},
  {text:'Дать удалить аккаунт',kind:'human',r:-13,b:10,time:'19:01',mode:'exit-done',art:'Аккаунт удалён',tag:'Решение Марка',note:'Марк больше не пользуется этим аккаунтом',reaction:'«Вот и всё. Если захочу, потом вернусь».',effect:'Марк может уйти без искусственных препятствий.'}],
  lesson:'Тёмные паттерны — интерфейсные приёмы, которые затрудняют самостоятельный выбор. Например, одна кнопка может быть заметной, а путь отказа — непонятным.',tip:'Не соглашайся только потому, что кнопка ярче. Ищи понятные условия, путь отказа и способы управления аккаунтом.',setting:'Аккаунт',problem:'Кнопка отказа затерялась в интерфейсе.',answers:['Сделать отказ понятным и доступным','Оставить сложный путь выхода'],correct:0}
];
const intro=[
 {title:'Привет. Ты новый стажёр?',paras:[''],options:['Да.','А что нужно делать?']},
 {title:'Добро пожаловать в LOOP.',paras:['Люди смотрят здесь короткие видео, а приложение зарабатывает на рекламе. Ты будешь управлять лентой одного пользователя.'],options:['Кто мой пользователь?']},
 {title:'Это Марк. Ему 16.',paras:['Он любит фотографировать, учится и общается с друзьями. Сегодня ты решаешь, что появится у него в телефоне.'],options:['Что от меня требуется?']},
 {title:'Держи баланс.',paras:['Наша цель — чтобы Марк оставался в приложении. Но если ему станет слишком некомфортно, он уйдёт.','Сверху две условные шкалы: удержание и ресурс Марка. Они показывают последствия твоих решений в этой истории, а не измеряют его здоровье.'],options:['Начнём.']}
];
let state, timer=null, locked=false;
const reset=()=>{
 clearInterval(timer);timer=null;
 state={stage:'intro',intro:0,round:0,r:60,b:100,decisions:[],solved:new Set(),mistakes:{},challenge:false,deadline:null,expired:false,completed:false,ending:null};
 history.replaceChildren();scroll.scrollTop=0; render(false);
};
function message(title,paras=[],speaker='SYSTEM',extra='',cls=''){
 return '<article class="message '+cls+'"><span class="speaker">'+esc(speaker)+'</span><h1 tabindex="-1">'+esc(title)+'</h1>'+paras.filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+extra+'</article>';
}
function archive(reply){
 const current=story.firstElementChild;
 if(current){
   const past=current.cloneNode(true);
   past.querySelectorAll('h1').forEach(el=>{const h=document.createElement('h2');h.textContent=el.textContent;el.replaceWith(h);});
   past.querySelectorAll('button,.timer,.settings-grid').forEach(el=>el.remove());
   past.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
   history.append(past);
 }
 const answer=document.createElement('div');answer.className='user-reply';answer.textContent=reply;history.append(answer);
}
function options(items,archiveTurn=true){
 choices.replaceChildren();choices.dataset.count=String(items.length);
 items.forEach(item=>{
   const b=document.createElement('button');b.type='button';b.className='choice';b.textContent=item.text;
   b.addEventListener('click',()=>{if(locked)return;locked=true;try{if(archiveTurn)archive(item.text);item.act();}finally{locked=false;}});
   choices.append(b);
 });
}
function go(stage){state.stage=stage;render(true);}
function updateMeters(){
 const final=['settings','task','task-feedback','result'].includes(state.stage);
 $('#retention-metric').hidden=final;$('#resource-metric').hidden=final;$('#final-metric').hidden=!final;
 $('#role').textContent=final?'ПОЛЬЗОВАТЕЛЬ':'СТАЖЁР';
 $('#chapter').textContent=state.stage==='intro'?'ПОДКЛЮЧЕНИЕ':state.stage==='shift'?'СМЕНА РОЛИ':final?(state.stage==='result'?'СЕАНС ЗАВЕРШЁН':'TAKE BACK CONTROL'):String(state.round+1).padStart(2,'0')+' / 06 — '+rounds[state.round].code;
 ['retention','resource'].forEach((key,i)=>{
   const val=i===0?state.r:state.b;
   $('#'+key+'-value').textContent=val+'%';
   $('#'+key+'-bar').setAttribute('aria-valuenow',val);
   $('#'+key+'-bar span').style.width=val+'%';
   $('#'+key+'-metric').classList.toggle('danger',val<=20);
 });
 $('#found-count').textContent=state.solved.size+' / 6';
 $('#challenge-clock').hidden=!state.challenge||state.solved.size===6||state.stage==='result';
 if(state.challenge&&!state.expired)$('#challenge-clock').textContent=Math.max(0,Math.ceil((state.deadline-Date.now())/1000))+' с';
 if(state.expired)$('#challenge-clock').textContent='Без таймера';
}
const app=(label,sub,content)=>'<div class="phone-app"><b>'+esc(label)+'</b><span>'+esc(sub)+'</span></div><div class="phone-body">'+content+'</div>';
const notice=(title,body)=>'<div class="phone-notice"><small>'+esc(title)+'</small>'+esc(body)+'</div>';
const art=(title,tag,color='blue')=>'<div class="feed-art '+esc(color)+'"><small>'+esc(tag)+'</small><strong>'+esc(title)+'</strong></div>';
const action=(text,neutral=false)=>'<div class="phone-button'+(neutral?' neutral':'')+'">'+esc(text)+'</div>';
const rows=list=>'<div class="phone-list">'+list.map(([name,value,on])=>'<div class="phone-row"><span>'+esc(name)+'</span><span class="'+(on===true?'status-on':on===false?'status-off':'')+'">'+esc(value)+'</span></div>').join('')+'</div>';
function preview(obj,chapter){
 let html='';
 if(obj.mode==='sleep'||obj.mode==='notification'){
  html=app('LOOP','Экран блокировки','<div class="clock">'+esc(obj.art)+'</div>'+ (obj.mode==='notification'?'<div class="notification"><strong>LOOP</strong>'+esc(obj.tag)+'</div>':notice('Телефон',obj.tag)));
 }else if(obj.mode==='comments'){
  html=app('LOOP',obj.tag,art(obj.art,'Комментарии','pink')+'<div class="phone-comment"><b>Обсуждение</b>'+esc(obj.note)+'</div>');
 }else if(obj.mode?.startsWith('exit')){
  const fair=obj.mode==='exit-fair',hard=obj.mode==='exit-hard',done=obj.mode==='exit-done';
  html=app('LOOP','Настройки',notice('Аккаунт',obj.art)+(done?notice('Система','Аккаунт больше не активен'):fair?action('Деактивировать',true)+action('Удалить аккаунт',true):hard?action('Остаться')+action('Продолжить удаление',true):rows([['Удалить аккаунт','→'],['Скачать данные','→']])));
 }else{
  html=app('LOOP','Для тебя',art(obj.art,obj.tag,obj.color||chapter.phone.color)+notice('Марк',obj.note));
 }
 $('#phone-time').textContent=obj.time||chapter.time;
 $('#phone-screen').innerHTML=html;
 $('#phone-caption').textContent='Марк · '+(obj.note||'16 лет');
}
function introPhone(){
 $('#device-label').textContent='ТЕЛЕФОН МАРКА';$('#phone-time').textContent='20:15';
 $('#phone-screen').innerHTML=app('LOOP','Мой профиль',art('Марк','16 лет · фотография','green')+notice('Сегодня','Домашнее задание, встреча с другом, ужин.'));
 $('#phone-caption').textContent='Вымышленный пользователь. Все события происходят в игре.';
}
function settingsPhone(){
 $('#device-label').textContent='ТВОЙ ТЕЛЕФОН';$('#phone-time').textContent='19:02';
 if(['task','task-feedback'].includes(state.stage)){
  const q=rounds[state.task];
  $('#phone-screen').innerHTML=app('LOOP',q.setting,notice('Настройки',q.problem)+rows([[q.setting,state.solved.has(state.task)?'Настроено':'Требует внимания',!state.solved.has(state.task)]]));
  $('#phone-caption').textContent=state.solved.has(state.task)?'Настройка изменена в симуляции.':'Найди способ вернуть контроль.';
 }else{
  $('#phone-screen').innerHTML=app('LOOP','Мои настройки',rows(rounds.map((r,i)=>[r.setting,state.solved.has(i)?'Готово':'Проверить',!state.solved.has(i)])));
  $('#phone-caption').textContent='Это симуляция, настройки реального телефона не меняются.';
 }
}
function selectDecision(i){
 const op=rounds[state.round].options[i];
 const oldR=state.r,oldB=state.b;
 state.r=clamp(state.r+op.r);state.b=clamp(state.b+op.b);
 const entry={round:state.round,choice:i,kind:op.kind,deltaR:state.r-oldR,deltaB:state.b-oldB};
 state.decisions.push(entry);state.last=entry;
 // A voluntary departure is not a personal failure; it is a conflict with this fictional employer.
 if(state.b===0)state.ending='resource';
 else if(state.r===0|| (state.round===5&&op.kind==='human'))state.ending='departure';
 go('feedback');
}
function showSettings(){
 const complete=state.solved.size===6;
 const timerText=state.challenge?'<p class="timer" id="timer-text">'+(state.expired?'Время вышло — продолжай без ограничений.':'Осталось <span id="seconds">60</span> сек.')+'</p>':'';
 const list='<div class="settings-grid">'+rounds.map((r,i)=>'<button type="button" class="setting-choice" data-setting="'+i+'" '+(state.solved.has(i)?'disabled':'')+'><span>'+esc(r.setting)+'</span><small>'+ (state.solved.has(i)?'✓ Готово':'→')+'</small></button>').join('')+'</div>';
 story.innerHTML=message(complete?'Все шесть настроек проверены.':'Что изменишь в своей ленте?',[complete?'Теперь посмотрим, какие решения ты принимал в роли стажёра.':'Открой каждый раздел. Найди, что мешает тебе выбирать, и измени настройку.'],'ТВОЙ АККАУНТ',timerText+list);
 story.querySelectorAll('[data-setting]:not(:disabled)').forEach(b=>b.onclick=()=>{state.task=Number(b.dataset.setting);go('task');});
 if(complete)options([{text:'Посмотреть итог',act:()=>go('result')}],false);
 else options([],false);
}
function timerTick(){
 if(!state.challenge||state.expired||state.solved.size===6){clearInterval(timer);timer=null;return;}
 const remaining=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));
 const el=$('#seconds');if(el)el.textContent=remaining;$('#challenge-clock').textContent=remaining+' с';
 if(!remaining){state.expired=true;clearInterval(timer);timer=null;$('#challenge-clock').textContent='Без таймера';const t=$('#timer-text');if(t)t.textContent='Время вышло — продолжай без ограничений.';}
}
function startSettings(timed){
 state.challenge=timed;state.deadline=timed?Date.now()+60000:null;
 if(timed){timer=setInterval(timerTick,250);}
 go('settings');timerTick();
}
function renderResult(){
 if(!state.completed){state.completed=true;clearInterval(timer);timer=null;goal('game_complete');}
 const counts={aggressive:0,balanced:0,human:0};state.decisions.forEach(d=>counts[d.kind]++);
 let title,body,cls='';
 if(counts.aggressive>counts.human&&counts.aggressive>counts.balanced){title='МЕТРИКИ ПРЕЖДЕ ВСЕГО';body='Ты часто выбирал действия, которые увеличивали время в приложении. Показатели платформы росли, но Марку было всё сложнее следовать собственным планам.';cls='risk';}
 else if(counts.human>counts.aggressive&&counts.human>=counts.balanced){title='ЧЕЛОВЕК ВАЖНЕЕ';body='Ты часто оставлял Марку выбор: когда остановиться, что посмотреть и когда уйти. Не всегда это выгодно платформе, зато у пользователя остаётся пространство для собственных решений.';cls='balance';}
 else{title='НА ГРАНИ БАЛАНСА';body='Ты пробовал совместить интересы платформы и интересы Марка. Иногда рекомендации помогали, иногда мешали. В этом и заключается конфликт: то, что выгодно сервису, не всегда удобно человеку.';}
 const example=state.decisions.find(x=>x.kind==='aggressive')||state.decisions[0];
 const personal=example?rounds[example.round].options[example.choice].effect+' '+rounds[example.round].tip:'';
 const list=rounds.map((r,i)=>'<div><b>'+esc(r.name)+'</b><p>'+esc(r.tip)+'</p></div>').join('');
 const ending=state.ending==='resource'?'Марк устал и закрыл приложение. Стажировка закончилась досрочно.':state.ending==='departure'?'Марк решил уйти. Платформа потеряла пользователя, но возможность уйти — нормальное право человека.':'Марк завершил день в приложении. История закончилась.';
 const content='<div class="result-card '+cls+'"><span class="result-code">SYSTEM ERROR / ТВОЯ СТРАТЕГИЯ</span><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p></div><p style="margin-top:16px">'+esc(ending)+'</p><p>'+esc(personal)+'</p><p>Тебе не обязательно отказываться от социальных сетей. Важно, чтобы решение оставалось за тобой.</p><div class="result-list">'+list+'</div><p class="round-note">Ты разобрал 6 настроек. Это результат прохождения симуляции, не оценка личности и не доказательство изменения поведения.</p><div class="result-actions"><button type="button" id="guide">Скачать памятку ↓</button><button type="button" id="result-download">Скачать итог ↓</button><button type="button" id="share-result">Поделиться</button></div>';
 story.innerHTML=message('Верни себе контроль.',[],'ИТОГ',content);
 $('#guide').onclick=()=>util.guide();
 $('#share-result').onclick=()=>util.share();
 $('#result-download').onclick=()=>{
  goal('result_download');
  const file='SYSTEM ERROR — '+title+'\n\n'+body+'\n\n'+ending+'\n\n'+rounds.map(r=>r.name+': '+r.tip).join('\n\n')+'\n\nНастройки разобраны: 6 из 6. Результат игровой симуляции, не психологическая оценка.';
  util.download('NPC-result.txt',file);
 };
 options([{text:'Вернуться на сайт',act:()=>location.href='index.html'},{text:'Узнать о практикуме',act:()=>location.href='index.html#workshop'}],false);
}
function render(focus){
 choices.replaceChildren();
 const r=rounds[state.round];
 switch(state.stage){
 case 'intro': {
  introPhone();const step=intro[state.intro];
  story.innerHTML=message(step.title,step.paras,'SYSTEM',state.intro===0?'<p class="round-note">Сюжетная игра · вымышленные персонажи · примерно 10–15 минут</p>':'');
  options(step.options.map(text=>({text,act:()=>{if(state.intro===0)goal('game_start');if(state.intro<intro.length-1){state.intro++;render(true);}else go('round');}})));break;
 }
 case 'round':
  preview(r.phone,r);story.innerHTML=message(r.question,[r.time+' · '+r.context,r.boss],'SYSTEM');
  options(r.options.map((o,i)=>({text:o.text,act:()=>selectDecision(i)})));break;
 case 'feedback': {
  const d=state.last,op=r.options[d.choice];preview(op,r);
  const fmt=n=>(n>0?'+':'')+n;
  const delta='<div class="delta"><span>Удержание '+fmt(d.deltaR)+'</span><span>Ресурс '+fmt(d.deltaB)+'</span></div><div class="fact"><b>'+esc(r.name)+'</b><p>'+esc(r.lesson)+'</p></div>';
  story.innerHTML=message(op.reaction,[op.effect],'МАРК',delta,'feedback');
  options([{text:state.ending||state.round===5?'Закончить стажировку':'Дальше',act:()=>{if(state.ending||state.round===5)go('shift');else{state.round++;go('round');}}}]);break;
 }
 case 'shift': {
  $('#device-label').textContent='СИСТЕМА';$('#phone-time').textContent='—';
  $('#phone-screen').innerHTML=app('LOOP','SESSION END',art('ТЫ.','НОВЫЙ ПОЛЬЗОВАТЕЛЬ','dark')+notice('SYSTEM','Подключение нового аккаунта'));
  $('#phone-caption').textContent='Роли меняются.';
  const reason=state.ending==='resource'?'Марку стало слишком некомфортно. Он закрыл приложение. Твоя стажировка завершена.':state.ending==='departure'?'Марк вышел из приложения. Для платформы это потеря пользователя. Для него — собственное решение.':'Стажировка завершена.';
  story.innerHTML=message('SYSTEM ERROR',[reason,'Всё это время ты решал, что Марк увидит, когда он получит уведомление и насколько легко ему будет выйти.','А теперь представь, что кто-то так же настраивает твою ленту.'],'SESSION COMPLETE','<p class="subject">Новый пользователь: ТЫ.</p><p>Проверь шесть настроек своего вымышленного аккаунта. Можно играть спокойно или попробовать уложиться в минуту.</p>','shift');
  options([{text:'Без таймера',act:()=>startSettings(false)},{text:'Вызов: 60 секунд',act:()=>startSettings(true)}]);break;
 }
 case 'settings':
  settingsPhone();showSettings();break;
 case 'task': {
  settingsPhone();const q=rounds[state.task];
  story.innerHTML=message(q.setting,[q.problem,'Что ты сделаешь?'],'ТВОЙ АККАУНТ');
  options(q.answers.map((text,i)=>({text,act:()=>{state.lastCorrect=i===q.correct;if(state.lastCorrect)state.solved.add(state.task);else state.mistakes[state.task]=(state.mistakes[state.task]||0)+1;go('task-feedback');}})));
  break;
 }
 case 'task-feedback': {
  settingsPhone();const q=rounds[state.task];
  story.innerHTML=message(state.lastCorrect?'Настройка изменена.':'Попробуй ещё раз.',[state.lastCorrect?q.tip:q.lesson], 'SYSTEM', '', 'feedback');
  options([{text:state.lastCorrect?'К настройкам':'Вернуться к вопросу',act:()=>go(state.lastCorrect?'settings':'task')}]);break;
 }
 case 'result':settingsPhone();renderResult();break;
 }
 updateMeters();
 if(focus){
  const h=story.querySelector('h1');if(h)h.focus({preventScroll:true});
  // Start at the current message; prior dialogue remains above and can be revisited.
  const move=()=>{const h=story.getBoundingClientRect().height+choices.getBoundingClientRect().height+25;scroll.scrollTop=h>scroll.clientHeight?Math.max(0,story.getBoundingClientRect().top-scroll.getBoundingClientRect().top+scroll.scrollTop-10):scroll.scrollHeight;};
  move();requestAnimationFrame(move);
 }
}
$('#restart').onclick=()=>{if(state.stage==='intro'||state.stage==='result'||confirm('Начать заново? Текущее прохождение будет сброшено.'))reset();};
reset();
})();
