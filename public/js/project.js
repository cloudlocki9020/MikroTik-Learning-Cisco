// صفحه‌ی «درباره‌ی پروژه» — با همان لحن شوخ‌طبع README
async function projectPage() {
  const [ls, ms, cnt] = await Promise.all([
    fetch('/api/lessons').then(r => r.json()).catch(() => []),
    fetch('/api/scenarios').then(r => r.json()).catch(() => []),
    fetch('/api/counts').then(r => r.json()).catch(() => ({}))
  ]);
  const dn = done();
  const tracks = (typeof TRACKS !== 'undefined') ? TRACKS : [];
  const nL = cnt.lessons || ls.length || 162, nM = cnt.scenarios || ms.length || 260, nQ = cnt.questions || 743, nT = tracks.length || 11;
  const cisco = ms.filter(m => m.vendor === 'cisco').length;
  // درس‌های هر مسیر: از همان تابعی که صفحه‌ی اصلی استفاده می‌کند
  const countOf = id => ls.filter(l => trackOf(l) === id).length;
  const items = tracks.map(t => `<button type="button" class="pchip" data-track="${esc(t.id)}">${t.icon || '🎯'} <b>${esc(t.t || t.id)}</b> <small class="muted">${countOf(t.id)} درس</small></button>`).join('');
  const pct = Math.min(100, Math.round(dn.length / nL * 100));

  app.innerHTML = `<h1>🧑‍🍳 درباره‌ی این پروژه</h1>
  <p class="lead">یک آکادمی شبکه که برای یادگیری ساخته شده، با درس‌های کارتونی، آزمایشگاهی که با دستور تو روشن می‌شود، و روتری خیالی که اگر غلط بزنی تمسخرت می‌کند. جدی نگویید: ما خودمان هم به آن اعتماد داریم، ولی <b>۰ از ۲۹۳۵</b> بررسی خطا داریم.</p>

  <section class="prof">
    <div class="ring"><svg viewBox="0 0 120 120"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" cx="60" cy="60" r="54" stroke-dasharray="${pct * 3.393} 339.3" transform="rotate(-90 60 60)"/></svg><b>${pct}٪</b></div>
    <div><h2 style="margin:0">📊 این خانه چند اتاق دارد</h2>
      <p class="muted">${nL} درس · ${nM} ماموریت · ${nQ} سؤال · ${nT} مسیر یادگیری · ${cisco} ماموریت سیسکو</p>
      <p class="muted">تو ${dn.length} درس را تمام کرده‌ای. بقیه‌اش هم منتظر است، عجله‌ای نیست.</p></div>
  </section>

  <section class="syl"><h2>🎪 چه چیزهایی داخلش است؟</h2>
    <div class="syl-row"><span class="stdot ok"></span><div><b>📚 درس‌ها — «کارتون + دستور واقعی»</b><br><small class="muted">هر درس یک انیمیشن از مسیر بسته‌ها دارد، بعد مراحلش با دستور واقعی RouterOS یا Cisco IOS می‌آید، آخرش یک آزمون کوتاه. برچسب هر درس مثل «MTCNA · سرفصل ۱» است تا بتوانی با Outline رسمی مقایسه‌اش کنی.</small></div></div>
    <div class="syl-row"><span class="stdot ok"></span><div><b>🧪 آزمایشگاه — «دستور بزن، شبکه روشن شود»</b><br><small class="muted">دستور را با اختصار هم قبول می‌کند (<code>conf t</code>، <code>int g0/0</code>، <code>sh ip int br</code>)، ترتیب پارامترها مهم نیست، و ۱ تا ۳ ستاره بر اساس تعداد اشتباه می‌گیری.</small></div></div>
    <div class="syl-row"><span class="stdot ok"></span><div><b>📝 آزمون — «۱۰ سؤال، تایمر، و آبروی تو»</b><br><small class="muted">۱۰ سؤال تصادفی با تایمر، کارنامه‌ی هر مبحث، مرور اشتباه‌ها، و آزمون جدا برای هر مسیر. تصحیح کامل سمت سرور است و پاسخ درست هرگز به مرورگر نمی‌رود.</small></div></div>
    <div class="syl-row"><span class="stdot part"></span><div><b>👤 حساب کاربری</b><br><small class="muted">ثبت‌نام، ذخیره‌ی پیشرفت، streak روزانه، سطح، جدول امتیازات و گواهی چاپی.</small></div></div>
    <div class="syl-row"><span class="stdot part"></span><div><b>📱 PWA</b><br><small class="muted">قابل نصب، و درس‌ها بعد از اولین بازدید آفلاین هم باز می‌شوند — در مترو هم می‌شود Packet Flow خواند.</small></div></div>
  </section>

  <section class="syl"><h2>🗺️ مسیرهای یادگیری</h2>
    <div class="chips">${items || '<span class="muted">مسیری ثبت نشده</span>'}</div>
    <p class="muted" style="margin-top:12px">از «چطور کابل می‌زنند» تا «چطور SD-WAN می‌سازند»؛ هر مسیر آزمون خودش را دارد. روی هر مسیر بزن تا همان تب روی صفحه‌ی اصلی باز شود.</p>
  </section>

  <section class="syl"><h2>⚠️ صداقت محتوا (بخش جدی ماجرا)</h2>
    <div class="syl-row"><span class="stdot none"></span><div><small class="muted">درس‌ها و دستورهای MTCRE، CCNA، CCNP و امنیت را از حافظه و برای یادگیری نوشته‌ام؛ نه مواد رسمی MikroTik یا Cisco هستند و نه نمونه‌سؤال آزمون رسمی.</small></div></div>
    <div class="syl-row"><span class="stdot none"></span><div><small class="muted">نحو BGP در RouterOS 7 بین نسخه‌ها تغییر کرده است. قبل از اتکا، با مستند رسمی و ترجیحاً روی دستگاه یا شبیه‌ساز بازبینی کن.</small></div></div>
    <div class="syl-row"><span class="stdot none"></span><div><small class="muted">دستورهای RouterOS روی دستگاه واقعی آزمایش نشده‌اند؛ نمونه‌ها را با نسخه‌ی RouterOS خودت بسنج.</small></div></div>
    <div class="syl-row"><span class="stdot none"></span><div><small class="muted">ستاره‌ی ماموریت‌ها هنوز از مرورگر اعلام می‌شود، پس جدول امتیازات قابل جعل است و برای رقابت دوستانه است نه جایزه‌ی واقعی. لطفاً با ستاره‌های تقلبی قهرمان نشو.</small></div></div>
    <div class="syl-row"><span class="stdot none"></span><div><small class="muted">گواهی داخلی آکادمی است و جایگزین گواهی رسمی MikroTik یا Cisco نیست. (هرچند چاپش قشنگ است و می‌شود روی دیوار اتاق زد.)</small></div></div>
  </section>

  <section class="syl"><h2>🧰 با چه ساخته شده؟</h2>
    <div class="chips">
      <span class="pchip">Node.js</span><span class="pchip">Express</span><span class="pchip">MongoDB</span>
      <span class="pchip">جاوااسکریپت ساده (بدون فریم‌ورک!)</span><span class="pchip">Vazirmatn</span>
    </div>
    <p class="muted" style="margin-top:12px">فرانت‌اند بدون React و Vue نوشته شده، چون ما به خودمان اعتماد داریم. اسکریپت <code>check-data.js</code> هم بیشتر از بعضی شرکت‌ها تست دارد.</p>
  </section>

  <section class="syl"><h2>🤝 مشارکت و مجوز</h2>
    <p class="muted">یک درس یا ماموریت اضافه کن، <code>npm run check</code> را بزن تا ۰ خطا بدهد، عدد <code>V</code> در <code>public/sw.js</code> را یکی بالا ببر و PR بده.</p>
    <p class="muted">این پروژه برای یادگیری ساخته شده. <b>MikroTik</b>، <b>RouterOS</b>، <b>Cisco</b> و <b>IOS</b> نام‌ها و علامت‌های تجاری شرکت‌های خودشان‌اند؛ این آکادمی هیچ وابستگی رسمی به آن‌ها ندارد.</p>
  </section>

  <p class="muted" style="margin-top:20px;text-align:center">ساخته‌شده با ☕، Node.js، و کمی وسواس روی «این دستور را که غلط زدی».<br>اگر بعد از این آکادمی هنوز هم گفتی «شبکه یعنی پینگ»، بگو تا یک ماموریت FastTrack برایت بسازیم. ⚡</p>`;
  app.querySelectorAll('[data-track]').forEach(b => b.onclick = () => { localStorage.setItem('track', b.dataset.track); location.hash = '#/'; });
}
