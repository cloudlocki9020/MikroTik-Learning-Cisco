const tok = () => localStorage.getItem('token');
const hdr = () => ({ 'Content-Type': 'application/json', ...(tok() ? { Authorization: 'Bearer ' + tok() } : {}) });

// خواندن امن از localStorage: داده‌ی خراب نباید کل برنامه را از کار بیندازد
const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
const getDone = () => jget('done', []);
// کپی در کلیپ‌بورد؛ روی http (غیر localhost) که navigator.clipboard ندارد هم کار می‌کند
function copyText(t) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
  const x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select();
  try { document.execCommand('copy'); } finally { x.remove(); }
  return Promise.resolve();
}
const tehranDay = (ms = Date.now()) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'Asia/Tehran' });
function streakNow() {
  const a = jget('streak', {});
  return a.last === tehranDay() || a.last === tehranDay(Date.now() - 864e5) ? (a.streak || 0) : 0;
}
async function pushScore(slug, n, extra) {
  if (tok()) fetch('/api/score', { method: 'POST', headers: hdr(), body: JSON.stringify({ slug, stars: n, ...(extra || {}) }) }).catch(() => {});
}
async function refreshMe() {
  const el = document.getElementById('me');
  if (!tok()) return (el.textContent = 'ورود / ثبت‌نام');
  const r = await fetch('/api/me', { headers: hdr() }).catch(() => null);
  if (r && r.status === 401) localStorage.removeItem('token');     // فقط توکن نامعتبر یا منقضی؛ خطای موقت سرور کاربر را بیرون نمی‌اندازد
  if (!r || !r.ok) return (el.textContent = r && r.status === 401 ? 'ورود / ثبت‌نام' : '👤 حساب من');
  const u = await r.json();
  el.textContent = '👤 ' + u.username;
  document.getElementById('adm').hidden = !u.isAdmin;
  // پیشرفت متعلق به حساب است: داده‌ی مانده از حساب دیگر (مثلاً کامپیوتر مشترک کلاس) با این حساب ادغام نمی‌شود
  const owner = localStorage.getItem('owner');
  if (owner && owner !== u.username) ['stars', 'done', 'streak', 'labs'].forEach(k => localStorage.removeItem(k));
  localStorage.setItem('owner', u.username);
  // ادغام امتیاز مرورگر و سرور (بیشترینِ هر ماموریت)؛ پیشرفت مهمانِ قبل از ثبت‌نام هم اینجا به حساب می‌رسد
  const loc = jget('stars', {});
  for (const [k, v] of Object.entries(u.stars || {})) loc[k] = Math.max(loc[k] || 0, v);
  localStorage.setItem('stars', JSON.stringify(loc));
  for (const [k, v] of Object.entries(loc)) if (v > ((u.stars || {})[k] || 0)) pushScore(k, v);   // «|| 0»: ماموریتی که سرور هنوز ندارد هم باید فرستاده شود (v > undefined همیشه false است)
  // درس‌های تأییدشده‌ی سرور با درس‌های محلی ادغام می‌شوند؛ ولی فقط تأییدشده‌ها برای گواهی شمرده می‌شوند (ادعای مرورگر به سرور فرستاده نمی‌شود)
  localStorage.setItem('done', JSON.stringify([...new Set([...getDone(), ...(u.done || [])])]));
  localStorage.setItem('streak', JSON.stringify(u.activity || {}));
}

function loginPage() {
  if (tok()) {
    app.innerHTML = `<h1>حساب شما</h1><p>امتیازهای شما خودکار ذخیره می‌شود.</p><button class="btn" id="out">خروج</button>`;
    return (document.getElementById('out').onclick = () => {
      ['token', 'stars', 'done', 'streak', 'labs', 'owner'].forEach(k => localStorage.removeItem(k));   // پیشرفت در حساب می‌ماند و با ورود بعدی برمی‌گردد
      refreshMe(); location.hash = '#/';
    });
  }
  app.innerHTML = `<h1>ورود / ثبت‌نام</h1><div class="authbox">
    <label>نام کاربری<input id="u" autocomplete="username"></label>
    <label>رمز عبور<input id="p" type="password" autocomplete="current-password"></label>
    <div class="err" id="err" role="alert"></div>
    <div class="row"><button class="btn" id="in">ورود</button><button class="btn" id="reg">ثبت‌نام</button></div></div>`;
  const go = path => async () => {
    const btns = [...app.querySelectorAll('.authbox .btn')], err = document.getElementById('err');
    btns.forEach(b => (b.disabled = true));
    try {
      const r = await fetch(path, { method: 'POST', headers: hdr(), body: JSON.stringify({ username: document.getElementById('u').value, password: document.getElementById('p').value }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { err.textContent = d.error || 'خطا؛ دوباره تلاش کنید.'; return; }
      localStorage.setItem('token', d.token); await refreshMe(); location.hash = '#/board';
    } catch { err.textContent = 'اتصال به سرور برقرار نشد.'; }
    finally { btns.forEach(b => (b.disabled = false)); }
  };
  document.getElementById('in').onclick = go('/api/login');
  document.getElementById('reg').onclick = go('/api/register');
  document.getElementById('p').onkeydown = e => { if (e.key === 'Enter') go('/api/login')(); };
}

async function board() {
  const rows = await (await fetch('/api/leaderboard')).json();
  app.innerHTML = `<h1>🏆 جدول امتیازات</h1>` + (rows.length
    ? `<ol class="board">${rows.map((r, i) => `<li><span>${['🥇', '🥈', '🥉'][i] || i + 1 + '.'} ${esc(r.username)}</span><span>${r.total} ⭐ · ${r.missions} ماموریت</span></li>`).join('')}</ol>`
    : '<p>هنوز کسی امتیاز نگرفته. اولین نفر شما باشید!</p>') + (tok() ? '' : '<p><a href="#/login">وارد شوید</a> تا امتیازتان ثبت شود.</p>');
}
refreshMe();
