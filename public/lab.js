const stars = sl => { const n = jget('stars', {})[sl]; return n ? '⭐'.repeat(n) : ''; };
// تطابق مستقل از ترتیب پارامترها: مسیر دستور باید یکی باشد و همه‌ی پارامترهای راهنما در دستور کاربر باشند
const cmdToks = s => (s.replace(/^\s*\//, '').match(/[^\s=]+="[^"]*"|"[^"]*"|\S+/g) || []).map(t => t.toLowerCase());
function sameCmd(v, hint) {
  const a = cmdToks(v), b = cmdToks(hint);
  const path = t => { const p = []; for (const x of t) { if (x.includes('=')) break; p.push(x); } return p.join(' '); };
  return path(a) === path(b) && b.every(x => a.includes(x));
}
const labDone = () => jget('labs', []);

async function labHome() {
  app.innerHTML = skeleton(6);
  const ss = await fetch('/api/scenarios').then(r => r.json()).catch(() => null);
  if (!Array.isArray(ss)) return (app.innerHTML = '<h1>خطا</h1><p>ماموریت‌ها بارگذاری نشد؛ اتصال را بررسی کنید.</p>');
  const sc = jget('stars', {});
  const got = ss.reduce((t, s) => t + (sc[s.slug] || 0), 0), max = ss.length * 3, p = max ? got / max : 0;
  const medal = p >= .7 ? '🥇 مهندس شبکه' : p >= .4 ? '🥈 کارآموز ارشد' : '🥉 تازه‌کار';
  const finished = ss.filter(s => sc[s.slug]).length;
  const catOf = m => catOfMission(m, LAB_FOR) || OTHER_CAT;
  const cats = [...CATS, FINAL_CAT, OTHER_CAT].filter(c => ss.some(m => catOf(m).id === c.id));
  const saved = jget('labFilter', {}), F = { q: '', st: ['all', 'todo', 'done'].includes(saved.st) ? saved.st : 'all', cat: cats.some(c => c.id === saved.cat) ? saved.cat : 'all' };
  const colorOf = m => PALETTE[Math.max(0, [...CATS, FINAL_CAT, OTHER_CAT].findIndex(c => c.id === catOf(m).id)) % 8];
  app.innerHTML = `<h1>🧪 آزمایشگاه شبکه</h1><p class="lead">دستور بزن و شبکه را زنده کن. هر دستور درست، یک دستگاه را بیدار می‌کند.</p>
  <div class="medal"><b>${medal}</b> · ${finished} از ${ss.length} ماموریت<div class="bar"><i style="width:${p * 100}%"></i></div><small>${got} از ${max} ستاره</small></div>
  <div class="labbar"><input id="lq" class="search" type="search" placeholder="جستجوی ماموریت…" aria-label="جستجوی ماموریت" autocomplete="off">
    <div class="seg" role="group" aria-label="وضعیت">${[['all', 'همه'], ['todo', 'انجام‌نشده'], ['done', 'تمام‌شده']].map(([v, t]) => `<button data-st="${v}">${t}</button>`).join('')}</div></div>
  <div class="chipbar" role="group" aria-label="دسته‌بندی">${[{ id: 'all', t: 'همه', icon: '🧪' }, ...cats].map(c => `<button class="cchip" data-cat="${c.id}">${c.icon} ${c.t} <small>${c.id === 'all' ? ss.length : ss.filter(m => catOf(m).id === c.id).length}</small></button>`).join('')}</div>
  <div id="labnext"></div><p class="muted" id="labcount" role="status"></p><div class="mgrid" id="labgrid"></div>`;
  const draw = () => {
    app.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('on', b.dataset.st === F.st));
    app.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('on', b.dataset.cat === F.cat));
    const list = filterMissions(ss, F, sc, catOf), nextM = !F.q && F.st !== 'done' ? list.find(m => !sc[m.slug]) : null;
    document.getElementById('labnext').innerHTML = nextM ? `<a class="continue" href="#/lab/${nextM.slug}"><span class="cico">${nextM.icon}</span><span class="cbody"><small>ماموریت پیشنهادی</small><b>${esc(nextM.title)}</b><em>${nextM.n ? nextM.n + ' مرحله · ' + missionLen(nextM.n) : ''}</em></span><span class="go">شروع ←</span></a>` : '';
    document.getElementById('labcount').textContent = list.length === ss.length ? '' : `${list.length} ماموریت پیدا شد`;
    document.getElementById('labgrid').innerHTML = list.length ? list.map(m => `<a class="mcard ${sc[m.slug] ? 'done' : ''}" style="--c:${colorOf(m)}" href="#/lab/${m.slug}"><span class="mico">${m.icon}</span><span class="mbody"><b>${esc(m.title)}</b><small>${m.n ? m.n + ' مرحله · ' + missionLen(m.n) : esc(catOf(m).t)}</small><em>${esc(m.story)}</em></span><span class="mstar" title="${sc[m.slug] ? sc[m.slug] + ' ستاره' : 'هنوز انجام نشده'}">${sc[m.slug] ? '⭐'.repeat(sc[m.slug]) : '○'}</span></a>`).join('')
      : '<div class="empty">ماموریتی با این فیلتر پیدا نشد. <button class="copy" id="labreset">پاک کردن فیلترها</button></div>';
    const rs = document.getElementById('labreset'); if (rs) rs.onclick = () => { F.q = ''; F.st = 'all'; F.cat = 'all'; document.getElementById('lq').value = ''; save(); draw(); };
  };
  const save = () => localStorage.setItem('labFilter', JSON.stringify({ st: F.st, cat: F.cat }));
  document.getElementById('lq').oninput = e => { F.q = e.target.value; draw(); };
  app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { F.st = b.dataset.st; save(); draw(); });
  app.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { F.cat = b.dataset.cat; save(); draw(); });
  draw();
}

