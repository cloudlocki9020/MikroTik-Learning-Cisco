async function api(m, u, b) {
  const r = await fetch(u, { method: m, headers: hdr(), body: b ? JSON.stringify(b) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { alert(d.error || 'خطا'); throw new Error(d.error); }
  return d;
}
const TEMPLATES = {
  lessons: { order: 99, slug: 'new-lesson', title: 'درس جدید', level: 'MTCNA', summary: '', scene: { nodes: [{ id: 'a', label: 'PC', x: 100, y: 150, type: 'pc' }, { id: 'r', label: 'روتر', x: 400, y: 150, type: 'router' }], links: [['a', 'r']] }, steps: [{ title: 'مرحله ۱', text: '', say: '', cmd: '', hop: ['a', 'r'] }], quiz: [{ q: '', options: ['', ''], answer: 0, why: '' }] },
  scenarios: { order: 99, slug: 'new-mission', icon: '🧪', title: 'ماموریت جدید', story: '', nodes: [{ id: 'r', label: 'روتر', type: 'router', x: 200, y: 160 }, { id: 'pc', label: 'PC', type: 'pc', x: 450, y: 160 }], links: [['r', 'pc']], bad: [], start: { nodes: ['r'], links: [] }, steps: [{ goal: '', hint: '', expect: '', say: '', win: { nodes: ['pc'], links: [['r', 'pc']] } }] }
};

async function adminPage() {
  if (!tok()) return (location.hash = '#/login');
  const r = await fetch('/api/me', { headers: hdr() }).catch(() => null);
  if (!r || r.status === 401) return (location.hash = '#/login');      // توکن منقضی یا قطع اینترنت
  const me = await r.json();
  if (!me.isAdmin) return (app.innerHTML = '<h1>دسترسی ندارید</h1><p>فقط کاربری که نامش در متغیر محیطی ADMIN_USER است وارد این بخش می‌شود.</p>');
  adminTab('questions');
}

function adminTab(t) {
  app.innerHTML = `<h1>⚙️ مدیریت</h1><div class="tabs">${[['questions', 'سؤال‌های آزمون'], ['lessons', 'درس‌ها'], ['scenarios', 'ماموریت‌ها'], ['feedback', 'بازخوردها'], ['stats', 'آمار'], ['syllabus', 'سرفصل‌ها']].map(([k, n]) => `<button class="${k === t ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div><div class="adm" id="adm-body"></div>`;
  app.querySelectorAll('.tabs button').forEach(b => b.onclick = () => adminTab(b.dataset.t));
  t === 'questions' ? adminQuestions() : t === 'feedback' ? adminFeedback() : t === 'stats' ? adminStats() : t === 'syllabus' ? adminSyllabus() : adminJson(t);
}

async function adminQuestions() {
  const qs = await api('GET', '/api/admin/questions'), box = document.getElementById('adm-body');
  box.innerHTML = `<h3>سؤال جدید</h3>
  <input id="aq-topic" placeholder="مبحث (مثلاً DHCP)"><input id="aq-q" placeholder="متن سؤال">
  <input id="aq-o0" placeholder="گزینه ۱"><input id="aq-o1" placeholder="گزینه ۲"><input id="aq-o2" placeholder="گزینه ۳ (اختیاری)">
  <select id="aq-a"><option value="0">پاسخ درست: گزینه ۱</option><option value="1">پاسخ درست: گزینه ۲</option><option value="2">پاسخ درست: گزینه ۳</option></select>
  <select id="aq-track"><option value="">مسیر: MTCNA</option>${TRACKS.filter(t => t.id !== 'core').map(t => `<option value="${t.id}">مسیر: ${t.t}</option>`).join('')}</select>
  <input id="aq-why" placeholder="توضیح پاسخ"><button class="btn" id="aq-add">افزودن</button>
  <h3>${qs.length} سؤال در بانک</h3><ul>${qs.map(q => `<li><span>[${esc(q.topic)}] ${esc(q.q)}</span><button class="copy" data-id="${q._id}">حذف</button></li>`).join('')}</ul>`;
  document.getElementById('aq-add').onclick = async () => {
    const v = id => document.getElementById(id).value.trim();
    await api('POST', '/api/admin/questions', { topic: v('aq-topic'), q: v('aq-q'), options: [v('aq-o0'), v('aq-o1'), v('aq-o2')].filter(Boolean), answer: +v('aq-a'), why: v('aq-why'), track: v('aq-track') });
    adminQuestions();
  };
  box.querySelectorAll('li button').forEach(b => b.onclick = async () => { if (confirm('حذف شود؟')) { await api('DELETE', '/api/admin/questions/' + b.dataset.id); adminQuestions(); } });
}

async function adminJson(kind) {
  const list = await api('GET', '/api/admin/' + kind), box = document.getElementById('adm-body');
  box.innerHTML = `<button class="btn" id="aj-new">+ جدید</button><ul>${list.map(x => `<li><span>${esc(x.title)} <small>(${esc(x.slug)})</small></span><button class="copy" data-s="${esc(x.slug)}">ویرایش</button></li>`).join('')}</ul><div id="aj-ed"></div>`;
  const edit = (obj, existing) => {
    document.getElementById('aj-ed').innerHTML = `<p>ساختار را به‌صورت JSON ویرایش کنید. slug شناسه‌ی آدرس است.</p><textarea id="aj-t" spellcheck="false">${esc(JSON.stringify(obj, null, 2))}</textarea>
    <div class="nav"><button class="btn" id="aj-save">ذخیره</button>${existing ? '<button class="btn" id="aj-del">حذف</button>' : ''}</div>`;
    document.getElementById('aj-save').onclick = async () => {
      let d; try { d = JSON.parse(document.getElementById('aj-t').value); } catch (e) { return alert('JSON نامعتبر است: ' + e.message); }
      if (!d.slug) return alert('slug لازم است.');
      await api('PUT', `/api/admin/${kind}/${encodeURIComponent(d.slug)}`, d); alert('ذخیره شد ✓'); adminJson(kind);
    };
    const del = document.getElementById('aj-del');
    if (del) del.onclick = async () => { if (confirm('حذف شود؟')) { await api('DELETE', `/api/admin/${kind}/${encodeURIComponent(obj.slug)}`); adminJson(kind); } };
  };
  document.getElementById('aj-new').onclick = () => edit(TEMPLATES[kind], false);
  box.querySelectorAll('li button').forEach(b => b.onclick = async () => edit(await api('GET', `/api/admin/${kind}/${encodeURIComponent(b.dataset.s)}`), true));
}

async function adminFeedback() {
  const list = await api('GET', '/api/admin/feedback'), box = document.getElementById('adm-body');
  const K = { lesson: 'درس', mission: 'ماموریت', question: 'سؤال', other: 'سایر' };
  box.innerHTML = `<h3>${list.length} بازخورد</h3>` + (list.length ? list.map(f => `<div class="fbl"><div><span class="pchip">${K[f.kind] || f.kind}</span> <b>${esc(f.ref || '')}</b> <small class="muted">${esc(f.user || 'مهمان')} · ${new Date(f.createdAt).toLocaleDateString('fa-IR')}</small></div><p>${esc(f.text)}</p><button class="copy" data-id="${f._id}">حذف</button></div>`).join('') : '<p class="muted">هنوز بازخوردی ثبت نشده.</p>');
  box.querySelectorAll('.fbl button').forEach(b => b.onclick = async () => { await api('DELETE', '/api/admin/feedback/' + b.dataset.id); adminFeedback(); });
}

async function adminStats() {
  const d = await api('GET', '/api/admin/stats'), box = document.getElementById('adm-body');
  box.innerHTML = `<p class="muted">${d.users} کاربر ثبت‌نام‌شده</p>
  <h3>سخت‌ترین سؤال‌ها (حداقل ۳ بار پرسیده شده)</h3>${d.hard.length ? `<table class="tbl"><tr><th>سؤال</th><th>مبحث</th><th>پرسیده‌شده</th><th>اشتباه</th></tr>${d.hard.map(q => `<tr><td>${esc(q.q)}</td><td>${esc(q.topic)}</td><td>${q.asked}</td><td><b>${q.rate}٪</b></td></tr>`).join('')}</table>` : '<p class="muted">هنوز داده‌ی کافی نیست.</p>'}
  <h3>ماموریت‌ها (کم‌تمام‌شده‌ها بالاتر)</h3><table class="tbl"><tr><th>ماموریت</th><th>تمام‌کنندگان</th><th>میانگین ستاره</th></tr>${d.missions.map(m => `<tr><td>${m.icon} ${esc(m.title)}</td><td>${m.finished}</td><td>${m.finished ? m.avg + ' ⭐' : '—'}</td></tr>`).join('')}</table>
  <p class="muted">آمار سؤال‌ها از این به‌روزرسانی به بعد جمع می‌شود. ماموریت‌ها فقط برای کاربران واردشده شمرده می‌شوند.</p>
  <h3>خلاصه‌ی هفتگی</h3><button class="copy" id="dg-prev">پیش‌نمایش خلاصه‌ی هفتگی</button><div id="dg"></div>`;
  document.getElementById('dg-prev').onclick = async () => {
    const r = await api('POST', '/api/admin/digest', { send: false }), el = document.getElementById('dg');
    el.innerHTML = `<pre style="white-space:pre-wrap;direction:rtl;text-align:right">${esc(r.text)}</pre>` + (r.configured ? '<button class="btn" id="dg-send">ارسال به ایمیل مدیر</button>' : '<p class="muted">ایمیل تنظیم نشده است (SMTP_URL و DIGEST_TO).</p>');
    const sb = document.getElementById('dg-send');
    if (sb) sb.onclick = async () => { const x = await api('POST', '/api/admin/digest', { send: true }); alert(x.sent ? 'ارسال شد ✓' : 'ارسال نشد: ' + (x.error || '')); };
  };
}

// ---- ویرایشگر بصری سرفصل‌ها ----
function sylMove(arr, i, d) { const j = i + d; if (j < 0 || j >= arr.length) return arr; const c = arr.slice(); [c[i], c[j]] = [c[j], c[i]]; return c; }
function sylClean(S) {
  return S.map(m => ({ t: (m.t || '').trim(), icon: (m.icon || '').trim(), items: (m.items || []).filter(i => (i.n || '').trim()).map(i => ({ n: i.n.trim(), s: i.s, l: i.l || [], m: i.m || [] })) })).filter(m => m.t && m.items.length);
}
async function adminSyllabus() {
  const [d, ls, ms] = await Promise.all([api('GET', '/api/admin/syllabus'), fetch('/api/lessons').then(r => r.json()).catch(() => []), fetch('/api/scenarios').then(r => r.json()).catch(() => [])]);
  const box = document.getElementById('adm-body');
  let S = JSON.parse(JSON.stringify(d.value || SYLLABUS)), jsonMode = false;
  const opts = (list, sel) => list.map(x => `<option value="${esc(x.slug)}" ${sel.includes(x.slug) ? 'selected' : ''}>${esc(x.title)}</option>`).join('');
  const ST = [['full', 'پوشش کامل'], ['part', 'پوشش جزئی'], ['none', 'پوشش ندارد']];
  const bar = (act, attrs) => `<button class="copy" data-act="${act}-up" ${attrs}>↑</button><button class="copy" data-act="${act}-dn" ${attrs}>↓</button><button class="copy" data-act="${act}-del" ${attrs}>✕</button>`;
  const readJson = () => { try { S = JSON.parse(document.getElementById('as-t').value); return true; } catch (e) { alert('JSON نامعتبر است: ' + e.message); return false; } };
  const draw = () => {
    box.innerHTML = `<p class="muted">${d.value ? 'در حال ویرایش نسخه‌ی شما.' : 'نسخه‌ی پیش‌فرض سایت نمایش داده می‌شود؛ بعد از ذخیره، نسخه‌ی شما جایگزین آن می‌شود.'} اسلاگ ناموجود ذخیره نمی‌شود.</p>
    <div class="nav"><button class="btn ghost" data-act="toggle">${jsonMode ? 'نمایش فرم' : 'نمایش JSON'}</button></div>` + (jsonMode
      ? `<textarea id="as-t" spellcheck="false">${esc(JSON.stringify(S, null, 2))}</textarea>`
      : S.map((m, mi) => `<section class="sf-mod"><div class="sf-head"><input data-f="t" data-m="${mi}" value="${esc(m.t)}" placeholder="عنوان بخش" aria-label="عنوان بخش"><input data-f="icon" data-m="${mi}" value="${esc(m.icon || '')}" placeholder="🙂" size="3" aria-label="ایموجی">${bar('mod', `data-m="${mi}"`)}</div>
        ${m.items.map((it, ii) => `<div class="sf-item"><input data-f="n" data-m="${mi}" data-i="${ii}" value="${esc(it.n)}" placeholder="نام موضوع" aria-label="نام موضوع">
          <select data-f="s" data-m="${mi}" data-i="${ii}" aria-label="وضعیت پوشش">${ST.map(([v, t]) => `<option value="${v}" ${it.s === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <label>درس‌ها<select multiple size="4" data-f="l" data-m="${mi}" data-i="${ii}">${opts(ls, it.l || [])}</select></label>
          <label>ماموریت‌ها<select multiple size="4" data-f="m" data-m="${mi}" data-i="${ii}">${opts(ms, it.m || [])}</select></label>
          <div>${bar('item', `data-m="${mi}" data-i="${ii}"`)}</div></div>`).join('')}
        <button class="copy" data-act="item-add" data-m="${mi}">+ موضوع</button></section>`).join('') + '<button class="copy" data-act="mod-add">+ بخش جدید</button>')
      + `<div class="nav"><button class="btn" data-act="save">ذخیره</button>${d.value ? '<button class="btn ghost" data-act="reset">بازگشت به پیش‌فرض</button>' : ''}<a class="btn ghost" href="#/about">دیدن صفحه</a></div>`;
  };
  box.oninput = box.onchange = e => {
    const t = e.target, f = t.dataset && t.dataset.f; if (!f) return;
    const m = S[+t.dataset.m]; if (!m) return;
    if (t.dataset.i === undefined) m[f] = t.value;
    else m.items[+t.dataset.i][f] = t.multiple ? [...t.selectedOptions].map(o => o.value) : t.value;
  };
  box.onclick = async e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, mi = +b.dataset.m, ii = +b.dataset.i;
    if (act === 'toggle') { if (jsonMode && !readJson()) return; jsonMode = !jsonMode; return draw(); }
    if (act === 'save') {
      if (jsonMode && !readJson()) return;
      const v = sylClean(S); if (!v.length) return alert('حداقل یک بخش با عنوان و یک موضوع لازم است.');
      await api('PUT', '/api/admin/syllabus', { value: v }); alert('ذخیره شد ✓'); return adminSyllabus();
    }
    if (act === 'reset') { if (confirm('نسخه‌ی ویرایش‌شده حذف و پیش‌فرض برگردانده شود؟')) { await api('DELETE', '/api/admin/syllabus'); return adminSyllabus(); } return; }
    if (act === 'mod-add') S.push({ t: '', icon: '', items: [{ n: '', s: 'none', l: [], m: [] }] });
    else if (act === 'mod-del') S.splice(mi, 1);
    else if (act === 'mod-up') S = sylMove(S, mi, -1);
    else if (act === 'mod-dn') S = sylMove(S, mi, 1);
    else if (act === 'item-add') S[mi].items.push({ n: '', s: 'none', l: [], m: [] });
    else if (act === 'item-del') S[mi].items.splice(ii, 1);
    else if (act === 'item-up') S[mi].items = sylMove(S[mi].items, ii, -1);
    else if (act === 'item-dn') S[mi].items = sylMove(S[mi].items, ii, 1);
    draw();
  };
  draw();
}
