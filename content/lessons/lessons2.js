const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 5, slug: 'bridge-switch', title: 'Bridge و سوئیچینگ', level: 'MTCNA · بخش ۵',
  summary: 'چند پورت را با Bridge به یک شبکه‌ی واحد تبدیل کنیم؛ درست مثل یک سوئیچ.',
  scene: { nodes: [pc('a', 'PC-1', 80, 80), pc('b', 'PC-2', 80, 230), rt('r', 'bridge1', 330, 150), pc('c', 'PC-3', 550, 150)], links: [['a', 'r'], ['b', 'r'], ['r', 'c']] },
  steps: [
    { title: 'ساخت Bridge', text: 'Bridge چند اینترفیس را در لایه ۲ به هم وصل می‌کند. روتر جدول MAC را یاد می‌گیرد و بسته را فقط به پورت درست می‌فرستد.', say: 'من مثل سوئیچ، MAC همه را حفظ می‌کنم!', cmd: '/interface bridge add name=bridge1', hop: ['a', 'r', 'c'] },
    { title: 'افزودن پورت‌ها', text: 'پورت‌های LAN را عضو bridge کنید. پورت WAN (ether1) را عضو نکنید.', say: 'ether1 را به من نده، اینترنت است!', cmd: '/interface bridge port add bridge=bridge1 interface=ether2\n/interface bridge port add bridge=bridge1 interface=ether3', hop: ['b', 'r', 'a'] },
    { title: 'مشاهده‌ی جدول MAC', text: 'با host print می‌بینید هر MAC پشت کدام پورت است. اگر مقصد ناشناس باشد، بسته به همه‌ی پورت‌ها Flood می‌شود.', say: 'PC-3 پشت ether3 است.', cmd: '/interface bridge host print', hop: ['c', 'r', 'a'] }
  ],
  quiz: [{ q: 'Bridge در کدام لایه کار می‌کند؟', options: ['لایه ۲', 'لایه ۳', 'لایه ۷'], answer: 0, why: 'Bridge بر پایه‌ی MAC و در لایه Data Link کار می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Bridge و سوئیچینگ", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Bridge و سوئیچینگ» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 6, slug: 'static-routing', title: 'مسیریابی ایستا', level: 'MTCNA · بخش ۶',
  summary: 'به روتر بگوییم بسته‌ی هر شبکه را از کدام همسایه عبور دهد.',
  scene: { nodes: [pc('a', 'LAN-A', 70, 150), rt('r1', 'R1', 230, 150), rt('r2', 'R2', 400, 150), pc('b', 'LAN-B', 560, 150)], links: [['a', 'r1'], ['r1', 'r2'], ['r2', 'b']] },
  steps: [
    { title: 'جدول مسیریابی', text: 'روتر برای هر مقصد دنبال طولانی‌ترین prefix منطبق می‌گردد. شبکه‌های مستقیم خودکار اضافه می‌شوند (DAC).', say: 'اول جدولم را نگاه می‌کنم.', cmd: '/ip route print', hop: ['a', 'r1'] },
    { title: 'مسیر ایستا', text: 'برای رسیدن به LAN-B باید R1 بداند gateway بعدی R2 است.', say: 'برای ۱۰.۰.۲.۰/۲۴ برو سراغ R2.', cmd: '/ip route add dst-address=10.0.2.0/24 gateway=10.0.12.2', hop: ['a', 'r1', 'r2', 'b'] },
    { title: 'مسیر پیش‌فرض', text: 'مسیر 0.0.0.0/0 یعنی «هر چیزی که نمی‌شناسی را به این gateway بده».', say: 'نمی‌دانم کجاست؟ بفرست به ISP!', cmd: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1', hop: ['b', 'r2', 'r1', 'a'] }
  ],
  quiz: [{ q: 'مسیر 0.0.0.0/0 چیست؟', options: ['مسیر پیش‌فرض', 'آدرس broadcast', 'آدرس loopback'], answer: 0, why: 'همه‌ی مقصدهای ناشناخته را به یک gateway می‌فرستد.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["مسیریابی ایستا", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «مسیریابی ایستا» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 7, slug: 'queue-qos', title: 'مدیریت پهنای‌باند (Queue)', level: 'MTCNA · بخش ۷',
  summary: 'سرعت هر کاربر را محدود کنیم تا یک نفر کل اینترنت را نبلعد.',
  scene: { nodes: [pc('a', 'کاربر پرمصرف', 80, 80), pc('b', 'کاربر عادی', 80, 230), rt('r', 'Queue', 320, 150), net('i', 'اینترنت', 540, 150)], links: [['a', 'r'], ['b', 'r'], ['r', 'i']] },
  steps: [
    { title: 'Simple Queue', text: 'ساده‌ترین راه: برای یک IP یا شبکه، حداکثر سرعت آپلود/دانلود تعیین کنید. فرمت max-limit به شکل upload/download است.', say: 'تو فقط ۵ مگابیت!', cmd: '/queue simple add name=user1 target=192.168.10.50/32 max-limit=2M/5M', hop: ['a', 'r', 'i'] },
    { title: 'محدودیت کل شبکه', text: 'با target روی کل LAN می‌توانید سقف کل را بگذارید. ترتیب صف‌ها مهم است؛ اولین تطابق اعمال می‌شود.', say: 'ظرفیت لوله محدود است.', cmd: '/queue simple add name=all target=192.168.10.0/24 max-limit=20M/50M', hop: ['b', 'r', 'i'] },
    { title: 'Burst', text: 'Burst اجازه می‌دهد چند ثانیه سرعت بیشتر بگیرید؛ برای باز شدن سریع صفحات وب عالی است.', say: 'یک نفس تند، بعد آرام!', cmd: '/queue simple set user1 burst-limit=4M/10M burst-threshold=1M/3M burst-time=10s/10s', hop: ['i', 'r', 'b'] }
  ],
  quiz: [{ q: 'در max-limit=2M/5M عدد اول چیست؟', options: ['دانلود', 'آپلود', 'پینگ'], answer: 1, why: 'در RouterOS ابتدا آپلود (target-upload) و سپس دانلود می‌آید.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["مدیریت پهنای‌باند (Queue)", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «مدیریت پهنای‌باند (Queue)» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 8, slug: 'wireless', title: 'وایرلس و امنیت Wi-Fi', level: 'MTCNA · بخش ۸',
  summary: 'یک شبکه‌ی بی‌سیم امن بسازیم: SSID، باند، کانال و رمزنگاری.',
  scene: { nodes: [pc('a', 'موبایل', 80, 150), rt('r', 'Access Point', 320, 150), net('i', 'اینترنت', 540, 150)], links: [['a', 'r'], ['r', 'i']] },
  steps: [
    { title: 'تنظیمات رادیو', text: 'SSID، باند (2.4 یا 5 گیگاهرتز) و کانال را مشخص کنید. کانال‌های 1، 6 و 11 در 2.4GHz با هم تداخل ندارند.', say: 'من اینجا روی کانال ۶ هستم.', cmd: '/interface wireless set wlan1 mode=ap-bridge ssid=Academy band=2ghz-g/n frequency=2437', hop: ['r'] },
    { title: 'امنیت WPA2', text: 'یک security profile با WPA2-PSK بسازید و به رادیو وصل کنید. هرگز شبکه‌ی باز نگذارید.', say: 'رمز لازم است، بدون رمز ورود ممنوع!', cmd: '/interface wireless security-profiles add name=sec authentication-types=wpa2-psk wpa2-pre-shared-key="رمز-قوی-۱۲۳"\n/interface wireless set wlan1 security-profile=sec', hop: ['a', 'r'] },
    { title: 'بررسی کلاینت‌ها', text: 'در registration table سیگنال (dBm) هر کلاینت را ببینید. مقدار نزدیک‌تر به صفر، مثلاً -50، بهتر از -80 است.', say: 'سیگنال موبایل -۵۵ است. عالی!', cmd: '/interface wireless registration-table print', hop: ['a', 'r', 'i'] }
  ],
  quiz: [{ q: 'کدام سیگنال بهتر است؟', options: ['-50 dBm', '-80 dBm', 'هر دو یکی‌اند'], answer: 0, why: 'هرچه عدد به صفر نزدیک‌تر باشد سیگنال قوی‌تر است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["وایرلس و امنیت Wi-Fi", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «وایرلس و امنیت Wi-Fi» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] }
];
