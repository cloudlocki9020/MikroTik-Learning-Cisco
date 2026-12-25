const EXAM_MIN = 15;
async function examPage() {
  let wrong = 0, best = {};
  if (tok()) { const r = await fetch('/api/me', { headers: hdr() }).catch(() => null); if (r && r.ok) { const m = await r.json(); wrong = m.wrongCount || 0; best = Object.fromEntries(TRACKS.filter(t => t.id !== 'core' && m.exam && m.exam[t.id]).map(t => [t.id, m.exam[t.id].best])); } }
  app.innerHTML = `<h1>📝 آزمون مشابه MTCNA</h1>
  <p>۱۰ سؤال تصادفی در ${EXAM_MIN} دقیقه. نمره‌ی قبولی ۷۰٪ است و در پایان کارنامه‌ی هر مبحث را می‌بینید.</p>
  <div class="cta"><button class="btn" id="go">شروع آزمون MTCNA</button>${TRACKS.filter(t => t.id !== 'core').map(t => `<button class="btn ghost" data-trk="${t.id}">${t.icon} آزمون ${t.t}${best[t.id] != null ? ` (بهترین: ${best[t.id]}٪)` : ''}</button>`).join('')}${wrong ? `<button class="btn ghost" id="rv">🔁 مرور اشتباه‌ها (${wrong})</button>` : ''}</div>
  ${wrong ? '<p class="muted">مرور اشتباه‌ها فقط سؤال‌هایی را می‌پرسد که قبلاً غلط جواب داده‌اید و روی نمره‌ی آزمون اثر ندارد.</p>' : ''}`;
  document.getElementById('go').onclick = () => startExam(false);
  app.querySelectorAll('[data-trk]').forEach(b => b.onclick = () => startExam(false, b.dataset.trk));
  const rv = document.getElementById('rv'); if (rv) rv.onclick = () => startExam(true);
}

async function startExam(review, track) {
  const qs = await (await fetch(review ? '/api/exam/review' : '/api/exam' + (track ? '?track=' + track : ''), { headers: hdr() })).json();
  if (!Array.isArray(qs)) { app.innerHTML = `<h1>خطا</h1><p>${esc(qs.error || 'سؤال‌ها بارگذاری نشد.')}</p><a class="btn" href="#/exam">بازگشت</a>`; return; }
  if (!qs.length) { app.innerHTML = review ? '<h1>🎉 اشتباهی برای مرور ندارید</h1><p>آزمون بدهید تا سؤال‌های غلط اینجا جمع شوند.</p>' : '<h1>سؤالی پیدا نشد</h1><p>برای این آزمون هنوز سؤالی ثبت نشده است.</p>'; return; }
  const ans = {}; let i = 0, left = EXAM_MIN * 60, done = false;
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const draw = () => {
    const q = qs[i];
    app.innerHTML = `<div class="timer" id="t">⏱ ${fmt(left)}</div><div class="qcard"><h2>سؤال ${i + 1} از ${qs.length}</h2>
    <div class="bar"><i style="width:${(i + 1) / qs.length * 100}%"></i></div>
    <p><b>${q.q}</b></p>${q.options.map((o, k) => `<button class="opt ${ans[q._id] === k ? 'sel' : ''}" data-k="${k}">${o}</button>`).join('')}
    <div class="nav"><button class="btn" id="pv" ${i ? '' : 'disabled'}>قبلی</button>
    ${i < qs.length - 1 ? '<button class="btn" id="nx">بعدی</button>' : '<button class="btn" id="fin">پایان و کارنامه</button>'}</div></div>`;
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => { ans[q._id] = +b.dataset.k; draw(); });
    document.getElementById('pv').onclick = () => { i--; draw(); };
    const nx = document.getElementById('nx'); if (nx) nx.onclick = () => { i++; draw(); };
    const fin = document.getElementById('fin'); if (fin) fin.onclick = finish;
  };
  const finish = async () => {
    if (done) return; done = true; clearInterval(tm);
    const r = await fetch('/api/exam/grade', { method: 'POST', headers: hdr(), body: JSON.stringify({ ids: qs.map(q => q._id), answers: ans, review: !!review, track }) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) {                       // ارسال ناموفق: پاسخ‌ها حفظ می‌شوند و کاربر می‌تواند دوباره بفرستد
      done = false; i = qs.length - 1; draw();
      app.insertAdjacentHTML('afterbegin', `<div class="nudge" role="alert">${esc(d.error || 'ارسال نشد؛ اتصال را بررسی کنید.')} دوباره «پایان و کارنامه» را بزنید.</div>`);
      return;
    }
    report(d);
  };
  const tm = setInterval(() => {
    if (location.hash !== '#/exam') return clearInterval(tm);
    const t = document.getElementById('t'); left--;
    if (t) { t.textContent = '⏱ ' + fmt(left); t.classList.toggle('low', left < 60); }
    if (left <= 0) finish();
  }, 1000);
  draw();
}

function report(d) {
  app.innerHTML = `<h1>${d.mode === 'review' ? 'نتیجه‌ی مرور اشتباه‌ها' : d.track !== 'core' ? 'کارنامه‌ی آزمون ' + ((TRACKS.find(t => t.id === d.track) || {}).t || d.track) : 'کارنامه'}</h1><p class="score">${d.pct}٪</p>
  <div class="bubble">🐙 ${d.pass ? 'قبول شدی! آماده‌ی آزمون واقعی هستی.' : 'هنوز کمی مانده. مباحث ضعیف را مرور کن و دوباره امتحان بده.'}</div>
  <p>${d.correct} پاسخ درست از ${d.total}${d.saved ? (d.mode === 'review' ? ' · سؤال‌های درست از فهرست مرور حذف شدند' : ' · نتیجه روی حساب شما ذخیره شد') : ' · برای ذخیره‌ی نتیجه <a href="#/login">وارد شوید</a>'}</p>
  <h2>نتیجه‌ی هر مبحث</h2>${d.topics.map(t => `<div class="trow"><span>${t.topic}</span><div class="bar"><i style="width:${t.ok / t.total * 100}%"></i></div><span>${t.ok}/${t.total}</span></div>`).join('')}
  <h2>مرور اشتباه‌ها</h2>${d.review.filter(r => !r.ok).map(r => `<div class="rev"><b>${r.q}</b><br>پاسخ شما: ${r.yours === null ? 'بدون پاسخ' : r.options[r.yours]}<br>پاسخ درست: ${r.options[r.answer]}<br><small>${r.why}</small><br><button class="copy fbq" data-q="${r.id}">گزارش مشکل در این سؤال</button></div>`).join('') || '<p>هیچ اشتباهی نداشتید! 🎉</p>'}
  <button class="btn" id="again">آزمون دوباره</button>`;
  document.getElementById('again').onclick = examPage;
  app.querySelectorAll('.fbq').forEach(b => b.onclick = async () => {
    const t = prompt('مشکل این سؤال چیست؟ (مثلاً پاسخ اشتباه یا مبهم)');
    if (t && t.trim().length >= 3) b.textContent = (await sendFeedback('question', b.dataset.q, t)) === true ? '✓ ثبت شد' : 'ثبت نشد';
  });
}
