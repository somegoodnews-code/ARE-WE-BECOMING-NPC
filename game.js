(() => {
'use strict';
const $=s=>document.querySelector(s), util=window.NPC_UTIL;
const story=$('#story'), choiceBox=$('#choices');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const previews={
 feed:'<div class="sim-caption">СИМУЛЯЦИЯ / ЛЕНТА</div><div class="sim-feed"><div class="sim-tile">Пост 01</div><div class="sim-tile">Пост 02</div><div class="sim-tile">Пост 03</div><div class="sim-tile">Пост 04</div></div><div class="sim-button primary">Загрузка следующей публикации…</div>',
 autoplay:'<div class="sim-caption">СИМУЛЯЦИЯ / ВИДЕО</div><div class="sim-title">Следующее видео через 3 сек.</div><div class="sim-line"></div><div class="sim-split"><div class="sim-button primary">Смотреть дальше</div><div class="sim-button">Остановить</div></div>',
 timer:'<div class="sim-caption">СИМУЛЯЦИЯ / МАГАЗИН</div><div class="sim-alert">ПРЕДЛОЖЕНИЕ ЗАКОНЧИТСЯ ЧЕРЕЗ 00:14</div><div class="sim-title">Наушники — 2 990 ₽</div><div class="sim-button primary">Купить сейчас</div><div class="sim-button dim">Подробнее об условиях</div>',
 subscription:'<div class="sim-caption">СИМУЛЯЦИЯ / ПОДПИСКА</div><div class="sim-title">7 дней бесплатно</div><div class="sim-line short"></div><div class="sim-button primary">Попробовать</div><div class="sim-button dim">Нет, спасибо</div>',
 consent:'<div class="sim-caption">СИМУЛЯЦИЯ / ПРИВАТНОСТЬ</div><div class="sim-title">Разрешения приложения</div><span class="sim-check">☑ Необходимые данные</span><span class="sim-check">☑ Персонализация рекламы</span><span class="sim-check">☑ Передача данных партнёрам</span><div class="sim-button primary">Подтвердить</div>',
 settings:'<div class="sim-caption">СИМУЛЯЦИЯ / НАСТРОЙКИ</div><div class="sim-title">Мой аккаунт</div><div class="sim-button">Уведомления</div><div class="sim-button">Персонализация</div><div class="sim-button dim">Дополнительно → управление разрешениями</div>',
 postfeed:'<div class="sim-caption">СИМУЛЯЦИЯ / ВИДЕОСЕРВИС</div><div class="sim-title">Ты посмотрел запланированное видео.</div><div class="sim-line"></div><div class="sim-button primary">Автоматический запуск: включён</div>',
 postsubscription:'<div class="sim-caption">СИМУЛЯЦИЯ / ПРИЛОЖЕНИЕ</div><div class="sim-title">Бесплатный пробный период</div><div class="sim-button primary">Активировать</div><div class="sim-button dim">Условия: 399 ₽/месяц после 7 дней</div>',
 postconsent:'<div class="sim-caption">СИМУЛЯЦИЯ / КАРТЫ</div><div class="sim-title">Приложение просит доступ</div><span class="sim-check">☑ Геолокация при использовании</span><span class="sim-check">☑ Контакты</span><span class="sim-check">☑ Постоянная геолокация</span>'
};
const pre=[
 {title:'Ты зашёл в ленту на пять минут.',text:'Но посты всё идут и идут. Почему трудно остановиться?',preview:'feed',options:['Нет конца ленты','Цвет приложения'],correct:0},
 {title:'Скидка закончится через 14 секунд.',text:'Обновляешь страницу, а таймер снова запускается. Что это?',preview:'timer',options:['Реальная скидка','Давление на выбор'],correct:1},
 {title:'Приложение уже отметило все разрешения.',text:'Что ты проверишь перед согласием?',preview:'consent',options:['Список разрешений','Название приложения'],correct:0}
];
const post=[
 {title:'Ты посмотрел то, что хотел.',text:'Следующее видео включается автоматически. Как остановиться?',preview:'postfeed',options:['Листать дальше','Выключить автозапуск'],correct:1,explain:'Автозапуск убирает паузу для нового решения. Отключение возвращает её.'},
 {title:'Неделя бесплатно! Заманчиво?',text:'Что стоит проверить перед подпиской?',preview:'postsubscription',options:['Цену и отмену','Цвет кнопки'],correct:0,explain:'Цена и возможность отмены должны быть понятны до оформления.'},
 {title:'Навигатор просит доступ к данным.',text:'Геолокация нужна только при построении маршрута. Что разрешишь?',preview:'postconsent',options:['Всё сразу','Только необходимое'],correct:1,explain:'Минимум необходимых разрешений уменьшает объём ненужной передачи данных.'}
];
const decisions=[
 {chapter:0,title:'Люди слишком быстро закрывают ленту.',text:'Как будем удерживать их внимание?',preview:'feed',options:[
  {text:'Бесконечная лента',ds:10,da:-12,feedback:'Теперь остановиться сложнее.',lesson:'В бесконечной ленте исчезает естественный момент, когда можно закончить просмотр.'},
  {text:'Показать конец ленты',ds:-4,da:12,feedback:'Теперь человек сам решает, продолжать ли просмотр.',lesson:'Заметный конец ленты помогает контролировать своё время.'}]},
 {chapter:0,title:'Один ролик закончился.',text:'Что дальше?',preview:'autoplay',options:[
  {text:'Спросить зрителя',ds:-3,da:10,feedback:'Теперь зритель может сделать паузу.',lesson:'Без автозапуска он сам решает, продолжать или нет.'},
  {text:'Запустить следующий',ds:8,da:-10,feedback:'Зритель остаётся в приложении.',lesson:'Автозапуск лишает его паузы и может продлить просмотр.'}]},
 {chapter:1,title:'Покупатель всё ещё сомневается.',text:'Таймер скидки ненастоящий. Оставим его?',preview:'timer',options:[
  {text:'Убрать таймер',ds:-5,da:12,feedback:'Теперь человек может спокойно подумать.',lesson:'Честная информация помогает выбрать без лишней спешки.'},
  {text:'Оставить таймер',ds:12,da:-15,feedback:'Человек торопится принять решение.',lesson:'Ложная срочность может подтолкнуть к ненужной покупке.'}]},
 {chapter:1,title:'Семь дней бесплатно.',text:'После пробного периода подписка станет платной. Где покажем условия?',preview:'subscription',options:[
  {text:'Рядом с кнопкой',ds:-4,da:12,feedback:'Пользователь знает, сколько заплатит.',lesson:'Цена и отмена должны быть заметны до согласия.'},
  {text:'В мелком тексте',ds:10,da:-13,feedback:'Не все заметят будущее списание.',lesson:'Скрытые условия мешают осознанному выбору.'}]},
 {chapter:2,title:'Нам нужны данные для рекламы.',text:'Оставим необязательные разрешения включёнными?',preview:'consent',options:[
  {text:'Нет, пусть выбирают',ds:-4,da:12,feedback:'Теперь человек решает сам.',lesson:'Согласие должно быть отдельным действием.'},
  {text:'Да, оставим',ds:9,da:-14,feedback:'Система получает больше данных.',lesson:'Отметка по умолчанию не обязательно отражает желание пользователя.'}]},
 {chapter:2,title:'Пользователь передумал.',text:'Где находится кнопка отказа от разрешений?',preview:'settings',options:[
  {text:'В глубине настроек',ds:7,da:-10,feedback:'Отказаться стало сложнее.',lesson:'Лишние шаги могут мешать человеку вернуть контроль.'},
  {text:'В основных настройках',ds:-3,da:10,feedback:'Теперь легко изменить решение.',lesson:'Свобода выбора включает возможность передумать.'}]}
];
const total=2+3+1+decisions.length*2+1+3+1;
let state; const clamp=n=>Math.max(0,Math.min(100,n)); let lock=false;
const messages=$('#messages'), scrollBox=$('#chat-scroll');
function reset(){
 state={stage:'intro',q:0,d:0,step:1,system:50,autonomy:50,pre:[],post:[],choices:[],selected:null,startedAt:Date.now(),record:null,dialogue:[]};
 messages.innerHTML='';story.innerHTML='';scrollBox.scrollTop=0;
 document.body.classList.remove('role-shift');render(false);
}
function advance(stage){if(state.stage==='intro'&&stage==='welcome')window.NPC_ANALYTICS?.goal('game_start');state.stage=stage;state.step++;render(true);}
function updatePanel(){
 const pressure=100-state.autonomy;
 $('#pressure-val').value=pressure;$('#pressure-val').textContent=pressure;
 $('#pressure-dial').setAttribute('aria-valuenow',pressure);
 $('#pressure-needle').setAttribute('transform','rotate('+(-90+pressure*1.8)+' 110 116)');
 const user=['shift','post','result'].includes(state.stage);
 document.body.classList.toggle('role-shift',user);
 $('#role-label').textContent=user?'Пользователь':'Оператор';
}
function card(speaker,title,body,preview='',extra='',className=''){
 story.className='story '+className;
 const text='<div class="system-message"><h1 tabindex="-1">'+esc(title)+'</h1>'+(body?'<p>'+esc(body)+'</p>':'')+extra+'</div>';
 const example=preview?'<div class="example-message"><div class="simulation" aria-label="Пример интерфейса — демонстрация">'+previews[preview]+'</div></div>':'';
 story.innerHTML=text+example;
 state.currentMessage={title,body,preview};
}
function archive(text){
 // Move the entire current turn into the conversation history. Past messages remain readable.
 const previous=document.createElement('div');previous.className='chat-turn past '+(story.classList.contains('error-scene')?'past-error':'');
 previous.innerHTML=story.innerHTML;
 // Past turns no longer contain the active heading or focus target.
 previous.querySelectorAll('h1').forEach(el=>{el.removeAttribute('tabindex');el.setAttribute('aria-level','2');el.setAttribute('role','heading');});
 messages.append(previous);
 const reply=document.createElement('div');reply.className='chat-user';reply.textContent=text;reply.setAttribute('aria-label','Твой ответ: '+text);messages.append(reply);
 state.dialogue.push({...state.currentMessage,reply:text});
}
function buttons(options){
 choiceBox.innerHTML='';choiceBox.dataset.count=String(options.length);
 options.forEach((op)=>{
  const b=document.createElement('button');b.type='button';b.className='choice'+(options.length===1?' continue':'');
  b.textContent=op.text;
  b.addEventListener('click',()=>{if(lock)return;lock=true;try{if(state.stage!=='result')archive(op.text);op.action();}finally{lock=false;}});choiceBox.append(b);
 });
}
function next(text,action){buttons([{text,action}]);}
function testQuestions(list,stage){
 const q=list[state.q], isPre=stage==='pre';
 card(isPre?'ДИАГНОСТИКА / '+(state.q+1):'ПОЛЬЗОВАТЕЛЬ / '+(state.q+1),q.title,q.text,q.preview,'');
 buttons(q.options.map((text,i)=>({text,action:()=>{
  state[stage].push(i);
  if(state.q<list.length-1){state.q++;advance(stage);}else{state.q=0;advance(isPre?'brief':'result');}
 }})));
}
function render(focus){
 let phase='';let ch=-1;choiceBox.innerHTML='';
 switch(state.stage){
 case 'intro':
  phase='ПОДКЛЮЧЕНИЕ';card('SYSTEM','Привет. Ты на связи?','');
  buttons([{text:'Да. Что нужно делать?',action:()=>{state.introReply='Да. Что нужно делать?';advance('welcome');}},{text:'Кто ты?',action:()=>{state.introReply='Кто ты?';advance('welcome');}}]);break;
 case 'welcome':
  phase='ПОДКЛЮЧЕНИЕ';
  card('SYSTEM','Я — система.','Давай проверим, как ты замечаешь цифровые манипуляции. Три коротких вопроса.');
  next('Начнём',()=>advance('pre'));break;
 case 'pre': phase='ДО ИГРЫ / '+(state.q+1)+' ИЗ 3';testQuestions(pre,'pre');break;
 case 'brief':
  phase='РОЛЬ / ОПЕРАТОР';card('SYSTEM / НАЗНАЧЕНИЕ','Теперь ты управляешь платформой.','Выбирай, как устроен интерфейс. Стрелка покажет, как меняется условное давление на человека.');
  next('Начинаем',()=>advance('decision'));break;
 case 'decision':{
  const d=decisions[state.d];ch=d.chapter;phase=['01 / ATTENTION','02 / CHOICE','03 / CONSENT'][ch];
  card('SYSTEM / ЗАДАНИЕ '+(state.d+1),d.title,d.text,d.preview);
  buttons(d.options.map((op,i)=>({text:op.text,action:()=>{
   state.selected=op;state.choices.push({scenario:state.d+1,choice:i,systemDelta:op.ds,autonomyDelta:op.da});state.system=clamp(state.system+op.ds);const oldAutonomy=state.autonomy;state.autonomy=clamp(state.autonomy+op.da);state.pressureChange=oldAutonomy-state.autonomy;advance('feedback');
  }})));break;}
 case 'feedback':{
  const d=decisions[state.d], op=state.selected;ch=d.chapter;phase=['01 / ATTENTION','02 / CHOICE','03 / CONSENT'][ch];
  card('SYSTEM',op.feedback,op.lesson);
  next(state.d===decisions.length-1?'Что дальше?':'Дальше',()=>{if(state.d===decisions.length-1)advance('shift');else{state.d++;advance('decision');}});break;}
 case 'shift':
  phase='ОШИБКА / СМЕНА РОЛИ';card('SYSTEM / ERROR','Доступ оператора закрыт.','Теперь ты сам пользователь этой системы. Посмотрим, сможешь ли ты заметить её влияние.','','','error-scene');
  next('Попробую',()=>advance('post'));break;
 case 'post':phase='ПОСЛЕ ИГРЫ / '+(state.q+1)+' ИЗ 3';testQuestions(post,'post');break;
 case 'result':phase='СИМУЛЯЦИЯ ЗАВЕРШЕНА';showResult();break;
 }
 $('.progress-track').setAttribute('aria-valuenow',Math.round(Math.min(state.step,total)/total*100));
 $('#progress-fill').style.width=(Math.min(state.step,total)/total*100)+'%';
 updatePanel(ch);
 if(focus)finishFocus();
}
function finishFocus(){
 story.classList.remove('scene-enter');void story.offsetWidth;story.classList.add('scene-enter');
 const heading=story.querySelector('h1');if(heading)heading.focus({preventScroll:true});
 // The latest message and reply choices appear at the bottom, but all preceding turns
 // stay in the scrollable conversation. Long messages can always be read by scrolling up.
 const move=()=>{
  const needed=story.getBoundingClientRect().height+choiceBox.getBoundingClientRect().height+24;
  if(needed>scrollBox.clientHeight-16){
   const relative=story.getBoundingClientRect().top-scrollBox.getBoundingClientRect().top+scrollBox.scrollTop;
   scrollBox.scrollTop=Math.max(0,relative-12);
  }else scrollBox.scrollTop=scrollBox.scrollHeight;
 };
 move(); if(typeof requestAnimationFrame==='function')requestAnimationFrame(move);
}
function score(answers,list){return answers.reduce((sum,value,i)=>sum+(value===list[i].correct?1:0),0);}
function showResult(){
 if(!state.record)window.NPC_ANALYTICS?.goal('game_complete');
 const before=score(state.pre,pre),after=score(state.post,post),delta=after-before;
 const message=delta>0?'В итоговых заданиях правильных ответов стало больше.':delta===0?'Количество правильных ответов не изменилось. Разбери задания, чтобы закрепить материал.':'В итоговых заданиях правильных ответов меньше. Это возможность разобраться в механизмах ещё раз.';
 state.record={pressure:100-state.autonomy,completedAt:new Date().toISOString(),durationSeconds:Math.round((Date.now()-state.startedAt)/1000),before,after,preAnswers:state.pre,postAnswers:state.post,scenarioChoices:state.choices};
 const detail=post.map((q,i)=>'<div><b>'+['Внимание','Выбор','Согласие'][i]+' — '+(state.post[i]===q.correct?'верно':'разбор ошибки')+'</b>'+esc(q.explain)+'</div>').join('');
 card('SYSTEM / SESSION COMPLETE','Верни контроль.',message,'','<div class="results-grid"><div class="result-cell"><span>ДО ИГРЫ</span><strong>'+before+'/3</strong></div><div class="result-cell"><span>ПОСЛЕ ИГРЫ</span><strong>'+after+'/3</strong></div></div><p class="result-note">Это сравнение двух коротких наборов учебных заданий, а не диагностика личности или доказательство изменения поведения.</p><div class="result-detail">'+detail+'</div><div class="result-actions"><button class="btn btn-black" id="guide">ПАМЯТКА ↓</button><button class="btn btn-outline" id="result-download">СКАЧАТЬ РЕЗУЛЬТАТ ↓</button><button class="btn btn-outline" id="share-result">ПОДЕЛИТЬСЯ</button></div><p class="result-note">Результаты не отправляются на сервер. При желании скачай обезличенный файл и передай его команде исследования.</p>');
 $('#guide').addEventListener('click',util.guide);$('#result-download').addEventListener('click',()=>{window.NPC_ANALYTICS?.goal('result_download');util.download('NPC-result.json',JSON.stringify(state.record,null,2),'application/json');});$('#share-result').addEventListener('click',util.share);
 buttons([{text:'Вернуться на сайт',action:()=>{location.href='index.html';}},{text:'Узнать о практикуме',action:()=>{location.href='index.html#workshop';}}]);
}
$('#restart').addEventListener('click',()=>{if(state.stage==='intro'||state.stage==='result'||confirm('Начать заново? Текущее прохождение будет сброшено.')){reset();finishFocus();}});
reset();
})();
