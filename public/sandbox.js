// تمرین آزاد: یک ترمینال شبیه‌سازی‌شده که بدون هدف و امتیاز دستور می‌گیرد.
// هدف: کاربر بتواند دستورهای RouterOS را بدون «قانون» تمرین کند و ببیند چه پاسخی می‌گیرد.
const SANDBOX_HELP = [
  ['/ip address print', 'لیست آدرس‌های IP روتر'],
  ['/ip route print', 'جدول مسیریابی'],
  ['/interface print', 'اینترفیس‌ها'],
  ['/ip firewall filter print', 'قوانین فایروال'],
  ['/ip firewall nat print', 'قوانین NAT'],
  ['/system resource print', 'منابع و نسخه‌ی RouterOS'],
  ['/system identity print', 'نام روتر'],
  ['/log print', 'آخرین لاگ‌ها'],
  ['/ping 8.8.8.8', 'تست اتصال'],
  ['/export', 'خروجی کامل پیکربندی'],
  ['help', 'همین راهنما']
];

function sandboxPage() {
  app.innerHTML = `<h1>🧫 تمرین آزاد</h1>
  <p class="lead">این یک ترمینال تمرینی است: هر دستوری که بخواهی بنویس و Enter بزن. هیچ هدفی، امتیازی یا ستاره‌ای در کار نیست — فقط برای تمرین و دیدن پاسخ.</p>
  <div class="term" id="sbterm" dir="ltr" role="log" aria-live="polite" aria-label="خروجی تمرین آزاد"></div>
  <div class="term" dir="ltr"><div class="row"><span>[admin@MikroTik] &gt;</span><input id="sbcmd" autocomplete="off" spellcheck="false" aria-label="دستور تمرین آزاد"></div></div>
  <p class="muted">راهنمای سریع: ${SANDBOX_HELP.map(([c]) => `<code>${esc(c)}</code>`).join(' · ')}</p>
  <button class="btn ghost" id="sbclear">پاک کردن خروجی</button>`;
  const term = document.getElementById('sbterm'), inp = document.getElementById('sbcmd');
  const say = t => { const d = document.createElement('div'); d.className = 'ok'; d.textContent = t; term.appendChild(d); term.scrollTop = term.scrollHeight; };
  say('آماده‌ای. یک دستور بنویس، مثلاً /ip address print');
  inp.focus();
  document.getElementById('sbclear').onclick = () => { term.innerHTML = ''; inp.focus(); };

  inp.onkeydown = e => {
    if (e.key !== 'Enter') return;
    const v = inp.value.trim().replace(/\s+/g, ' ');
    if (!v) return;
    inp.value = '';
    say('[admin@MikroTik] > ' + v);
    const low = v.toLowerCase().replace(/^\//, '');
    if (low === 'help' || low === '?') { SANDBOX_HELP.forEach(([c, d]) => say(`  ${c} — ${d}`)); return; }
    if (/^(ip address|ip addr)/.test(low)) { say('  #   ADDRESS            NETWORK         INTERFACE'); say('  0   192.168.88.1/24    192.168.88.0/24 bridge'); return; }
    if (/^(ip route)/.test(low)) { say('  DST-ADDRESS      PREF-SRC        GATEWAY         DISTANCE'); say('  0 S  0.0.0.0/0        0.0.0.0         192.168.88.254  1'); return; }
    if (/^(interface)/.test(low)) { say('  NAME        TYPE      ACTUAL-MTU  RUNNING'); say('  bridge      Bridge    1500        yes'); say('  ether1      Ether    1500        yes'); return; }
    if (/firewall filter/.test(low)) { say('  0    chain=input action=accept connection-state=established,related'); say('  1    chain=input action=drop in-interface=ether1'); return; }
    if (/firewall nat/.test(low)) { say('  0    chain=srcnat action=masquerade out-interface-list=WAN'); return; }
    if (/system resource/.test(low)) { say('  uptime: 3d04:12:09   version: 7.15.2 (stable)   board-name: RB5009UG+S+'); return; }
    if (/system identity/.test(low)) { say('  name: MikroTik'); return; }
    if (/log print/.test(low)) { say('  system,info: configuration changed by admin'); return; }
    if (/^ping/.test(low)) { say('  seq=0 host=8.8.8.8 time=11ms'); say('  seq=1 host=8.8.8.8 time=12ms'); return; }
    if (/^export/.test(low)) { say('  /ip address add address=192.168.88.1/24 interface=bridge'); say('  ... (در تمرین آزاد خروجی کوتاه شد)'); return; }
    say('  این دستور در تمرین آزاد شناخته نشد. "help" را بزن تا لیست دستورهای پشتیبانی‌شده را ببینی.');
  };
}