const GRID = '<defs><pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#c9d8e4"/></pattern></defs><rect width="640" height="330" fill="url(#g)"/>';
function labDev(n, on, pop) {
  const col = { pc: '#7cc4ff', router: '#ffc93c', cloud: '#e6e0ff', server: '#ff9f7a', phone: '#b8f5d8', switch: '#c7b8ff', cam: '#ffb3c7' }[n.type];
  const f = on ? col : '#d5dde4', st = 'stroke="#0f2a43" stroke-width="4" stroke-linejoin="round"';
  const shape = {
    cloud: `<ellipse rx="62" ry="38" fill="${f}" ${st}/>`,
    phone: `<rect x="-26" y="-44" width="52" height="88" rx="12" fill="${f}" ${st}/>`,
    server: `<rect x="-48" y="-44" width="96" height="40" rx="8" fill="${f}" ${st}/><rect x="-48" y="2" width="96" height="40" rx="8" fill="${f}" ${st}/><circle cx="34" cy="-24" r="4" fill="${on ? '#0fa89a' : '#9aa7b2'}"/><circle cx="34" cy="22" r="4" fill="${on ? '#0fa89a' : '#9aa7b2'}"/>`,
    pc: `<rect x="-54" y="-38" width="108" height="66" rx="10" fill="${f}" ${st}/><rect x="-24" y="30" width="48" height="10" fill="#0f2a43"/>`,
    switch: `<rect x="-60" y="-22" width="120" height="44" rx="10" fill="${f}" ${st}/>${[-42, -26, -10, 6, 22, 38].map(x => `<rect x="${x}" y="8" width="10" height="8" fill="${on ? '#0fa89a' : '#9aa7b2'}"/>`).join('')}`,
    cam: `<rect x="-34" y="-26" width="68" height="46" rx="14" fill="${f}" ${st}/><circle r="15" cy="-3" fill="#fff" ${st}/><circle r="8" cy="-3" fill="${on ? '#0f2a43' : '#78848f'}"/>`,
    router: `<rect x="-52" y="-30" width="104" height="60" rx="28" fill="${f}" ${st}/><path d="M-28 -30 L-36 -58 M28 -30 L36 -58" ${st}/><circle cx="-36" cy="-60" r="5" fill="${on ? '#ff6b5b' : '#9aa7b2'}"/><circle cx="36" cy="-60" r="5" fill="${on ? '#ff6b5b' : '#9aa7b2'}"/>${[-14, 0, 14].map((x, k) => `<circle cx="${x}" cy="22" r="3" fill="${on ? '#0fa89a' : '#9aa7b2'}" class="${on ? 'blink' : ''}" style="animation-delay:${k * .3}s"/>`).join('')}`
  }[n.type];
  const eyes = { cam: 0, switch: -2, phone: -8, router: -6 }[n.type] ?? -6;
  const face = n.type === 'cam' ? '' : on
    ? `<circle cx="-14" cy="${eyes}" r="6" fill="#fff"/><circle cx="14" cy="${eyes}" r="6" fill="#fff"/><circle cx="-13" cy="${eyes + 1}" r="3" fill="#0f2a43"/><circle cx="15" cy="${eyes + 1}" r="3" fill="#0f2a43"/><path d="M-9 ${eyes + 14} Q0 ${eyes + 23} 9 ${eyes + 14}" fill="none" stroke="#0f2a43" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M-20 ${eyes} h12 M8 ${eyes} h12" stroke="#0f2a43" stroke-width="3"/><text x="30" y="-22" font-size="16">💤</text>`;
  const wifi = on && (n.type === 'router' || n.type === 'phone') ? `<g class="wifi"><path d="M-14 -${n.type === 'router' ? 78 : 62} Q0 -${n.type === 'router' ? 90 : 74} 14 -${n.type === 'router' ? 78 : 62}" fill="none" stroke="#0fa89a" stroke-width="4" stroke-linecap="round"/></g>` : '';
  const ly = { phone: 68, server: 66, switch: 44, cam: 50 }[n.type] ?? 62;
  return `<g transform="translate(${n.x} ${n.y})">${on ? `<circle r="74" fill="${col}" opacity=".3" class="glow"/>` : ''}<ellipse cy="${ly - 14}" rx="44" ry="7" fill="#0f2a43" opacity=".13"/>
  <g class="${pop ? 'pop' : ''}">${shape}${face}${wifi}</g>
  <text y="${ly}" text-anchor="middle" font-size="15" font-weight="700" fill="#0f2a43">${n.label}</text></g>`;
}

