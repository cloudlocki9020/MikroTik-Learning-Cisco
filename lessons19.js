// ===== افزوده‌های تازه‌ی MTCEWE =====
const R = (id, label, x, y, type) => ({ id, label, x, y, type: type || 'router' });
const P = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const CL = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 157, slug: 'mtcewe-bonding-lacp', title: 'MTCEWE: تجمیع لینک با Bonding و LACP', level: 'MTCEWE · بخش ۳',
  summary: 'ساخت bond با 802.3ad، انتخاب mode و بررسی وضعیت لینک‌ها.',
  scene: { nodes: [R('sw1', 'سوئیچ ۱', 130, 150), R('sw2', 'سوئیچ ۲', 400, 150), P('l', 'سرور', 620, 150)],
    links: [['sw1', 'sw2'], ['sw2', 'l']] },
  steps: [
    { title: 'چرا Bonding', text: 'با تجمیع چند پورت فیزیکی در یک لینک منطقی، پهنای باند اضافه می‌شود و اگر یک کابل قطع شود لینک سرپا می‌ماند. نکته‌ی مهم: هر دو طرف باید یک mode داشته باشند وگرنه bond بالا نمی‌آید. mode=802.3ad همان LACP استاندارد است که با سوئیچ‌های دیگر هم کار می‌کند.', say: 'چند کابل، یک لینک.', cmd: '/interface bonding add name=bond1 mode=802.3ad slaves=ether3,ether4\n/interface bonding print', hop: ['sw1', 'sw2'] },
    { title: 'mode های دیگر', text: 'mode=balance-rr بسته‌ها را به نوبت می‌فرستد (ترتیب بسته‌ها به‌هم می‌ریزد)؛ active-backup فقط یک لینک را فعال نگه می‌دارد و برای پشتیبان‌گیری مناسب است؛ balance-xor بر اساس هش آدرس/پورت تقسیم می‌کند. برای اتصال به سرور یا سوئیچ دیگر 802.3ad انتخاب اول است.', say: 'برای پشتیبان: active-backup.', cmd: '/interface bonding add name=bond2 mode=active-backup slaves=ether5,ether6\n/interface bonding set bond1 lacp-rate=1sec', hop: ['sw1'] },
    { title: 'بررسی وضعیت', text: 'با /interface bonding monitor bond1 وضعیت هر slave را ببینید: هر لینک باید Active و Running باشد. با /interface print ببینید پهنای باند bond چقدر است. اگر l و rx برقرار نیست، کابل یا پورت طرف مقابل را چک کنید.', say: 'هر دو slave باید Active باشند.', cmd: '/interface bonding monitor bond1\n/interface print stats', hop: ['sw2', 'l'] }
  ],
  quiz: [{ q: 'کدام mode برای LACP استاندارد است؟', options: ['802.3ad', 'balance-rr', 'active-backup'], answer: 0, why: '802.3ad همان LACP است که با سوئیچ‌های استاندارد سازگار است.' }, { q: "LACP چه کاری انجام می‌دهد؟", options: ["ترکیب چند لینک در یک لینک منطقی", "رمزنگاری لینک", "کاهش تأخیر"], answer: 0, why: "افزایش پهنای باند و افزونگی." }] },

