if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
let installEvt = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); installEvt = e;
  const b = document.createElement('button');
  b.className = 'themebtn'; b.title = 'نصب برنامه'; b.setAttribute('aria-label', 'نصب برنامه روی دستگاه'); b.innerHTML = icon('install');
  b.onclick = async () => { installEvt.prompt(); await installEvt.userChoice; b.remove(); installEvt = null; };
  document.querySelector('.foot-btns').prepend(b);
});
