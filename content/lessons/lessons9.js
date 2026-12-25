const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 25, slug: 'cli-mac-access', title: 'خط فرمان و دسترسی با MAC', level: 'MTCNA · بخش ۲۵',
  summary: 'کار با CLI روتر، اتصال بدون IP با MAC و محافظت با Safe Mode.',
  scene: { nodes: [pc('a', 'ترمینال', 90, 150), rt('r', 'روتر', 360, 150), pc('b', 'کامپیوتر دیگر', 580, 150)], links: [['a', 'r'], ['r', 'b']] },
  steps: [
    { title: 'ساختار خط فرمان', text: 'دستورها مثل درخت‌اند. print فهرست می‌دهد، add می‌سازد، set تغییر می‌دهد و remove حذف می‌کند. با کلید Tab دستور کامل می‌شود و با ? راهنمای گزینه‌ها را می‌بینید. با where می‌توان نتیجه را فیلتر کرد.', say: 'Tab و علامت ؟ بهترین دوستان تو هستند!', cmd: '/ip address print\n/ip address add address=192.168.88.1/24 interface=ether2\n/ip address remove numbers=0\n/ip address print where interface=ether2', hop: ['a', 'r'] },
    { title: 'دسترسی با MAC', text: 'MAC-Winbox و MAC-Telnet در لایه ۲ کار می‌کنند و بدون IP هم به روتر وصل می‌شوند؛ وقتی IP را اشتباه تنظیم کرده‌اید نجات‌دهنده‌اند. چون روی شبکه‌ی لایه ۲ باز می‌شوند، فقط روی اینترفیس‌های داخلی فعالشان کنید (لیست LAN باید از قبل ساخته شده باشد).', say: 'IP نداری؟ با MAC هم می‌شود!', cmd: '/tool mac-server set allowed-interface-list=LAN\n/tool mac-server mac-winbox set allowed-interface-list=LAN', hop: ['a', 'r'] },
    { title: 'Safe Mode', text: 'قبل از تغییرهای پرخطر (مثل فایروال یا IP مدیریت) Safe Mode را روشن کنید: دکمه‌ی Safe Mode در Winbox یا Ctrl+X در ترمینال. اگر ارتباط قطع شود، روتر تغییرات را برمی‌گرداند و بیرون از روتر قفل نمی‌شوید.', say: 'اگر اشتباه کنی، خودش برمی‌گردد.', cmd: '', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'MAC-Winbox در کدام لایه کار می‌کند؟', options: ['لایه ۳ و فقط با IP', 'لایه ۲ و بدون نیاز به IP', 'لایه ۷ و فقط روی اینترنت'], answer: 1, why: 'این روش‌ها روی لایه ۲ کار می‌کنند و به IP نیاز ندارند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["خط فرمان و دسترسی با MAC", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «خط فرمان و دسترسی با MAC» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 26, slug: 'upgrade-license', title: 'به‌روزرسانی، Netinstall و لایسنس', level: 'MTCNA · بخش ۲۶',
  summary: 'ترتیب امن به‌روزرسانی RouterOS و firmware، زمان استفاده از Netinstall و معنی سطح لایسنس.',
  scene: { nodes: [rt('r', 'روتر', 100, 150), net('u', 'سرور به‌روزرسانی', 380, 70), pc('p', 'کاربران', 560, 240)], links: [['r', 'u'], ['r', 'p']] },
  steps: [
    { title: 'قبل از به‌روزرسانی', text: 'همیشه ابتدا بکاپ باینری و Export بگیرید و یادداشت‌های نسخه را بخوانید. بعد از به‌روزرسانی ممکن است دستورها یا رفتار بعضی قابلیت‌ها عوض شده باشد.', say: 'اول بکاپ، بعد به‌روزرسانی.', cmd: '/system backup save name=before-upgrade\n/export file=before-upgrade', hop: ['r'] },
    { title: 'RouterOS و firmware', text: 'check-for-updates نسخه‌ی جدید را نشان می‌دهد و install آن را دانلود، نصب و روتر را ریبوت می‌کند. بعد از آن firmware بورد را هم به‌روز کنید و یک بار دیگر ریبوت کنید. هنگام ریبوت ارتباط کاربران موقتاً قطع می‌شود، پس زمان کم‌ترافیک انتخاب کنید.', say: 'ریبوت = چند دقیقه قطعی؛ زمانش را هوشمندانه انتخاب کن.', cmd: '/system package update check-for-updates\n/system package update install\n/system routerboard upgrade\n/system reboot', hop: ['u', 'r', 'p'] },
    { title: 'Netinstall و لایسنس', text: 'Netinstall ابزاری روی کامپیوتر است که وقتی روتر بالا نمی‌آید یا باید سیستم‌عامل از نو نصب شود به‌کار می‌رود (روتر باید در حالت boot مناسب مدل خودش باشد؛ مراحل دقیق را در مستند همان مدل ببینید). سطح لایسنس مشخص می‌کند چه قابلیت‌هایی و با چه محدودیتی فعال است.', say: 'روتر بالا نمی‌آید؟ Netinstall.', cmd: '/system license print', hop: ['r', 'p'] }
  ],
  quiz: [{ q: 'قبل از به‌روزرسانی RouterOS اول باید چه کرد؟', options: ['بکاپ و Export گرفت', 'رمز روتر را حذف کرد', 'اینترنت را قطع کرد'], answer: 0, why: 'اگر مشکلی پیش بیاید با بکاپ می‌توانید به وضعیت قبلی برگردید.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["به‌روزرسانی، Netinstall و لایسنس", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «به‌روزرسانی، Netinstall و لایسنس» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 27, slug: 'subnetting', title: 'زیرشبکه‌بندی (Subnetting)', level: 'MTCNA · بخش ۲۷',
  summary: 'چطور یک شبکه را به چند زیرشبکه تقسیم کنیم و آدرس هر کدام را حساب کنیم.',
  scene: { nodes: [rt('r', 'روتر', 320, 150), pc('a', 'LAN-A', 80, 60), pc('b', 'LAN-B', 80, 240), pc('c', 'LAN-C', 560, 60), pc('d', 'LAN-D', 560, 240)], links: [['r', 'a'], ['r', 'b'], ['r', 'c'], ['r', 'd']] },
  steps: [
    { title: 'CIDR و تعداد آدرس‌ها', text: 'عدد بعد از / تعداد بیت‌های بخش شبکه است. هر بیتی که به شبکه اضافه کنید، تعداد آدرس‌ها نصف می‌شود: /24 ← 256، /25 ← 128، /26 ← 64، /27 ← 32، /30 ← 4. از هر زیرشبکه دو آدرس (شبکه و broadcast) قابل استفاده نیست؛ پس /26 شصت‌ودو آدرس و /30 دو آدرس قابل استفاده دارد.', say: 'یک بیت بیشتر، نصف آدرس!', cmd: '', hop: ['r', 'a'] },
    { title: 'تقسیم یک /24 به چهار /26', text: 'هر /26 شامل ۶۴ آدرس است، پس شروع زیرشبکه‌ها 0، 64، 128 و 192 است: 192.168.10.0/26 و .64/26 و .128/26 و .192/26. اولین آدرس قابل استفاده‌ی هر کدام را معمولاً برای Gateway می‌گذاریم: .1، .65، .129 و .193.', say: 'چهار گروه ۶۴تایی؛ بدون هم‌پوشانی.', cmd: '/ip address add address=192.168.10.1/26 interface=ether2\n/ip address add address=192.168.10.65/26 interface=ether3\n/ip address add address=192.168.10.129/26 interface=ether4\n/ip address add address=192.168.10.193/26 interface=ether5', hop: ['r', 'a', 'r', 'b', 'r', 'c', 'r', 'd'] },
    { title: 'نکته‌های عملی', text: 'برای لینک بین دو روتر از /30 استفاده کنید تا آدرس هدر نرود. قبل از تنظیم، تقسیم‌بندی را روی کاغذ برنامه‌ریزی کنید و مطمئن شوید هیچ دو زیرشبکه‌ای هم‌پوشانی ندارند.', say: 'برنامه‌ریزی قبل از تنظیم!', cmd: '/ip address add address=10.0.12.1/30 interface=ether1', hop: ['r'] }
  ],
  quiz: [{ q: 'شروع چهارمین /26 در شبکه‌ی 192.168.10.0/24 کدام است؟', options: ['192.168.10.192', '192.168.10.128', '192.168.10.64'], answer: 0, why: 'شروع‌ها 0 و 64 و 128 و 192 هستند؛ چهارمی 192 است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["زیرشبکه‌بندی (Subnetting)", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «زیرشبکه‌بندی (Subnetting)» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 28, slug: 'address-list-conntrack', title: 'Address List و Connection Tracking', level: 'MTCNA · بخش ۲۸',
  summary: 'گروه‌بندی آدرس‌ها برای قانون‌های فایروال و فهمیدن اینکه روتر اتصال‌ها را چطور دنبال می‌کند.',
  scene: { nodes: [net('a', 'اینترنت', 80, 150), rt('r', 'روتر', 330, 150), pc('p', 'کاربران', 570, 150)], links: [['a', 'r'], ['r', 'p']] },
  steps: [
    { title: 'Address List', text: 'Address List مجموعه‌ای نام‌دار از آدرس‌ها و شبکه‌هاست. با یک قانون می‌توانید کل لیست را بست یا مجاز کرد. با timeout هم آدرس بعد از مدتی خودکار از لیست حذف می‌شود.', say: 'یک لیست، یک قانون.', cmd: '/ip firewall address-list add list=blocked address=203.0.113.5\n/ip firewall address-list add list=temp address=198.51.100.7 timeout=1h', hop: ['r'] },
    { title: 'استفاده در قانون‌ها', text: 'به‌جای src-address از src-address-list (یا dst-address-list) در فیلتر، NAT و Mangle استفاده کنید. هر آدرسی که بعداً به لیست اضافه شود، خودکار مشمول همان قانون می‌شود.', say: 'آدرس جدید؟ فقط به لیست اضافه‌اش کن.', cmd: '/ip firewall filter add chain=input src-address-list=blocked action=drop', hop: ['a', 'r'] },
    { title: 'Connection Tracking', text: 'روتر هر اتصال را با وضعیتش دنبال می‌کند: new (بسته‌ی اول اتصال جدید)، established (اتصال برقرارشده)، related (مرتبط با اتصالی دیگر مثل پاسخ ICMP) و invalid (نامعتبر). معمولاً established و related را مجاز و invalid را Drop می‌کنیم.', say: 'اتصال جدید؟ برقرارشده؟ نامعتبر؟', cmd: '/ip firewall connection print\n/ip firewall filter add chain=forward connection-state=established,related action=accept\n/ip firewall filter add chain=forward connection-state=invalid action=drop', hop: ['p', 'r', 'a'] }
  ],
  quiz: [{ q: 'وضعیت connection-state=new یعنی چه؟', options: ['بسته‌ی اول یک اتصال جدید', 'اتصال برقرارشده', 'بسته‌ی نامعتبر'], answer: 0, why: 'new فقط برای شروع اتصال است؛ بعد از پاسخ، اتصال established می‌شود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Address List و Connection Tracking", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Address List و Connection Tracking» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 29, slug: 'wireless-modes', title: 'حالت‌های وایرلس: AP، Station و Bridge', level: 'MTCNA · بخش ۲۹',
  summary: 'تفاوت حالت‌های رادیو و اینکه هر کدام برای چه کاری است. (بسته‌ی wireless کلاسیک)',
  scene: { nodes: [rt('ap', 'AP اصلی', 90, 150), rt('s', 'روتر کلاینت', 330, 150), pc('p', 'کامپیوتر', 570, 150)], links: [['ap', 's'], ['s', 'p']] },
  steps: [
    { title: 'AP و Station', text: 'ap-bridge یعنی روتر Access Point است و چند کلاینت به آن وصل می‌شوند. station یعنی روتر مثل یک کلاینت به AP دیگر (مثلاً دکل ISP) وصل می‌شود.', say: 'من AP‌ام؛ تو کلاینتی.', cmd: '/interface wireless set wlan1 mode=ap-bridge ssid=Office\n/interface wireless set wlan1 mode=station ssid=Office security-profile=client-sec', hop: ['s', 'ap'] },
    { title: 'حالت Bridge و محدودیت Station', text: 'حالت bridge برای اتصال نقطه‌به‌نقطه‌ی یک AP و یک کلاینت مشخص به‌کار می‌رود. با station معمولاً پشت روتر کلاینت یک شبکه‌ی جدا (لایه ۳) می‌سازید و به مسیریابی یا NAT نیاز دارید؛ اگر یک LAN یکپارچه بدون NAT می‌خواهید باید حالت‌های ویژه‌ای مثل station-bridge را در مستند RouterOS بررسی کنید.', say: 'station یک LAN شفاف نمی‌دهد.', cmd: '', hop: ['ap', 's', 'p'] },
    { title: 'اسکن و سیگنال', text: 'با scan شبکه‌های اطراف را ببینید و با monitor وضعیت اتصال و سیگنال را. توجه: در RouterOS نسخه‌ی ۷ بسته‌ی جدید Wi-Fi دستورهایش زیر /interface wifi است و با این دستورهای کلاسیک فرق دارد.', say: 'سیگنال -۵۵؟ عالی!', cmd: '/interface wireless scan wlan1\n/interface wireless monitor wlan1 once', hop: ['s', 'ap', 's'] }
  ],
  quiz: [{ q: 'حالت station در وایرلس یعنی چه؟', options: ['روتر مثل کلاینت به یک AP وصل می‌شود', 'روتر AP برای چند کلاینت است', 'رادیو خاموش است'], answer: 0, why: 'station کلاینت است؛ ap-bridge خودش AP است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["AP، Station و Bridge", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «AP، Station و Bridge» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 30, slug: 'ntp-time', title: 'ساعت درست با NTP', level: 'MTCNA · بخش ۳۰',
  summary: 'چرا ساعت روتر مهم است و چطور آن را همگام کنیم.',
  scene: { nodes: [net('n', 'سرور NTP', 90, 150), rt('r', 'روتر', 340, 150), pc('l', 'لاگ‌ها', 570, 150)], links: [['n', 'r'], ['r', 'l']] },
  steps: [
    { title: 'چرا ساعت مهم است؟', text: 'لاگ با ساعت اشتباه برای بررسی حوادث بی‌فایده است و بعضی قابلیت‌ها (مثل گواهی‌ها و زمان‌بندی) به ساعت درست نیاز دارند. روترها باتری ساعت کوچکی دارند و ممکن است بعد از قطع برق ساعتشان خراب شود.', say: 'ساعت اشتباه؟ لاگ بی‌ارزش!', cmd: '', hop: ['r', 'l'] },
    { title: 'NTP Client', text: 'NTP از UDP پورت 123 استفاده می‌کند. NTP Client را فعال کنید و یک یا چند سرور بدهید تا روتر ساعتش را به‌طور مداوم همگام نگه دارد.', say: 'ساعتم را با سرور هماهنگ می‌کنم.', cmd: '/system ntp client set enabled=yes servers=pool.ntp.org', hop: ['n', 'r'] },
    { title: 'منطقه‌ی زمانی و بررسی', text: 'منطقه‌ی زمانی را تنظیم کنید تا لاگ‌ها به وقت محلی نوشته شوند و با print از همگام بودن مطمئن شوید.', say: 'حالا همه‌چیز با ساعت درست ثبت می‌شود.', cmd: '/system clock set time-zone-name=Asia/Tehran\n/system ntp client print\n/system clock print', hop: ['r', 'l'] }
  ],
  quiz: [{ q: 'NTP روی کدام پورت و پروتکل کار می‌کند؟', options: ['TCP 80', 'UDP 123', 'UDP 53'], answer: 1, why: 'NTP از UDP پورت 123 استفاده می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["ساعت درست با NTP", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «ساعت درست با NTP» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 31, slug: 'profiler-dude', title: 'Profiler و The Dude', level: 'MTCNA · بخش ۳۱',
  summary: 'دو ابزار نظارتی MikroTik: دیدن مصرف CPU و مانیتورینگ چند دستگاه با نقشه. (مفهومی، بدون ماموریت عملی)',
  scene: { nodes: [rt('r', 'روتر', 110, 150), pc('d', 'The Dude', 360, 70), rt('r2', 'روتر دیگر', 560, 230)], links: [['r', 'd'], ['d', 'r2'], ['r', 'r2']] },
  steps: [
    { title: 'Profiler', text: 'اگر CPU روتر بالاست، Profiler نشان می‌دهد هر فرایند (مثل firewall، routing یا queuing) چند درصد از پردازنده را مصرف می‌کند. با Ctrl+C متوقفش می‌کنید.', say: 'کدام فرایند CPU می‌خورد؟', cmd: '/tool profile', hop: ['r'] },
    { title: 'The Dude', text: 'The Dude برنامه‌ی رایگان MikroTik برای کشف خودکار دستگاه‌ها، رسم نقشه‌ی شبکه و مانیتورینگ با هشدار است. معمولاً روی یک سرور یا کامپیوتر همیشه‌روشن نصب می‌شود و با SNMP و Ping وضعیت دستگاه‌ها را می‌پرسد.', say: 'نقشه‌ی زنده‌ی کل شبکه.', cmd: '', hop: ['d', 'r', 'd', 'r2'] },
    { title: 'چه زمانی کدام؟', text: 'برای فهمیدن علت CPU بالای یک روتر از Profiler استفاده کنید. برای دیدن وضعیت چند دستگاه در طول زمان از The Dude یا ترکیب Netwatch و SNMP کمک بگیرید.', say: 'ابزار درست برای مسئله‌ی درست.', cmd: '', hop: ['r', 'd'] }
  ],
  quiz: [{ q: 'Profiler چه چیزی را نشان می‌دهد؟', options: ['سرعت اینترنت', 'رمز کاربران', 'مصرف CPU توسط فرایندهای روتر'], answer: 2, why: 'Profiler سهم هر فرایند از پردازنده را نشان می‌دهد.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Profiler و The Dude", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Profiler و The Dude» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] }
];