{ order: 158, slug: 'mtcewe-bridge-stp', title: 'MTCEWE: STP و RSTP در Bridge', level: 'MTCEWE · بخش ۴',
  summary: 'جلوگیری از حلقه با STP/RSTP، انتخاب root bridge و بررسی نقش پورت‌ها.',
  scene: { nodes: [R('sw1', 'سوئیچ ۱', 120, 90), R('sw2', 'سوئیچ ۲', 120, 250), R('sw3', 'سوئیچ ۳', 400, 170)],
    links: [['sw1', 'sw2'], ['sw1', 'sw3'], ['sw2', 'sw3']] },
  steps: [
    { title: 'چرا STP', text: 'اگر دو سوئیچ با دو کابل به هم وصل شوند، حلقه‌ی لایه ۲ ساخته می‌شود و بسته‌های broadcast بی‌نهایت دور می‌زنند تا شبکه از کار بیفتد. STP یکی از لینک‌ها را Blocked نگه می‌دارد. RSTP سریع‌تر از STP است (چند ثانیه به جای حدود ۳۰ ثانیه).', say: 'حلقه را ببند، بی‌آنکه کابل را قطع کنی.', cmd: '/interface bridge set br-lan protocol-mode=rstp\n/interface bridge print', hop: ['sw1', 'sw2'] },
    { title: 'انتخاب Root Bridge', text: 'روتری که کمترین priority و سپس کمترین MAC را دارد root bridge می‌شود و مسیر همه‌ی سوئیچ‌ها از آن تعیین می‌شود. برای اینکه root را خودتان انتخاب کنید priority را روی آن کم کنید (مثلاً 4096) تا شبکه مسیرش را از آن بگیرد.', say: 'Root را خودت انتخاب کن.', cmd: '/interface bridge set br-lan priority=4096\n/interface bridge port print', hop: ['sw1', 'sw3'] },
    { title: 'بررسی نقش پورت‌ها', text: 'با /interface bridge monitor br-lan می‌بینید چه روتری root است. با /interface bridge port print نقش هر پورت مشخص می‌شود: root-port، designated-port یا backup-port (همان پورت Blocked). با edge=yes روی پورتی که به کاربر می‌رود، از انتظار STP جلوگیری می‌کنید.', say: 'کدام پورت Blocked است؟', cmd: '/interface bridge monitor br-lan\n/interface bridge port print', hop: ['sw2', 'sw3'] }
  ],
  quiz: [{ q: 'STP چه مشکلی را حل می‌کند؟', options: ['حلقه در لایه ۲', 'تداخل کانال وایرلس', 'کمبود IP'], answer: 0, why: 'STP پورت‌ها را Blocked می‌کند تا حلقه بسته نشود.' }, { q: "STP چه مشکلی را حل می‌کند؟", options: ["حلقه در شبکه‌ی لایه ۲", "کمبود آدرس IP", "کندی DNS"], answer: 0, why: "با بستن یکی از مسیرها." }] },

{ order: 159, slug: 'mtcewe-port-isolation', title: 'MTCEWE: جداسازی پورت‌ها و Bridge Horizon', level: 'MTCEWE · بخش ۵',
  summary: 'جلوگیری از ارتباط کلاینت‌ها با هم روی یک bridge با horizon و قوانین bridge filter.',
  scene: { nodes: [P('c1', 'کلاینت ۱', 90, 80), P('c2', 'کلاینت ۲', 90, 240), R('sw', 'سوئیچ', 340, 160), CL('w', 'اینترنت', 600, 160)],
    links: [['c1', 'sw'], ['c2', 'sw'], ['sw', 'w']] },
  steps: [
    { title: 'چرا جداسازی', text: 'در شبکه‌های مهمان یا APهای عمومی، کلاینت‌ها نباید همدیگر را ببینند. راه ساده: bridge horizon. پورت‌هایی که horizon یکسان دارند ترافیکشان به هم نمی‌رسد ولی هر دو می‌توانند به gateway برسند. راه دیگر bridge filter است که دقیق‌تر ولی پرهزینه‌تر است.', say: 'به هم نرسند، ولی به اینترنت برسند.', cmd: '/interface bridge port set [find interface=ether2] horizon=1\n/interface bridge port set [find interface=ether3] horizon=1\n/interface bridge port print', hop: ['sw', 'c1'] },
    { title: 'جداسازی با Bridge Filter', text: 'با /interface bridge filter می‌توانید قوانین دقیق‌تری بگذارید: مثلاً اجازه‌ی ARP و DHCP و ICMP و دور ریختن بقیه‌ی ترافیک بین کلاینت‌ها. توجه: این قوانین ترافیک را از CPU رد می‌کنند و hardware offload را از کار می‌اندازند.', say: 'فیلتر دقیق‌تر، ولی CPU محور.', cmd: '/interface bridge filter add chain=forward in-interface=ether2 out-interface=ether3 action=drop\n/interface bridge filter add chain=forward in-interface=ether3 out-interface=ether2 action=drop\n/interface bridge filter print', hop: ['sw', 'c2'] },
    { title: 'بررسی', text: 'با /interface bridge host print ببینید کدام MAC روی کدام پورت است. برای تست، از کلاینت ۱ به کلاینت ۲ ping بزنید؛ باید timeout شود ولی ping به gateway جواب بدهد.', say: 'ping بین دو کلاینت باید بی‌جواب باشد.', cmd: '/interface bridge host print\n/ping 192.168.10.2 count=3', hop: ['c1', 'c2', 'w'] }
  ],
  quiz: [{ q: 'پورت‌هایی که horizon یکسان دارند چه رفتاری دارند؟', options: ['ترافیکشان به هم نمی‌رسد ولی به gateway می‌رسند', 'کاملاً خاموش می‌شوند', 'فقط broadcast رد و بدل می‌کنند'], answer: 0, why: 'همین باعث جداسازی کلاینت‌ها می‌شود.' }, { q: "Port Isolation چه می‌کند؟", options: ["ترافیک بین پورت‌ها را جدا می‌کند", "سرعت را کم می‌کند", "رمز را عوض می‌کند"], answer: 0, why: "برای امنیت پورت‌های کاربری." }] },