function burst() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = document.createElement('div'); c.className = 'confetti';
  for (let k = 0; k < 40; k++) {
    const s = document.createElement('i');
    s.style.cssText = `left:${Math.random() * 100}%;background:${['#ffc93c', '#ff6b5b', '#0fa89a', '#7cc4ff'][k % 4]};animation-delay:${Math.random() * .6}s;animation-duration:${1.6 + Math.random()}s`;
    c.appendChild(s);
  }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3500);
}

async function labRun(slug) {
  const r = await fetch('/api/scenarios/' + slug);
  if (!r.ok) return (app.innerHTML = '<h1>سناریو پیدا نشد</h1><a href="#/lab">بازگشت</a>');
  const S = await r.json();
  document.title = S.title + ' · آکادمی میکروتیک';
  const on = new Set(S.start.nodes), lk = new Set(S.start.links.map(l => l.join('|')));
  const bad = (S.bad || []).map(l => l.join('|'));
  let i = 0, say = S.story, fresh = [], pen = 0, log = [], hist = [], hinted = -1, keep = '';
  const key = (a, b) => [a, b].join('|');
  const promptOf = st => (st && st.prompt) || S.prompt || '[admin@MikroTik] >';   // Cisco: Router>، Router#، Router(config-if)# ...

  const draw = () => {
    const N = Object.fromEntries(S.nodes.map(n => [n.id, n]));
    const lines = S.links.map(([a, b]) => {
      const k = key(a, b), live = lk.has(k), x = (N[a].x + N[b].x) / 2, y = (N[a].y + N[b].y) / 2;
      const thr = live && (S.threat || []).some(t => key(...t) === k);
      const p1 = `M${N[a].x},${N[a].y} L${N[b].x},${N[b].y}`, p2 = `M${N[b].x},${N[b].y} L${N[a].x},${N[a].y}`;
      const pk = (p, d) => `<circle r="6" fill="${thr ? '#ff6b5b' : '#ffc93c'}" stroke="#0f2a43" stroke-width="2"><animateMotion dur="2.4s" begin="${d}s" repeatCount="indefinite" path="${p}"/></circle>`;
      return `<line class="wire ${live ? (thr ? 'live threat' : 'live') : bad.includes(k) ? 'bad' : ''}" x1="${N[a].x}" y1="${N[a].y}" x2="${N[b].x}" y2="${N[b].y}"/>` +
        (live ? pk(p1, 0) + pk(p2, -1.2) : '') + (!live && bad.includes(k) ? `<text class="x" x="${x}" y="${y + 9}" text-anchor="middle" font-size="28">❌</text>` : '');
    }).join('');
    const tags = (S.labels || []).filter(t => lk.has(key(...t.link))).map(t => {
      const [a, b] = t.link, x = (N[a].x + N[b].x) / 2, y = (N[a].y + N[b].y) / 2 - 16, w = t.text.length * 7.5 + 16;
      return `<g class="tag"><rect x="${x - w / 2}" y="${y - 14}" width="${w}" height="24" rx="12" fill="#fff" stroke="#0f2a43" stroke-width="2.5"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-size="12" font-weight="700" fill="#0f2a43" direction="ltr">${t.text}</text></g>`;
    }).join('');
    const fin = i >= S.steps.length, st3 = pen === 0 ? 3 : pen <= 3 ? 2 : 1;
    app.innerHTML = `<a href="#/lab">← آزمایشگاه</a><h1>${S.icon} ${S.title}</h1>
    <div class="bar"><i style="width:${i / S.steps.length * 100}%"></i></div>
    <div class="stage"><svg viewBox="0 0 640 330" role="img" aria-label="نقشه‌ی شبکه">${GRID}${lines}${S.nodes.map(n => labDev(n, on.has(n.id), fresh.includes(n.id))).join('')}${tags}</svg></div>
    <div class="bubble">🐙 ${say}</div>
    ${fin ? `<div class="win">🏆 ماموریت کامل شد! ${'⭐'.repeat(st3)}<br><small>${pen === 0 ? 'بدون هیچ اشتباه و راهنما!' : pen + ' اشتباه یا راهنما'}</small><br><a href="#/lab">ماموریت بعدی</a></div>` : `
    <p class="goal"><b>هدف ${i + 1} از ${S.steps.length}:</b> ${S.steps[i].goal}</p>
    <div class="term" dir="ltr">${log.slice(-4).map(e => `<div class="ok">${esc(e.p)} ${esc(e.c)}</div>`).join('')}
    <div class="row"><span>${esc(promptOf(S.steps[i]))}</span><input id="cmd" autocomplete="off" spellcheck="false" aria-label="ترمینال"></div></div>
    <button class="copy" id="hint">نمایش راهنما (یک امتیاز کم می‌شود)</button><pre id="hintBox" hidden>${S.steps[i].hint}</pre><button class="copy" id="fill" hidden>درج در ترمینال</button>`}`;
    app.insertAdjacentHTML('beforeend', feedbackHTML()); bindFeedback('mission', slug);
    if (fin) return burst();
    const inp = document.getElementById('cmd'); inp.focus();
    document.getElementById('hint').onclick = () => { if (hinted !== i) { hinted = i; pen++; } document.getElementById('hintBox').hidden = false; const f = document.getElementById('fill'); f.hidden = false; f.onclick = () => { inp.value = S.steps[i].hint; inp.focus(); }; };
    let h = hist.length;
    inp.onkeydown = e => {
      if (e.key === 'ArrowUp') { e.preventDefault(); if (h > 0) inp.value = hist[--h]; }
      if (e.key === 'ArrowDown') { e.preventDefault(); if (h < hist.length - 1) inp.value = hist[++h]; else { h = hist.length; inp.value = ''; } }
      if (e.key !== 'Enter') return;
      const v = inp.value.trim().replace(/\s+/g, ' '), st = S.steps[i];
      if (v) hist.push(v);
      // «اشتباه رایج» همیشه اولویت دارد: دستوری که یکی از الگوهای wrong را داشته باشد درست نیست، حتی اگر همه‌ی پارامترهای راهنما را هم داشته باشد
      const hit = (st.wrong || []).find(x => new RegExp(x.re, 'i').test(v));
      if (!hit && (new RegExp(st.expect, 'i').test(v) || sameCmd(v, st.hint))) {
        fresh = st.win.nodes.filter(n => !on.has(n));
        st.win.nodes.forEach(n => on.add(n)); st.win.links.forEach(l => lk.add(key(...l)));
        ((st.win.off || {}).nodes || []).forEach(n => on.delete(n)); ((st.win.off || {}).links || []).forEach(l => lk.delete(key(...l)));
        say = st.say; log.push({ p: promptOf(st), c: v }); i++;
        if (i >= S.steps.length) {
          const sc = JSON.parse(localStorage.getItem('stars') || '{}'), n = pen === 0 ? 3 : pen <= 3 ? 2 : 1;
          sc[slug] = Math.max(sc[slug] || 0, n); localStorage.setItem('stars', JSON.stringify(sc)); pushScore(slug, n);
          localStorage.setItem('labs', JSON.stringify([...new Set([...labDone(), slug])]));
        }
      } else {
        if (v) pen++;                       // Enter روی ورودی خالی اشتباه حساب نمی‌شود
        keep = inp.value;                   // متن تایپ‌شده بماند تا لازم نباشد دستور طولانی دوباره نوشته شود
        const w = hit;
        say = v ? (w ? w.msg : 'این دستور با هدف فعلی نمی‌خواند. مسیر دستور و پارامترها را بررسی کنید.') : 'اول یک دستور بنویس و Enter بزن.';
      }
      draw();
      if (keep) { const n = document.getElementById('cmd'); if (n) { n.value = keep; n.focus(); } }
      keep = '';
    };
  };
  draw();
}
