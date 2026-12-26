(() => {
'use strict';
const $=s=>document.querySelector(s), util=window.NPC_UTIL;
const story=$('#story'), choices=$('#choices'), history=$('#messages'), scroll=$('#chat-scroll');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const clamp=n=>Math.max(0,Math.min(100,n)), goal=n=>window.NPC_ANALYTICS?.goal(n);
// All scores and characters are fictional. The lesson badge is for learning, not for harming the character.
const chapters=[
 {name:'Крючок',symbol:'∞',code:'AUTOPLAY',mechanism:'Бесконечная лента и автоплей',setting:'Воспроизведение',
  lesson:'Когда контент не заканчивается сам, момент остановки легко пропустить. Автоплей убирает паузу, в которую ты мог решить, смотреть ли дальше.',
  tip:'Выключи автопроигрывание там, где это возможно. Следующее видео можно включить самому.',
  time:'20:15',scene:'Марк, 16 лет. Завтра он сдаёт фотопроект. До звонка другу осталось пять минут.',
  chat:'Марк → Саша: «Пять минут, я почти готов. Сейчас созвонимся».',
  turns:[
   {boss:'Первое видео закончилось. Пять минут — это нам даже рекламу толком показать не удастся.',ask:'Что будет на экране дальше?',
    opts:[
     {text:'Запустить следующее автоматически',r:8,b:-7,kind:'risk',event:'20:27 · Следующее видео включилось без отдельного выбора.',reply:'Марк: «Ой, уже двенадцать минут прошло».',reaction:'Вот! В отчёте уже красиво.'},
     {text:'Оставить Марку выбор',r:-5,b:1,kind:'care',event:'20:20 · Подборка закончилась.',reply:'Марк: «Всё, посмотрел. Пора звонить».',reaction:'Так быстро? Надеюсь, он ещё вернётся.'}]},
   {boss:'Саша уже пишет. Время заканчивать просмотр.',ask:'Оставим заметный конец подборки или продолжим?',
    opts:[
     {text:'Продолжить ленту',r:9,b:-9,kind:'risk',event:'20:43 · На экране ещё несколько видео. Сообщение от друга осталось без ответа.',reply:'Саша: «Ты где? Я уже полчаса жду».',reaction:'Плюс к удержанию. Минус к встрече — но встреча не в нашем отчёте.'},
     {text:'Показать конец подборки',r:-5,b:2,kind:'care',event:'Марк замечает, что просмотр можно закончить.',reply:'Марк: «Всё, я на связи».',reaction:'Минут меньше. Зато он ушёл без раздражения.'}]}],
  mock:[['Автоматический запуск','Вкл.'],['Следующее видео','Запустится само']],question:'Видео уже закончилось. Ты собирался уйти. Что изменишь?',answers:['Оставить автоплей','Выключить автоплей'],correct:1},
 {name:'Непредсказуемость',symbol:'↻',code:'VARIABLE REWARD',mechanism:'Ожидание нового контента',setting:'Время в приложении',
  lesson:'Иногда мы продолжаем листать не потому, что нам нравится текущий ролик, а в ожидании следующего интересного. Это возможная привычка, а не утверждение о работе мозга каждого человека.',
  tip:'Ловишь себя на бессмысленном пролистывании? Сделай паузу и вернись к тому, чем хотел заняться.',
  time:'21:05',scene:'Позже Марк снова открывает LOOP. Нужно найти пару идей для проекта.',
  chat:'Марк: «Хочу посмотреть, как другие снимают город ночью».',
  turns:[
   {boss:'Он пролистал уже несколько видео. Похоже, ни одно не подошло.',ask:'Что ему предложить?',
    opts:[
     {text:'Оставить бесконечную подборку',r:8,b:-8,kind:'risk',event:'Марк продолжает листать разные ролики.',reply:'Марк: «Этот не то. Может, следующий будет интереснее».',reaction:'Отлично, он ещё здесь.'},
     {text:'Дать короткую подборку по теме',r:-5,b:1,kind:'care',event:'На экране три ролика о ночной фотографии.',reply:'Марк: «Вот это мне как раз нужно».',reaction:'Задачу решил быстро. Неприятно для нашего хронометража.'}]},
   {boss:'Кажется, мысли о проекте ушли на второй план. Останавливаться ему всё равно придётся.',ask:'Что произойдёт теперь?',
    opts:[
     {text:'Пусть листает дальше',r:9,b:-10,kind:'risk',event:'21:32 · Марк так и не выбрал идею для проекта.',reply:'Марк: «Да сколько можно? Я уже даже не помню, зачем зашёл».',reaction:'Зато приложение прекрасно помнит его время просмотра.'},
     {text:'Предложить паузу',r:-5,b:3,kind:'care',event:'Марк закрывает подборку и возвращается к фотографиям.',reply:'Марк: «Пойду лучше доделаю свой проект».',reaction:'Хорошо. Не все минуты должны быть нашими.'}]}],
  mock:[['Время просмотра','Без ограничений'],['Напоминание о паузе','Выкл.']],question:'Ты замечаешь, что листаешь уже по привычке. Что поможет остановиться?',answers:['Настроить напоминание о паузе','Оставить как есть'],correct:0},
 {name:'Эхо-камера',symbol:'▣',code:'FILTER BUBBLE',mechanism:'Информационный пузырь',setting:'Рекомендации',
  lesson:'Если лента повторяет одну точку зрения, может показаться, что её разделяют все. Рекомендации — отобранная часть мира, а не объективная картина.',
  tip:'Проверь другие источники и взгляды. При необходимости меняй темы рекомендаций.',
  time:'21:55',scene:'Марк загрузил фотографии с телефона. Он открыл видео, автор которого говорит, что для хорошего снимка обязательно нужна дорогая камера.',
  chat:'Марк → Саша: «А если мои снимки выглядят хуже, потому что я снимаю на телефон?»',
  turns:[
   {boss:'Пользователь задержался на теме техники. Система заметила интерес.',ask:'Что покажем следующим?',
    opts:[
     {text:'Только похожие мнения',r:8,b:-8,kind:'risk',event:'В подборке повторяется одно и то же утверждение о дорогих камерах.',reply:'Марк: «Все говорят одно и то же. Наверное, они правы».',reaction:'Отлично, тема удерживает его внимание.'},
     {text:'Разные точки зрения',r:-5,b:2,kind:'care',event:'Появились фотографы, которые снимают на обычные телефоны.',reply:'Марк: «Хм, у них классные кадры. Может, не всё так просто».',reaction:'Разнообразие — тоже вариант. Записываю.'}]},
   {boss:'Марк хочет увидеть больше практических советов.',ask:'Кто будет решать, что появится в его ленте?',
    opts:[
     {text:'Оставить рекомендации как есть',r:9,b:-9,kind:'risk',event:'Лента всё больше состоит из публикаций об оборудовании.',reply:'Марк: «Столько роликов про камеры, а как снимать — ни одного».',reaction:'Зато тема стабильная.'},
     {text:'Дать ему выбрать другие темы',r:-5,b:3,kind:'care',event:'Марк выбирает ночную съёмку и композицию.',reply:'Марк: «Вот. Это уже пригодится для проекта».',reaction:'Пользователь нашёл то, ради чего пришёл.'}]}],
  mock:[['Темы ленты','Только похожие публикации'],['Другие источники','Не выбраны']],question:'Лента повторяет одно мнение. Как проверить, насколько оно распространено?',answers:['Посмотреть другие источники и темы','Довериться только своей ленте'],correct:0},
 {name:'Ночной охотник',symbol:'!',code:'FOMO & PUSH',mechanism:'Уведомления и страх пропустить важное',setting:'Уведомления',
  lesson:'Не каждое уведомление требует немедленной реакции. Обычная рекомендация может отвлечь от отдыха, даже если подождёт до завтра.',
  tip:'Убери ненужные уведомления и включи режим «Не беспокоить» на ночь.',
  time:'00:12',scene:'Марк закончил работу. Завтра вставать в семь. Телефон на тумбочке.',
  chat:'Марк → Саша: «Всё, спать. Завтра скину проект».',
  turns:[
   {boss:'Он лёг спать. А наши показатели ещё нет.',ask:'Когда отправим обычное уведомление?',
    opts:[
     {text:'Сейчас',r:9,b:-10,kind:'risk',event:'00:26 · Телефон засветился. Марк открыл приложение.',reply:'Марк: «Что там нового? А, ничего срочного».',reaction:'Он снова с нами!'},
     {text:'Завтра утром',r:-5,b:3,kind:'care',event:'Телефон остаётся тихим.',reply:'Марк: «Всем спокойной ночи».',reaction:'Придётся подождать до утра.'}]},
   {boss:'У приложения есть ночной режим. Его можно уважать.',ask:'Что выберем для остальной ночи?',
    opts:[
     {text:'Оставить обычные уведомления',r:9,b:-10,kind:'risk',event:'00:38 · На телефоне новое приглашение открыть ленту.',reply:'Марк: «Зачем я вообще опять полез в телефон?»',reaction:'Минута за минутой. Утром он, правда, может пожалеть.'},
     {text:'Не тревожить до утра',r:-5,b:4,kind:'care',event:'Обычные уведомления отложены до следующего дня.',reply:'Марк убирает телефон и закрывает глаза.',reaction:'В рабочем отчёте будет тишина. В спальне тоже.'}]}],
  mock:[['Несрочные уведомления','Вкл.'],['Ночной режим','Выкл.']],question:'Ты собираешься спать. Как убрать обычные ночные уведомления?',answers:['Оставить всё включённым','Настроить «Не беспокоить»'],correct:1},
 {name:'Конфликт',symbol:'↯',code:'OUTRAGE BAIT',mechanism:'Конфликт как источник вовлечения',setting:'Контент',
  lesson:'Много комментариев не гарантирует, что публикация полезна. Иногда люди возвращаются потому, что спор их раздражает.',
  tip:'Не чувствуй себя обязанным отвечать на провокацию. Можно закрыть обсуждение или скрыть нежелательный контент.',
  time:'15:40',scene:'На следующий день Марк сдал фотопроект. В дороге домой увидел спор о фотографиях под одним роликом.',
  chat:'Марк: «Не понимаю, зачем они ругаются из-за такой мелочи».',
  turns:[
   {boss:'Под видео уже много ответов. Люди возвращаются снова и снова.',ask:'Что будет в следующей подборке?',
    opts:[
     {text:'Продолжить показывать спор',r:9,b:-9,kind:'risk',event:'В обсуждении появляется новый ответ. Марк возвращается к комментариям.',reply:'Марк: «Я же просто написал своё мнение!»',reaction:'Комментарии растут. Ровно то, что видит руководство.'},
     {text:'Предложить другой контент',r:-5,b:1,kind:'care',event:'Лента перестаёт возвращать Марка в спор.',reply:'Марк: «Ладно, не буду продолжать».',reaction:'Обсуждение остывает.'}]},
   {boss:'Марк снова видит обсуждение. У него есть возможность его закрыть.',ask:'Как поступим с нежелательным контентом?',
    opts:[
     {text:'Не менять подборку',r:9,b:-10,kind:'risk',event:'16:12 · Марк всё ещё читает ответы.',reply:'Марк: «Полчаса спорю с человеком, которого даже не знаю».',reaction:'В отчёте — активность. В жизни — полчаса.'},
     {text:'Дать скрыть обсуждение',r:-5,b:3,kind:'care',event:'Марк выбирает «Не интересно» и выходит из обсуждения.',reply:'Марк: «Вот, так спокойнее».',reaction:'Меньше конфликтов. Пусть будет.'}]}],
  mock:[['Провокационное обсуждение','Снова в ленте'],['Управление контентом','Доступно']],question:'Спор раздражает, но лента постоянно возвращает к нему. Что сделать?',answers:['Продолжить отвечать','Скрыть обсуждение'],correct:1},
 {name:'Тёмный лабиринт',symbol:'×',code:'DARK PATTERNS',mechanism:'Тёмные паттерны',setting:'Аккаунт',
  lesson:'Интерфейс может подталкивать к выгодному компании варианту и затруднять отказ. Например, если путь выхода неясен, а возможность остаться заметнее.',
  tip:'Проверяй условия и ищи понятный способ отказа. Яркая кнопка не всегда означает нужное действие.',
  time:'19:00',scene:'После двух дней с LOOP Марк хочет отдохнуть от приложения. Он открывает настройки.',
  chat:'Марк: «Хочу на неделю уйти из ленты. Где тут настройки аккаунта?»',
  turns:[
   {boss:'Он собирается оставить нас. В отчёте это будет выглядеть не лучшим образом.',ask:'Как должен выглядеть экран управления аккаунтом?',
    opts:[
     {text:'Оставить неудобный путь отказа',r:8,b:-10,kind:'risk',event:'Марк не сразу находит нужную настройку.',reply:'Марк: «Почему просто выйти так сложно?»',reaction:'Формально он всё ещё здесь. Но настроение явно не то.'},
     {text:'Показать ясные варианты',r:-5,b:2,kind:'care',event:'На экране понятны условия деактивации и удаления.',reply:'Марк: «Наконец-то нашёл».',reaction:'Нам не нравится потеря пользователей. Ему — возможность выбора.'}]},
   {boss:'Последнее решение за тобой. Он точно хочет уйти.',ask:'Что произойдёт с аккаунтом?',
    opts:[
     {text:'Оставить лишнее препятствие',r:8,b:-11,kind:'risk',event:'Марк видит ещё один шаг вместо завершения действия.',reply:'Марк: «Всё. Я устал разбираться с этим приложением».',reaction:'С таким отношением пользователь может и не вернуться.'},
     {text:'Разрешить уйти без препятствий',r:-5,b:3,kind:'care',event:'Действие завершено. Марк выходит из приложения.',reply:'Марк: «Вот и всё. Если захочу, потом вернусь».',reaction:'Пользователь ушёл. Это его решение.'}]}],
  mock:[['Удаление аккаунта','Путь неясен'],['Остаться','Заметный вариант']],question:'Какой интерфейс действительно оставляет пользователю выбор?',answers:['Понятный доступ к отказу','Дополнительные препятствия'],correct:0}
];
const intro=[
 {title:'Ты новый стажёр?',text:'Привет. Добро пожаловать в LOOP. Мы делаем ленту коротких видео.',answers:['А что нужно делать?','Да, готов.']},
 {title:'У нас всё просто.',text:'Чем дольше люди смотрят видео, тем больше возможностей показать рекламу. Тебе предстоит управлять одной лентой.',answers:['Чьей?']},
 {title:'Знакомься, Марк.',text:'Ему 16. Он любит фотографировать, завтра сдаёт проект, а сегодня у него ещё дела. Ты будешь решать, как работает его лента.',answers:['Что от меня требуется?']},
 {title:'Нужен баланс.',text:'Удержание показывает, останется ли Марк в нашей истории. Ресурс — условная шкала его времени и сил. Если одна шкала обнулится, стажировка закончится досрочно. Всё вымышлено: это не показатели психического здоровья.',answers:['Начать смену.']}
];
let state,timer=null,locked=false;
const reset=()=>{
 clearInterval(timer);timer=null;
 state={stage:'intro',intro:0,round:0,turn:0,r:60,b:100,decisions:[],earned:new Set(),solved:new Set(),mistakes:{},challenge:false,deadline:null,expired:false,completed:false,ending:null};
 history.replaceChildren();scroll.scrollTop=0;render(false);
};
function block(speaker,title,paragraphs=[],cls='',extra=''){
 const head=title?'<h1 tabindex="-1">'+esc(title)+'</h1>':'';
 return '<article class="message '+cls+'"><span class="speaker">'+esc(speaker)+'</span>'+head+paragraphs.filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+extra+'</article>';
}
function archive(reply){
 for(const current of Array.from(story.children)){
  const past=current.cloneNode(true);
  past.querySelectorAll('h1').forEach(el=>{const h=document.createElement('h2');h.textContent=el.textContent;el.replaceWith(h);});
  past.querySelectorAll('button,.settings-grid').forEach(el=>el.remove());
  past.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));history.append(past);
 }
 if(reply){const el=document.createElement('div');el.className='user-reply';el.textContent=reply;history.append(el);}
}
function options(items,save=true){
 choices.replaceChildren();choices.dataset.count=String(items.length);
 items.forEach(item=>{const b=document.createElement('button');b.type='button';b.className='choice';b.textContent=item.text;b.addEventListener('click',()=>{if(locked)return;locked=true;try{if(save)archive(item.text);item.act();}finally{locked=false;}});choices.append(b);});
}
function go(stage){state.stage=stage;render(true);}
function update(){
 const final=['settings','task','task-feedback','result'].includes(state.stage);
 $('#stats').hidden=final;$('#final-metric').hidden=!final;
 $('#role').textContent=final?'ПОЛЬЗОВАТЕЛЬ':'СТАЖЁР';
 $('#chapter').textContent=state.stage==='intro'?'ПОДКЛЮЧЕНИЕ':state.stage==='shift'?'СМЕНА РОЛИ':final?(state.stage==='result'?'СЕАНС ЗАВЕРШЁН':'TAKE BACK CONTROL'):String(state.round+1).padStart(2,'0')+' / 06 — '+chapters[state.round].code;
 $('#retention-value').textContent=state.r+'%';$('#retention-bar').setAttribute('aria-valuenow',state.r);$('#retention-bar span').style.width=state.r+'%';
 $('#resource-value').textContent=state.b+'%';$('#resource-meter').setAttribute('aria-valuenow',state.b);$('#needle').setAttribute('transform','rotate('+(-90+state.b*1.8)+' 90 85)');
 $('#badges').innerHTML=chapters.map((c,i)=>'<span class="badge '+(state.earned.has(i)||state.solved.has(i)?'earned':'')+'" data-i="'+i+'" title="'+esc(c.name+(state.earned.has(i)||state.solved.has(i)?' — изучено':' — ещё не изучено'))+'" aria-label="'+esc(c.name)+'">'+esc(c.symbol)+'</span>').join('');
 $('#found-count').textContent=state.solved.size+' / 6';
 $('#challenge-clock').hidden=!state.challenge||state.solved.size===6||!final||state.stage==='result';
 if(state.challenge)$('#challenge-clock').textContent=state.expired?'Без таймера':Math.max(0,Math.ceil((state.deadline-Date.now())/1000))+' с';
}
function decide(i){
 const op=chapters[state.round].turns[state.turn].opts[i],oldR=state.r,oldB=state.b;
 state.r=clamp(state.r+op.r);state.b=clamp(state.b+op.b);
 const d={round:state.round,turn:state.turn,choice:i,kind:op.kind,deltaR:state.r-oldR,deltaB:state.b-oldB};
 state.decisions.push(d);state.last=d;
 if(state.b===0)state.ending='resource';else if(state.r===0||state.round===5&&state.turn===1&&op.kind==='care')state.ending='departure';
 if(state.turn===1||state.ending)state.earned.add(state.round);
 go('feedback');
}
function beginNext(){
 if(state.ending||state.round===5&&state.turn===1)return go('shift');
 if(state.turn===0){state.turn=1;go('round');}else{state.turn=0;state.round++;go('round');}
}
function startSettings(timed){
 state.challenge=timed;state.deadline=timed?Date.now()+60000:null;
 if(timed)timer=setInterval(tick,250);
 go('settings');tick();
}
function tick(){
 if(!state.challenge||state.expired||state.solved.size===6){clearInterval(timer);timer=null;return;}
 const n=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));
 if(!n){state.expired=true;clearInterval(timer);timer=null;}
 $('#challenge-clock').textContent=state.expired?'Без таймера':n+' с';
}
function settings(){
 const done=state.solved.size===6;
 const list='<div class="settings-grid">'+chapters.map((c,i)=>'<button type="button" class="setting-choice" data-setting="'+i+'" '+(state.solved.has(i)?'disabled':'')+'><span>'+esc(c.setting)+'</span><small>'+(state.solved.has(i)?'✓ Готово':'→')+'</small></button>').join('')+'</div>';
 story.innerHTML=block('ТВОЙ АККАУНТ',done?'Все настройки проверены.':'Что изменишь?', [done?'Теперь посмотрим, какие решения ты принимал в роли стажёра.':'Выбери раздел и найди способ вернуть контроль. Это учебная модель: настройки реального аккаунта не меняются.'], '',list);
 story.querySelectorAll('[data-setting]:not(:disabled)').forEach(b=>b.onclick=()=>{state.task=Number(b.dataset.setting);go('task');});
 options(done?[{text:'Посмотреть итог',act:()=>go('result')}]:[],false);
}
function profile(){
 const risk=state.decisions.filter(d=>d.kind==='risk').length,care=state.decisions.length-risk;
 const rank=chapters.map((c,i)=>({i,score:state.decisions.filter(d=>d.round===i&&d.kind==='risk').length})).sort((a,b)=>b.score-a.score||a.i-b.i);
 let title,body,cls='';
 if(risk>care){title='МЕТРИКИ ПРЕЖДЕ ВСЕГО';body='Ты часто выбирал решения, которые удерживали Марка в приложении. Показатели компании росли, но его собственные планы иногда уходили на второй план.';cls='risk';}
 else if(care>risk){title='ЧЕЛОВЕК ВАЖНЕЕ';body='Ты чаще оставлял Марку возможность выбрать, когда остановиться и что посмотреть. Не всегда это выгодно компании, зато у пользователя остаётся пространство для своих решений.';cls='balance';}
 else{title='НА ГРАНИ БАЛАНСА';body='Ты пытался совместить интересы платформы и интересы Марка. В этом и заключается конфликт: то, что повышает показатели сервиса, не обязательно полезно человеку.';}
 // Advice follows risk choices first and retry needs second; fill only with relevant unique chapters.
 const selected=rank.sort((a,b)=>(b.score*10+(state.mistakes[b.i]||0))-(a.score*10+(state.mistakes[a.i]||0))||a.i-b.i).slice(0,3).map(x=>chapters[x.i]);
 const ending=state.ending==='resource'?'Марк устал от приложения и закрыл его. Стажировка закончилась досрочно.':state.ending==='departure'?'Марк решил уйти. Платформа потеряла пользователя, но возможность уйти — нормальное право человека.':'Стажировка завершена. Марк сам решит, возвращаться ли в LOOP.';
 const example=state.decisions.find(d=>d.kind==='risk');
 const specific=example?chapters[example.round].turns[example.turn].opts[example.choice].event:'Ты оставлял Марку возможность остановиться.';
 return {title,body,cls,selected,ending,specific};
}
async function downloadCard(p){
 try{
  if(document.fonts?.ready)await document.fonts.ready;
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext('2d');
  if(!ctx)throw Error('Canvas unavailable');
  const bg=p.cls==='risk'?'#F2FF00':p.cls==='balance'?'#39DD10':'#3213FF',fg=p.cls?'#111111':'#FFFFFF';
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);ctx.fillStyle=fg;ctx.textBaseline='top';
  const font=(size)=>{ctx.font=size+'px "Idealist Sans", Arial, sans-serif';};
  function wrap(t,x,y,width,size,line){font(size);const words=t.split(/\s+/);let row='';for(const w of words){const v=row?row+' '+w:w;if(row&&ctx.measureText(v).width>width){ctx.fillText(row,x,y);y+=line;row=w;}else row=v;}if(row){ctx.fillText(row,x,y);y+=line;}return y;}
  font(24);ctx.fillText('ARE WE BECOMING NPC? / SYSTEM ERROR',64,58);
  let y=wrap(p.title,64,140,952,86,88)+30;
  for(let i=0;i<12;i++){ctx.fillStyle=fg;ctx.fillRect(64+i*80,y+(i%3)*9,57,38+(i%3)*8);}y+=95;ctx.fillStyle=fg;
  y=wrap(p.body,64,y,952,35,43)+36;
  font(27);ctx.fillText('ТРИ ВЕЩИ, КОТОРЫЕ МОЖНО ИЗМЕНИТЬ',64,y);y+=54;
  p.selected.forEach((c,i)=>{y=wrap((i+1)+'. '+c.tip,64,y,952,32,40)+18;});
  font(26);ctx.fillText('Это результат симуляции, не оценка личности.',64,1250);
  font(26);ctx.fillText('ТВОЁ ВНИМАНИЕ ПРИНАДЛЕЖИТ ТЕБЕ.',64,1290);
  canvas.toBlob(blob=>{if(!blob){util.notify('Не удалось создать карточку.');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='NPC-architect.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);goal('result_download');},'image/png');
 }catch(e){util.notify('Не удалось создать PNG. Памятку можно скачать отдельно.');}
}
function result(){
 if(!state.completed){state.completed=true;clearInterval(timer);timer=null;goal('game_complete');}
 const p=profile(),list=p.selected.map(c=>'<div><b>'+esc(c.mechanism)+'</b><p>'+esc(c.tip)+'</p></div>').join('');
 const card='<div class="result-card '+p.cls+'"><span class="result-code">SYSTEM ERROR / ТВОЯ СТРАТЕГИЯ</span><h2>'+esc(p.title)+'</h2><div class="result-stripes" aria-hidden="true">'+Array(12).fill('<span></span>').join('')+'</div><p>'+esc(p.body)+'</p></div>';
 const extra=card+'<p style="margin-top:16px">'+esc(p.ending)+'</p><p>'+esc(p.specific)+'</p><p>Тебе не обязательно отказываться от социальных сетей. Важно, чтобы решение оставалось за тобой.</p><div class="result-list">'+list+'</div><p class="round-note">Ты разобрал 6 настроек. Это результат игры, не оценка личности и не доказательство изменения поведения.</p><div class="result-actions"><button type="button" id="result-download">Скачать карточку PNG ↓</button><button type="button" id="guide">Полная памятка ↓</button><button type="button" id="share-result">Поделиться игрой ↗</button></div>';
 story.innerHTML=block('ИТОГ','Верни себе контроль.',[],'',extra);
 $('#result-download').onclick=()=>downloadCard(p);$('#guide').onclick=()=>util.guide();$('#share-result').onclick=()=>util.share();
 options([{text:'Вернуться на сайт',act:()=>location.href='index.html'},{text:'Узнать о практикуме',act:()=>location.href='index.html#workshop'}],false);
}
function render(focus){
 choices.replaceChildren();
 const c=chapters[state.round],t=c.turns[state.turn];
 switch(state.stage){
 case 'intro':{
  const a=intro[state.intro];
  story.innerHTML=block('БОСС',a.title,[a.text],'',state.intro===0?'<p class="round-note">Сюжетная игра · вымышленные персонажи · 6 глав</p>':'');
  options(a.answers.map(text=>({text,act:()=>{if(state.intro===0)goal('game_start');if(state.intro<intro.length-1){state.intro++;render(true);}else go('round');}})));break;}
 case 'round':{
  story.innerHTML=(state.turn===0?block(c.time+' / СОБЫТИЕ','',[c.scene],'event')+block('ПЕРЕПИСКА','',[c.chat],'person'):'')+block('БОСС',t.ask,[t.boss]);
  options(t.opts.map((o,i)=>({text:o.text,act:()=>decide(i)})));break;}
 case 'feedback':{
  const d=state.last,o=c.turns[d.turn].opts[d.choice],fmt=n=>(n>0?'+':'')+n;
  const delta='<div class="delta"><span>Удержание '+fmt(d.deltaR)+'</span><span>Ресурс '+fmt(d.deltaB)+'</span></div>';
  story.innerHTML=block('СОБЫТИЕ','',[o.event],'event')+block('МАРК / ПЕРЕПИСКА','',[o.reply],'person')+block('БОСС','',[o.reaction],'',delta);
  if(state.turn===1||state.ending){story.innerHTML+=block('МЕХАНИЗМ ИЗУЧЕН','',[],'lesson','<div class="lesson-badge"><span class="lesson-icon">'+esc(c.symbol)+'</span><h1 tabindex="-1">'+esc(c.name)+'</h1></div><p>'+esc(c.lesson)+'</p><p class="tip">'+esc(c.tip)+'</p>');}
  options([{text:state.ending||state.round===5&&state.turn===1?'Закончить стажировку':state.turn===0?'Продолжить':'Следующая глава',act:beginNext}]);break;}
 case 'shift':{
  const reason=state.ending==='resource'?'Марку стало слишком некомфортно. Он закрыл приложение. Стажировка закончилась.':state.ending==='departure'?'Марк вышел из приложения. Для платформы это потеря пользователя. Для него — собственное решение.':'Смена закончена.';
  story.innerHTML=block('БОСС','',[reason,'Ты решал, что Марк увидит, когда он получит уведомление и сможет ли легко уйти.'], '')+block('SESSION COMPLETE','SYSTEM ERROR',['Следующий аккаунт в симуляции готов к подключению.'],'shift','<p><strong>НОВЫЙ ПОЛЬЗОВАТЕЛЬ: ТЫ.</strong></p><p>Теперь попробуй вернуть контроль над вымышленным аккаунтом. Выбери спокойный режим или вызов на минуту.</p>');
  options([{text:'Без таймера',act:()=>startSettings(false)},{text:'Вызов: 60 секунд',act:()=>startSettings(true)}]);break;}
 case 'settings':settings();break;
 case 'task':{
  const q=chapters[state.task],mock='<div class="mock"><span class="mock-label">LOOP / УЧЕБНЫЕ НАСТРОЙКИ</span>'+q.mock.map(([a,b])=>'<div class="mock-line"><span>'+esc(a)+'</span><span>'+esc(b)+'</span></div>').join('')+'</div>';
  story.innerHTML=block('ТВОЙ АККАУНТ',q.setting,[q.question],'',mock);
  options(q.answers.map((text,i)=>({text,act:()=>{state.lastCorrect=i===q.correct;if(state.lastCorrect)state.solved.add(state.task);else state.mistakes[state.task]=(state.mistakes[state.task]||0)+1;go('task-feedback');}})));break;}
 case 'task-feedback':{
  const q=chapters[state.task];story.innerHTML=block('SYSTEM',state.lastCorrect?'Настройка изменена.':'Попробуй ещё раз.',[state.lastCorrect?q.tip:q.lesson], 'lesson');
  options([{text:state.lastCorrect?'К настройкам':'Вернуться к вопросу',act:()=>go(state.lastCorrect?'settings':'task')}]);break;}
 case 'result':result();break;
 }
 update();
 if(focus){
  const h=story.querySelector('h1');if(h)h.focus({preventScroll:true});
  const move=()=>{const needed=story.getBoundingClientRect().height+choices.getBoundingClientRect().height+25;scroll.scrollTop=needed>scroll.clientHeight?Math.max(0,story.getBoundingClientRect().top-scroll.getBoundingClientRect().top+scroll.scrollTop-10):scroll.scrollHeight;};
  move();requestAnimationFrame(move);
 }
}
$('#restart').onclick=()=>{if(state.stage==='intro'||state.stage==='result'||confirm('Начать заново? Текущее прохождение будет сброшено.'))reset();};
reset();
})();