{ order: 160, slug: 'mtcewe-switch-qos-port', title: 'MTCEWE: اولویت‌بندی ترافیک روی سوئیچ', level: 'MTCEWE · بخش ۶',
  summary: 'استفاده از bridge filter و priority برای اولویت‌بندی بسته‌ها در لایه ۲.',
  scene: { nodes: [P('v', 'تلفن VoIP', 90, 80), P('d', 'کاربر عادی', 90, 240), R('sw', 'سوئیچ', 340, 160), CL('w', 'شبکه', 600, 160)],
    links: [['v', 'sw'], ['d', 'sw'], ['sw', 'w']] },
  steps: [
    { title: 'اولویت در لایه ۲', text: 'در سوئیچ‌ها اولویت‌بندی از طریق CoS (بیت‌های 802.1p در تگ VLAN) انجام می‌شود. در RouterOS می‌توانید با bridge filter بسته‌های یک نوع خاص (مثلاً VoIP) را علامت‌گذاری کنید و اولویت آن‌ها را بالا ببرید تا در صف‌های سوئیچ جلو بیفتند.', say: 'بسته‌ی مهم، جلوتر.', cmd: '/interface bridge filter add chain=forward ip-protocol=udp dst-port=5060 action=mark-packet new-packet-mark=voip\n/interface bridge filter print', hop: ['sw', 'v'] },
    { title: 'اولویت‌بندی و صف', text: 'بعد از علامت‌گذاری، با قانون بعدی روی همان packet-mark اولویت بگذارید یا آن را به صف مربوطه در queue tree بدهید. یادتان باشد که bridge filter بسته‌ها را از CPU رد می‌کند؛ برای ترافیک سنگین بهتر است اولویت‌بندی را در لایه ۳ (mangle + queue tree) انجام دهید.', say: 'برای ترافیک سنگین، mangle بهتر است.', cmd: '/interface bridge filter add chain=forward packet-mark=voip action=accept\n/queue tree add name=voip-parent parent=global max-limit=10M\n/queue tree print', hop: ['sw', 'd'] },
    { title: 'بررسی', text: 'با /interface bridge filter print stats ببینید شمارنده‌ی هر قانون چقدر است. اگر صفر است یعنی بسته‌های VoIP از آن قانون رد نمی‌شوند و باید پورت یا پروتکل را چک کنید.', say: 'شمارنده را نگاه کن.', cmd: '/interface bridge filter print stats\n/queue tree print stats', hop: ['sw', 'w'] }
  ],
  quiz: [{ q: 'اولویت‌بندی در لایه ۲ بر اساس چه چیزی است؟', options: ['بیت‌های CoS (802.1p) در تگ VLAN', 'آدرس IP', 'شماره‌ی پورت TCP'], answer: 0, why: 'اولویت‌بندی لایه ۳ با mangle و queue انجام می‌شود.' }, { q: "QoS روی پورت سوئیچ چه کاری می‌کند؟", options: ["اولویت‌دهی به ترافیک مهم", "افزایش سرعت کل", "کاهش تعداد بسته"], answer: 0, why: "ترافیک با اولویت بالاتر زودتر فرستاده می‌شود." }] }
];
