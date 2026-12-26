(() => {
  'use strict';
  const ID=115767651, KEY='npc.analytics.v2', OFF='disableYaCounter'+ID;
  let consent=null, initialized=false;
  try {const saved=localStorage.getItem(KEY);if(saved==='yes'||saved==='no')consent=saved;} catch {}
  window[OFF]=consent!=='yes';
  const goals=new Set(['game_start','game_complete','guide_download','share_click','workshop_open','workshop_request','partner_open','partner_request','result_download']);
  function enable(){
    window[OFF]=false;
    if(initialized)return;
    initialized=true;
    window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments);};
    window.ym.l=1*new Date();
    const tag=document.createElement('script');tag.async=true;tag.src='https://mc.yandex.ru/metrika/tag.js?id='+ID;
    document.head.appendChild(tag);
    window.ym(ID,'init',{ssr:true,webvisor:false,clickmap:false,ecommerce:false,trackLinks:false,accurateTrackBounce:true,disableYtm:true});
  }
  window.NPC_ANALYTICS={goal(name){
    if(consent==='yes'&&initialized&&goals.has(name)&&typeof window.ym==='function'){
      try{window.ym(ID,'reachGoal',name);}catch{}
    }
  }};
  const box=document.createElement('section');
  box.id='analytics-notice';box.className='analytics-notice';box.setAttribute('aria-label','Настройки статистики');box.hidden=true;
  box.innerHTML='<div><p><strong>Статистика проекта</strong></p><p>Если тебе уже 18 лет, можешь разрешить Яндекс Метрике считать посещения и общие действия на сайте. Не отправляем ответы и игровые результаты; Вебвизор отключён. Если тебе меньше 18 или ты не хочешь делиться статистикой — откажись. Игра доступна в любом случае. <a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener noreferrer">Политика Яндекса ↗</a></p></div><div class="analytics-actions"><button type="button" data-choice="no">Отказаться</button><button type="button" data-choice="yes">Мне 18+, разрешить</button></div>';
  document.body.append(box);
  const close=()=>{box.hidden=true;};
  function choose(value){
    consent=value;try{localStorage.setItem(KEY,value);}catch{}
    if(value==='yes')enable();else window[OFF]=true;
    close();
  }
  box.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.choice)));
  document.querySelectorAll('[data-analytics-settings]').forEach(b=>b.addEventListener('click',()=>{box.hidden=!box.hidden;}));
  if(consent==='yes')enable();else if(consent===null)box.hidden=false;
})();
