const LEVELS = ['تازه‌کار', 'کارآموز', 'تکنسین', 'مهندس شبکه', 'استاد میکروتیک'];

async function loadProgress() {
  const [ls, ms] = await Promise.all([fetch('/api/lessons').then(r => r.json()).catch(() => []), fetch('/api/scenarios').then(r => r.json()).catch(() => [])]);
  let me = null;
  if (tok()) { const r = await fetch('/api/me', { headers: hdr() }).catch(() => null); if (r && r.ok) me = await r.json(); }
  const stars = jget('stars', {});
  const dn = done().filter(s => ls.some(l => l.slug === s));
  const starTotal = ms.reduce((t, s) => t + (stars[s.slug] || 0), 0);
  const exam = (me && me.exam) || {};
  const vdn = ((me && me.done) || []).filter(s => ls.some(l => l.slug === s));   // درس‌های تأییدشده‌ی سرور
  const xp = dn.length * 20 + starTotal * 15 + Math.round((exam.best || 0) / 2);
  return { ls, ms, me, stars, dn, vdn, starTotal, exam, xp };
}

async function profilePage() {
  const p = await loadProgress();
  const level = Math.min(LEVELS.length, Math.floor(p.xp / 150) + 1);
  const pct = level === LEVELS.length ? 100 : (p.xp % 150) / 150 * 100;
  app.innerHTML = `<h1>📈 پیشرفت من</h1>
  <section class="prof"><div class="ring"><svg viewBox="0 0 120 120"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" cx="60" cy="60" r="54" stroke-dasharray="${pct * 3.393} 339.3" transform="rotate(-90 60 60)"/></svg><b>${level}</b><span>سطح</span></div>
  <div><h2 style="margin:0">${LEVELS[level - 1]}</h2><p class="muted">${p.xp} امتیاز تجربه · ${p.me ? esc(p.me.username) : 'مهمان'}</p>
  ${p.me ? '' : '<a href="#/login">وارد شوید تا پیشرفتتان ذخیره شود</a>'}</div></section>
  <div class="kpis"><div><b>${p.dn.length}/${p.ls.length}</b><span>درس تمام‌شده</span></div>
  <div><b>${p.starTotal}/${p.ms.length * 3}</b><span>⭐ ماموریت‌ها</span></div>
  <div><b>${p.exam.best != null ? p.exam.best + '٪' : '—'}</b><span>بهترین نمره‌ی آزمون</span></div>
  <div><b>${p.exam.attempts || 0}</b><span>دفعات آزمون</span></div>
  ${TRACKS.filter(t => t.id !== 'core').map(t => `<div><b>${p.exam[t.id] ? p.exam[t.id].best + '٪' : '—'}</b><span>آزمون ${t.t}</span></div>`).join('')}
  <div><b>🔥 ${streakNow()}</b><span>روز پیاپی</span></div></div>
  <h2>درس‌ها</h2><div class="chips">${p.ls.map(l => `<a class="pchip ${p.dn.includes(l.slug) ? 'ok' : ''}" href="#/${l.slug}">${p.dn.includes(l.slug) ? '✓' : '○'} ${esc(l.title)}</a>`).join('')}</div>
  <h2>ماموریت‌ها</h2><div class="chips">${p.ms.map(s => `<a class="pchip ${p.stars[s.slug] ? 'ok' : ''}" href="#/lab/${s.slug}">${s.icon} ${s.title} ${'⭐'.repeat(p.stars[s.slug] || 0)}</a>`).join('')}</div>
  <p style="margin-top:26px"><a class="btn" href="#/cert">🎓 گواهی پایان دوره</a></p>`;
}

async function certPage() {
  const p = await loadProgress(), best = p.exam.best || 0;
  const core = p.ls.filter(l => !isAdv(l)), coreDone = core.filter(l => p.vdn.includes(l.slug)).length;
  const advAll = p.ls.filter(l => trackOf(l) === 'adv'), advDone = advAll.length > 0 && advAll.every(l => p.vdn.includes(l.slug));
  const reqs = [
    ['وارد حساب کاربری شوید', !!p.me, '', '#/login'],
    ['همه‌ی درس‌های MTCNA را تمام کنید', core.length > 0 && coreDone >= core.length, `${coreDone} از ${core.length} (تأییدشده)`, '#/'],
    ['در آزمون حداقل ۷۰٪ بگیرید', best >= 70, p.exam.best != null ? `بهترین: ${best}٪` : 'هنوز آزمون نداده‌اید', '#/exam']
  ];
  if (!reqs.every(r => r[1])) {
    app.innerHTML = `<h1>🎓 گواهی پایان دوره</h1><p class="lead">برای دریافت گواهی این شرط‌ها لازم است:</p>
    <div class="reqs">${reqs.map(r => `<a class="req ${r[1] ? 'ok' : ''}" href="${r[3]}"><span>${r[1] ? '✓' : '○'}</span><b>${r[0]}</b><em>${r[2]}</em></a>`).join('')}</div>
    ${p.dn.length > p.vdn.length ? '<p class="muted">درس‌هایی که قبل از ثبت‌نام یا روی دستگاه دیگر تمام کرده‌اید فقط وقتی شمرده می‌شوند که پس از ورود، آزمون کوتاهشان را دوباره درست جواب بدهید.</p>' : ''}`;
    return;
  }
  const date = new Date().toLocaleDateString('fa-IR');
  app.innerHTML = `<div class="noprint"><h1>🎓 تبریک!</h1><p class="lead">همه‌ی شرط‌ها را کامل کردید. نام روی گواهی را بنویسید و چاپ بگیرید.</p>
  <label>نام روی گواهی <input id="cn" class="search" style="max-width:340px" value="${esc(p.me.username)}"></label></div>
  <div class="cert"><div class="cert-in"><div class="cert-art">${MASCOT}</div><small>آکادمی میکروتیک</small><h1>گواهی پایان دوره</h1><p>این گواهی به</p>
  <div class="cert-name" id="cname">${esc(p.me.username)}</div>
  <p>به‌پاس گذراندن همه‌ی درس‌های دوره‌ی MTCNA ${advDone ? ' و مباحث پیشرفته' : ''} و کسب نمره‌ی ${best}٪ در آزمون آکادمی اهدا می‌شود.</p>
  <div class="cert-foot"><span>${date}</span><span>آکادمی میکروتیک</span></div>
  <p class="cert-note">این گواهی داخلی آکادمی است و جایگزین گواهی رسمی MikroTik نیست.</p></div></div>
  <p class="noprint"><button class="btn" id="print">چاپ / ذخیره به‌صورت PDF</button></p>`;
  document.getElementById('cn').oninput = e => (document.getElementById('cname').textContent = e.target.value);
  document.getElementById('print').onclick = () => window.print();
}
