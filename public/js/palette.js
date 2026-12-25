// جستجوی سریع: Ctrl+K (یا /) یا دکمه‌ی کنار لوگو
const PAL = { items: null };
async function palItems() {
  if (PAL.items) return PAL.items;
  const [ls, ms] = await Promise.all([fetch('/api/lessons').then(r => r.json()).catch(() => []), fetch('/api/scenarios').then(r => r.json()).catch(() => [])]);
  const pages = [['مسیر یادگیری (خانه)', '#/', '🏠'], ['آزمایشگاه', '#/lab', '🧪'], ['آزمون MTCNA', '#/exam', '📝'], ['پیشرفت من', '#/profile', '📈'], ['جدول امتیازات', '#/board', '🏆'], ['سرفصل‌های دوره', '#/about', '📋'], ['درباره‌ی پروژه', '#/project', '🧑‍🍳'], ['گواهی پایان دوره', '#/cert', '🎓']];
  const items = [...pages.map(([t, href, icon]) => ({ t, sub: 'صفحه', href, icon, x: '' })),
    ...(Array.isArray(ls) ? ls : []).map(l => ({ t: l.title, sub: 'درس · ' + l.level, href: '#/' + l.slug, icon: '📖', x: l.summary })),
    ...(Array.isArray(ms) ? ms : []).map(m => ({ t: m.title, sub: 'ماموریت' + (m.n ? ' · ' + m.n + ' مرحله' : ''), href: '#/lab/' + m.slug, icon: m.icon || '🧪', x: m.story }))];
  if (items.length > pages.length) PAL.items = items;      // در حالت آفلاین/خطا ذخیره نمی‌شود تا دوباره تلاش شود
  return items;
}
function openPalette() {
  if (document.querySelector('.pal')) return;
  const prev = document.activeElement;
  let res = [], sel = 0;
  const el = document.createElement('div');
  el.className = 'pal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'جستجوی سریع');
  el.innerHTML = `<div class="pal-box"><input id="pal-q" type="text" placeholder="جستجوی درس، ماموریت یا صفحه…" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="pal-list">
    <ul id="pal-list" role="listbox"></ul><div class="pal-hint"><kbd>↑</kbd><kbd>↓</kbd> انتخاب · <kbd>Enter</kbd> رفتن · <kbd>Esc</kbd> بستن</div></div>`;
  document.body.appendChild(el);
  const q = el.querySelector('#pal-q'), list = el.querySelector('#pal-list');
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey, true); if (prev && prev.focus) prev.focus(); };
  const draw = () => {
    list.innerHTML = res.length ? res.map((r, i) => `<li id="pal-o${i}" role="option" aria-selected="${i === sel}" class="${i === sel ? 'on' : ''}" data-i="${i}"><span class="pi">${esc(r.icon)}</span><span><b>${esc(r.t)}</b><small>${esc(r.sub)}</small></span></li>`).join('') : '<li class="pal-empty">نتیجه‌ای پیدا نشد</li>';
    q.setAttribute('aria-activedescendant', res.length ? 'pal-o' + sel : '');
    const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const go = i => { const r = res[i]; if (!r) return; close(); location.hash = r.href; };
  const run = async () => { const items = await palItems(); res = palFilter(items, q.value); sel = 0; draw(); };
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = res.length ? (sel + 1) % res.length : 0; draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = res.length ? (sel - 1 + res.length) % res.length : 0; draw(); }
    else if (e.key === 'Enter') { e.preventDefault(); go(sel); }
    else if (e.key === 'Tab') e.preventDefault();          // فوکوس داخل پنجره می‌ماند
  };
  document.addEventListener('keydown', onKey, true);
  q.addEventListener('input', run);
  list.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) go(+li.dataset.i); });
  el.addEventListener('mousedown', e => { if (e.target === el) close(); });
  q.focus(); run();
}
document.addEventListener('keydown', e => {
  const t = e.target || {}, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); openPalette(); }
});
document.getElementById('palbtn').onclick = openPalette;
