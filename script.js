(() => {
  'use strict';
  const config = window.NPC_CONFIG || {};
  const goal = name => window.NPC_ANALYTICS?.goal(name);
  const toast = document.querySelector('#toast'); let timeout;
  function notify(message) {
    if (!toast) return;
    toast.textContent = message; toast.hidden = false;
    clearTimeout(timeout); timeout = setTimeout(() => {toast.hidden = true;}, 3500);
  }
  function download(name, body, type = 'text/plain;charset=utf-8') {
    const url = URL.createObjectURL(new Blob([body], {type}));
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function copy(text) {
    try { if (navigator.clipboard && window.isSecureContext) {await navigator.clipboard.writeText(text); return true;} } catch {}
    const field = document.createElement('textarea'); field.value = text;
    field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;'; const host = document.querySelector('dialog[open]') || document.body; host.append(field); field.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {} field.remove(); return ok;
  }
  function guide() {
    goal('guide_download');
    download('NPC-checklist.txt', "ARE WE BECOMING NPC? — Памятка после SYSTEM ERROR\n\n1. БЕСКОНЕЧНАЯ ЛЕНТА. Отключи автопроигрывание и заранее определи время просмотра.\n2. ЕЩЁ ОДИН РОЛИК. Если уже не интересно, сделай паузу. Необязательно ждать следующего видео.\n3. ИНФОРМАЦИОННЫЙ ПУЗЫРЬ. Ищи другие точки зрения, самостоятельно выбирай источники и меняй рекомендации.\n4. УВЕДОМЛЕНИЯ. Отключи необязательные уведомления, настрой ночной режим.\n5. КОНФЛИКТ. Не обязательно отвечать на провокацию; закрывай обсуждения, скрывай нежелательный контент.\n6. ТЁМНЫЕ ПАТТЕРНЫ. Проверь условия и возможность отказаться. Яркая кнопка не всегда означает нужное действие.\n\nЭто практические предложения, а не диагностика или требование отказаться от социальных сетей. Настройки зависят от конкретного приложения.\n\nДля дальнейшего чтения:\nOECD, Dark commercial patterns (2022), https://doi.org/10.1787/44f5e846-en\nAPA, Health advisory on social media use in adolescence (2023), https://www.apa.org/topics/social-media-internet/health-advisory-adolescent-social-media-use\n");
  }
  async function share() {
    goal('share_click');
    if (!config.projectUrl && location.protocol === 'file:') {notify('Ссылкой можно поделиться после публикации сайта.'); return;}
    const url = config.projectUrl || new URL('index.html', location.href).href;
    try { if (navigator.share) {await navigator.share({title:'ARE WE BECOMING NPC?',text:'Образовательная игра о цифровой самостоятельности',url}); return;} } catch(e) {if(e.name === 'AbortError')return;}
    if(await copy(url)) notify('Ссылка скопирована'); else notify('Скопируйте адрес страницы из браузера.');
  }
  window.NPC_UTIL = {notify,download,copy,guide,share};
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js');
    const observer = new IntersectionObserver(entries => {for(const item of entries) if(item.isIntersecting) {item.target.classList.add('visible'); observer.unobserve(item.target);}}, {threshold:.08});
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
  document.querySelectorAll('[data-share]').forEach(b=>b.addEventListener('click',share));
  document.querySelectorAll('[data-download-guide]').forEach(b=>b.addEventListener('click',guide));
  const dialog = document.querySelector('#inquiry-dialog');
  if (dialog) {
    const form = document.querySelector('#inquiry-form'), output = document.querySelector('#inquiry-text');
    const result = document.querySelector('#inquiry-result'), mail = document.querySelector('#inquiry-email');
    let kind = 'workshop';
    document.querySelectorAll('[data-open-inquiry]').forEach(b=>b.addEventListener('click',()=>{
      kind = b.hasAttribute('data-partner') ? 'partner' : 'workshop';
      goal(kind+'_open');
      document.querySelector('#inquiry-title').textContent = kind === 'partner' ? 'Предложить сотрудничество' : 'Запросить практикум';
      form.reset(); result.hidden = true; document.querySelector('#inquiry-status').textContent='';
      document.querySelector('#inquiry-note').textContent = config.contactEmail ? 'Подготовь письмо и открой почтовое приложение, чтобы отправить его команде.' : 'Заполни данные для подготовки письма. Адрес команды ещё не настроен: запрос можно скопировать или скачать.';
      dialog.showModal();
    }));
    document.querySelector('[data-close-dialog]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click', e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
    form.addEventListener('submit',e=>{
      e.preventDefault(); const data=new FormData(form);
      const subject = kind === 'partner' ? 'Партнёрство — ARE WE BECOMING NPC?' : 'Запрос на NPC WORKSHOP';
      output.value = subject+'\n\nОрганизация: '+data.get('organisation')+'\nКонтакт: '+data.get('contact')+'\nКомментарий: '+(data.get('message')||'—');
      result.hidden=false; mail.hidden=!config.contactEmail;
      if(config.contactEmail) mail.href='mailto:'+config.contactEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(output.value);
      result.scrollIntoView({block:'nearest',behavior:'smooth'});
      document.querySelector('#inquiry-status').textContent='Запрос подготовлен. Он ещё не отправлен.';
      goal(kind+'_request');
    });
    document.querySelector('[data-copy-inquiry]').addEventListener('click',async()=>{document.querySelector('#inquiry-status').textContent=await copy(output.value)?'Текст скопирован.':'Выделите и скопируйте текст вручную.';});
    document.querySelector('[data-save-inquiry]').addEventListener('click',()=>download('NPC-inquiry.txt',output.value));
  }
})();
