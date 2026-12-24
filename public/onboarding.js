// کدام دکمه باید فوکوس بگیرد تا Tab از پنجره بیرون نرود؟ (null = رفتار عادی مرورگر)
function trapTarget(n, cur, shift) {
  if (!n) return null;
  if (cur < 0) return shift ? n - 1 : 0;
  if (shift && cur === 0) return n - 1;
  if (!shift && cur === n - 1) return 0;
  return null;
}
function showIntro(force) {
  if (!force && localStorage.getItem('seenIntro')) return;
  const S = [
    { e: '🐙', t: 'به آکادمی میکروتیک خوش آمدی!', p: 'اینجا شبکه را قدم‌به‌قدم یاد می‌گیری. هر درس یک انیمیشن از مسیر بسته‌ها و دستورهای واقعی RouterOS دارد.' },
    { e: '🧪', t: 'بعد از هر درس تمرین کن', p: 'در آزمایشگاه دستور می‌نویسی و دستگاه‌های شبکه یکی‌یکی بیدار می‌شوند. اگر گیر کردی، راهنما کنارت است.' },
    { e: '🏆', t: 'ستاره، سطح و گواهی بگیر', p: 'با ثبت‌نام، پیشرفتت ذخیره می‌شود. همه‌ی درس‌ها را تمام کن، در آزمون ۷۰٪ بگیر و گواهی پایان دوره را چاپ کن.' }
  ];
  let i = 0;
  const prev = document.activeElement;           // برای برگرداندن فوکوس بعد از بسته شدن
  const el = document.createElement('div');
  el.className = 'intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'معرفی سایت');
  const onKey = e => {
    if (e.key === 'Escape') return close();
    if (e.key === 'Tab') {                         // فوکوس داخل پنجره می‌ماند (حلقه بین دکمه‌ها)
      const f = [...el.querySelectorAll('button')], t = trapTarget(f.length, f.indexOf(document.activeElement), e.shiftKey);
      if (t !== null) { e.preventDefault(); f[t].focus(); }
    }
  };
  const close = () => { localStorage.setItem('seenIntro', '1'); el.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); };
  const draw = () => {
    const s = S[i];
    el.innerHTML = `<div class="intro-card"><div class="intro-e">${s.e}</div><h2>${s.t}</h2><p>${s.p}</p>
    <div class="dots">${S.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="nav" style="justify-content:center"><button class="btn ghost" id="skip">رد کردن</button><button class="btn" id="nx">${i === S.length - 1 ? 'شروع کنیم!' : 'بعدی'}</button></div></div>`;
    el.querySelector('#skip').onclick = close;
    const nx = el.querySelector('#nx');
    nx.onclick = () => { if (i === S.length - 1) close(); else { i++; draw(); } };
    nx.focus();
  };
  document.body.appendChild(el); document.addEventListener('keydown', onKey); draw();
}
document.getElementById('help').onclick = () => showIntro(true);
showIntro();
