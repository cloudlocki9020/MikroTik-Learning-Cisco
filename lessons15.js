// مسیرهای حرفه‌ای میکروتیک: MTCWE (وایرلس)، MTCSE (امنیت)، MTCTCE (ترافیک)، MTCUME (کاربران) و MTCEWE (سوئیچینگ)
const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
// ===== MTCWE =====
{ order: 136, slug: 'mtcwe-wireless-ap-basic', title: 'MTCWE: راه‌اندازی Access Point و امنیت WPA2', level: 'MTCWE · بخش ۱',
  summary: 'ساخت SSID، انتخاب باند و کانال، WPA2 و اتصال کلاینت به AP.',
  scene: { nodes: [pc('c', 'لپ‌تاپ', 80, 150), rt('ap', 'AP میکروتیک', 330, 150), net('i', 'اینترنت', 570, 150)], links: [['c', 'ap'], ['ap', 'i']] },
  steps: [
    { title: 'اینترفیس وایرلس', text: 'در RouterOS هر رادیو یک اینترفیس وایرلس است (مثلاً wlan1). برای AP شدن، mode را ap-bridge می‌گذاریم: هم به کلاینت‌ها سرویس می‌دهد و هم مثل bridge عمل می‌کند. band و frequency-range باید با استاندارد رادیو (2ghz-b/g/n یا 5ghz-a/n/ac) هم‌خوان باشد.', say: 'mode=ap-bridge یعنی AP.', cmd: '/interface wireless set wlan1 mode=ap-bridge band=2ghz-b/g/n frequency=2412 ssid=MikroLAN disabled=no', hop: ['ap', 'c'] },
    { title: 'امنیت WPA2', text: 'هیچ‌وقت بدون رمز سرویس ندهید. security-profile را با authentication-types=wpa2-psk و رمز حداقل ۸ کاراکتری می‌سازید. wpa-psk بدون AES امن نیست و WPA3 در RouterOS نسخه‌های تازه پشتیبانی می‌شود.', say: 'WPA2-PSK + AES.', cmd: '/interface wireless security-profiles add name=lan-sec mode=dynamic-keys authentication-types=wpa2-psk wpa2-pre-shared-key=Heslo12345', hop: ['ap'] },
    { title: 'اتصال و بررسی', text: 'پروفایل امنیتی را روی اینترفیس بگذارید و با /interface wireless registration-table ببینید کلاینت‌ها با چه سیگنالی (signal-strength) وصل شده‌اند. سیگنال نزدیک -60dBm خوب است و زیر -80dBm ناپایدار.', say: 'سیگنال را نگاه کن.', cmd: '/interface wireless set wlan1 security-profile=lan-sec\n/interface wireless registration-table print', hop: ['c', 'ap'] }
  ],
  quiz: [{ q: 'برای سرویس‌دهی به کلاینت‌ها کدام mode مناسب است؟', options: ['station', 'ap-bridge', 'monitor'], answer: 1, why: 'station کلاینت است و monitor فقط شنود می‌کند.' }, { q: "برای امنیت AP کدام روش رمزنگاری توصیه می‌شود؟", options: ["WPA2 یا WPA3", "WEP", "بدون رمز"], answer: 0, why: "WEP شکسته شده است." }] },

{ order: 137, slug: 'mtcwe-wireless-nstreme', title: 'MTCWE: لینک وایرلس با NV2 و Nstreme', level: 'MTCWE · بخش ۲',
  summary: 'وصل کردن دو نقطه با یک لینک وایرلس نقطه‌به‌نقطه و مقایسه‌ی پروتکل‌های اختصاصی.',
  scene: { nodes: [rt('a', 'AP (سمت الف)', 130, 150), rt('b', 'Station (سمت ب)', 430, 150), net('l1', 'LAN الف', 30, 150), net('l2', 'LAN ب', 540, 150)], links: [['l1', 'a'], ['a', 'b'], ['b', 'l2']] },
  steps: [
    { title: 'دو سر لینک', text: 'یک سر را ap-bridge و سر دیگر را station می‌گذارید. SSID و کانال/فرکانس و پروفایل امنیتی باید یکی باشد. در لینک‌های طولانی، antenna-gain و tx-power را درست تنظیم کنید تا سطح سیگنال نه زیاد و نه کم باشد.', say: 'یک سر AP، یک سر Station.', cmd: '/interface wireless set wlan1 mode=ap-bridge ssid=PTP-LINK\n# سمت مقابل: /interface wireless set wlan1 mode=station ssid=PTP-LINK', hop: ['a', 'b'] },
    { title: 'NV2 و Nstreme', text: 'NV2 پروتکل اختصاصی و پیش‌فرض جدید میکروتیک برای لینک‌های PTP/PMP است و در برابر Nstreme کارایی و تأخیر بهتری دارد. NV2 باید روی هر دو سر فعال باشد؛ اگر یکی نباشد لینک وصل نمی‌شود.', say: 'هر دو سر NV2.', cmd: '/interface wireless set wlan1 nv2-enabled=yes nv2-cell-radius=10', hop: ['a', 'b'] },
    { title: 'بررسی لینک', text: 'با /interface wireless monitor و registration-table کیفیت لینک را ببینید: ccq (میزان موفقیت ارسال) باید نزدیک ۱۰۰٪ باشد، tx/rx-rate بالا و signal قوی. اگر ccq پایین است، تداخل کانال یا سیگنال کم را بررسی کنید.', say: 'ccq نزدیک ۱۰۰٪ یعنی لینک سالم.', cmd: '/interface wireless monitor wlan1 once\n/interface wireless registration-table print', hop: ['a', 'b'] }
  ],
  quiz: [{ q: 'NV2 باید روی چند سر لینک فعال باشد؟', options: ['فقط سمت AP', 'روی هر دو سر', 'هیچ‌کدام'], answer: 1, why: 'اگر پروتکل دو سر یکی نباشد لینک برقرار نمی‌شود.' }, { q: "Nstreme برای چه نوع لینکی مناسب‌تر است؟", options: ["نقطه‌به‌نقطه‌ی بلند", "وای‌فای عمومی شلوغ", "شبکه‌ی اداری با کلاینت زیاد"], answer: 0, why: "با استاندارد 802.11 سازگار نیست." }] },

{ order: 138, slug: 'mtcwe-wireless-pmp', title: 'MTCWE: شبکه‌ی نقطه‌به‌چندنقطه و CAPsMAN', level: 'MTCWE · بخش ۳',
  summary: 'مدیریت متمرکز چند AP با CAPsMAN و توزیع SSID و پروفایل از یک نقطه.',
  scene: { nodes: [rt('cap', 'CAPsMAN', 320, 70), rt('ap1', 'AP-1', 100, 250), rt('ap2', 'AP-2', 320, 250), rt('ap3', 'AP-3', 540, 250)], links: [['cap', 'ap1'], ['cap', 'ap2'], ['cap', 'ap3']] },
  steps: [
    { title: 'چرا CAPsMAN', text: 'وقتی چند AP دارید، تنظیم دستی هر کدام دردسر است و تغییر رمز باید روی همه تکرار شود. CAPsMAN یک کنترلر مرکزی است: پروفایل‌ها را یک‌جا می‌سازید و APها با join آن را دریافت می‌کنند (کشف با mDNS یا IP دستی).', say: 'یک کنترلر، چند AP.', cmd: '/interface wireless cap set enabled=yes interfaces=wlan1 discovery=on certificate=none', hop: ['cap', 'ap1'] },
    { title: 'پروفایل مرکزی', text: 'در CAPsMAN دو نوع پروفایل دارید: configuration (SSID، امنیت، کانال) و provisioning (کدام AP با چه پروفایلی). هر دو را می‌سازید و channel را روی auto می‌گذارید تا هر AP کانال خالی را خودش پیدا کند.', say: 'پروفایل بساز، APها خودشان می‌گیرند.', cmd: '/interface wireless security-profiles add name=cap-sec authentication-types=wpa2-psk wpa2-pre-shared-key=Heslo12345\n/caps-man configuration add name=cap-cfg ssid=MikroLAN security=cap-sec channel=2412', hop: ['cap'] },
    { title: 'بررسی', text: 'با /interface wireless cap print و /caps-man registration-table ببینید کدام AP وصل شده و کدام کلاینت روی کدام AP است. با /caps-man remote-cap print می‌توانید یک AP را به کانال یا پروفایل خاصی قید کنید.', say: 'APها را در یک نگاه ببین.', cmd: '/interface wireless cap print\n/caps-man registration-table print', hop: ['cap', 'ap2', 'ap3'] }
  ],
  quiz: [{ q: 'وظیفه‌ی CAPsMAN چیست؟', options: ['مدیریت متمرکز تنظیمات چند AP', 'مسیریابی بین VLANها', 'ساخت تونل'], answer: 0, why: 'CAPsMAN تنظیمات وایرلس را از یک نقطه به APها پخش می‌کند.' }, { q: "در توپولوژی Point-to-Multipoint، AP چه نقشی دارد؟", options: ["مرکز ارتباط با چند کلاینت", "فقط یک کلاینت", "فقط مسیریاب"], answer: 0, why: "چند ایستگاه به یک AP وصل می‌شوند." }] },

// ===== MTCSE =====
{ order: 139, slug: 'mtcse-hardening', title: 'MTCSE: سخت‌سازی روتر (Hardening)', level: 'MTCSE · بخش ۱',
  summary: 'بستن سرویس‌های اضافه، محدود کردن دسترسی مدیریت و روشن کردن logging امنیتی.',
  scene: { nodes: [net('w', 'اینترنت', 80, 150), rt('r', 'روتر مرزی', 330, 150), pc('a', 'مدیر', 570, 150)], links: [['w', 'r'], ['r', 'a']] },
  steps: [
    { title: 'بستن سرویس‌های اضافه', text: 'هر سرویس باز، یک سطح حمله است. سرویس‌هایی که لازم ندارید (telnet، ftp، www، api، ssh از سمت WAN) را خاموش کنید یا با address محدود کنید. سرویس discovery را هم روی اینترفیس WAN ببندید تا کسی روتر را پیدا نکند.', say: 'هر چه بازتر، خطرناک‌تر.', cmd: '/ip service disable telnet,ftp,www,api\n/ip service set ssh address=192.168.10.0/24\n/ip neighbor discovery-settings set discover-interface-list=LAN', hop: ['r'] },
    { title: 'دسترسی مدیریت', text: 'کاربر admin پیش‌فرض را با نام غیرقابل حدس عوض کنید یا بسازید و گروه‌های دسترسی (full/read/write) را دقیق بدهید. رمز قوی و policy محدود: کاربر پشتیبان نباید حق تغییر فایروال داشته باشد.', say: 'کمترین دسترسی لازم.', cmd: '/user add name=noc group=read password=StrongPass!123\n/user disable admin', hop: ['r', 'a'] },
    { title: 'لاگ و فایروال', text: 'قانون‌های ورودی WAN را با logging=yes ببندید تا تلاش‌های ناموفق در log ثبت شوند و با /log print ببینید. قانون drop در انتهای chain=input برای ترافیک ناشناخته‌ی WAN هم لازم است.', say: 'ببین چه کسی در می‌زند.', cmd: '/ip firewall filter add chain=input in-interface=ether1 action=drop log=yes log-prefix="WAN-DROP"\n/log print', hop: ['w', 'r'] }
  ],
  quiz: [{ q: 'چرا سرویس‌های بی‌استفاده را می‌بندیم؟', options: ['برای کم کردن سطح حمله', 'برای زیاد کردن سرعت اینترنت', 'برای ساخت VLAN'], answer: 0, why: 'هر پورت باز می‌تواند هدف حمله باشد.' }, { q: "اولین قدم سخت‌سازی روتر چیست؟", options: ["تغییر کاربر admin و رمز قوی", "باز کردن همه‌ی پورت‌ها", "خاموش کردن لاگ"], answer: 0, why: "کاربر پیش‌فرض admin را عوض کنید." }] },

{ order: 140, slug: 'mtcse-layer2-attack', title: 'MTCSE: حملات لایه ۲ و دفاع در برابر آن‌ها', level: 'MTCSE · بخش ۲',
  summary: 'ARP Spoofing، MAC Flooding و DHCP Rogue؛ و راه‌های مقابله در RouterOS.',
  scene: { nodes: [pc('atk', 'مهاجم', 80, 80), pc('vic', 'قربانی', 80, 240), rt('sw', 'سوئیچ', 320, 160), rt('gw', 'Gateway', 550, 160)], links: [['atk', 'sw'], ['vic', 'sw'], ['sw', 'gw']] },
  steps: [
    { title: 'ARP Spoofing', text: 'مهاجم ARP جعلی می‌فرستد و خودش را Gateway معرفی می‌کند؛ ترافیک قربانی از او رد می‌شود. دفاع: arp=reply-only روی اینترفیس + رکوردهای ARP ایستا برای Gateway، یا استفاده از DHCP Snooping که ARP را با جدول DHCP می‌سنجد.', say: 'ARP جعلی را با جدول ثابت بگیر.', cmd: '/ip arp add address=192.168.10.1 mac-address=AA:BB:CC:DD:EE:01 interface=bridge\n/interface bridge set bridge arp=reply-only', hop: ['atk', 'sw', 'gw'] },
    { title: 'DHCP Rogue', text: 'اگر کسی سرور DHCP جعلی راه بیندازد، کلاینت‌ها آدرس اشتباه می‌گیرند. در RouterOS با /ip dhcp-server set add-arp=yes و محدود کردن پورت‌ها (bridge filter) جلوی آن را می‌گیرید؛ در سوئیچ‌های مدیریت‌پذیر DHCP Snooping و trusted port کار را انجام می‌دهد.', say: 'فقط سرور واقعی باید DHCP بدهد.', cmd: '/interface bridge filter add chain=input mac-protocol=ip ip-protocol=udp dst-port=67 action=drop\n# پورت سرور واقعی را با یک قانون allow قبل از آن مستثنی کنید', hop: ['sw'] },
    { title: 'MAC Flooding و پورت امن', text: 'اگر جدول MAC پر شود، سوئیچ مثل هاب همه‌چیز را پخش می‌کند. با محدود کردن تعداد MAC روی هر پورت (در سوئیچ‌های مدیریت‌پذیر) یا با bridge filter و rule روی mac-address جلوی آن را بگیرید.', say: 'یک پورت، یک دستگاه.', cmd: '/interface bridge filter print\n/interface bridge port print', hop: ['sw', 'vic'] }
  ],
  quiz: [{ q: 'ARP Spoofing با کدام تنظیم RouterOS محدود می‌شود؟', options: ['arp=reply-only و ARP ایستا', 'ntp client', 'queue simple'], answer: 0, why: 'با reply-only روتر فقط به ARPهای ثبت‌شده پاسخ می‌دهد.' }, { q: "ARP Spoofing چه چیزی را هدف می‌گیرد؟", options: ["جدول ARP دستگاه‌ها", "جدول مسیر BGP", "دیسک روتر"], answer: 0, why: "با ARP جعلی ترافیک را می‌رباید." }] },

// ===== MTCTCE =====
{ order: 141, slug: 'mtctce-mangle-mark', title: 'MTCTCE: علامت‌گذاری ترافیک با Mangle', level: 'MTCTCE · بخش ۱',
  summary: 'connection-mark و packet-mark: پایه‌ی QoS، PCC و policy routing.',
  scene: { nodes: [pc('u', 'کاربران', 80, 80), rt('r', 'روتر', 320, 160), net('w', 'اینترنت', 560, 160), net('vo', 'سرور VoIP', 320, 320)], links: [['u', 'r'], ['r', 'w'], ['r', 'vo']] },
  steps: [
    { title: 'چرا Mangle', text: 'mangle جایی است که ترافیک را «می‌شناسید» و علامت می‌زنید. اول connection را با connection-mark علامت می‌زنید (یک بار برای هر اتصال)، بعد packet را با packet-mark (برای هر بسته). بعداً در queue و route و firewall از همان علامت استفاده می‌کنید.', say: 'اول بشناس، بعد علامت بزن.', cmd: '/ip firewall mangle add chain=prerouting src-address=192.168.10.0/24 action=mark-connection new-connection-mark=lan-conn', hop: ['u', 'r'] },
    { title: 'علامت‌گذاری صدا', text: 'ترافیک VoIP را با پورت UDP یا آدرس سرور تشخیص دهید و با new-packet-mark=voice علامت بزنید. این علامت را بعداً در queue tree استفاده می‌کنید تا صدا اول برود.', say: 'صدا را جدا علامت بزن.', cmd: '/ip firewall mangle add chain=forward protocol=udp dst-port=5060,10000-20000 action=mark-packet new-packet-mark=voice passthrough=no', hop: ['r', 'vo'] },
    { title: 'بررسی شمارنده‌ها', text: 'با /ip firewall mangle print stats شمارنده‌ها را ببینید؛ اگر صفر است یعنی قانون مطابقت نمی‌کند (ترتیب قانون‌ها یا معیار را چک کنید). توجه کنید قانون‌ها به ترتیب اجرا می‌شوند و passthrough=no اجرای ادامه را قطع می‌کند.', say: 'شمارنده‌ی صفر یعنی قانون غلط است.', cmd: '/ip firewall mangle print stats', hop: ['r'] }
  ],
  quiz: [{ q: 'تفاوت connection-mark و packet-mark چیست؟', options: ['connection-mark برای کل اتصال و packet-mark برای هر بسته', 'هر دو یکی هستند', 'packet-mark فقط برای UDP است'], answer: 0, why: 'connection-mark یک بار به کل اتصال می‌خورد و packet-mark به تک‌تک بسته‌ها.' }, { q: "Mangle برای چه کاری استفاده می‌شود؟", options: ["برچسب‌گذاری بسته‌ها", "رمزنگاری", "ترجمه‌ی آدرس"], answer: 0, why: "mark-packet و mark-connection." }] },

{ order: 142, slug: 'mtctce-queue-tree', title: 'MTCTCE: Queue Tree و اولویت‌بندی', level: 'MTCTCE · بخش ۲',
  summary: 'ساخت درخت صف با parent، max-limit و priority برای مدیریت پهنای باند.',
  scene: { nodes: [pc('u', 'کاربران', 80, 160), rt('r', 'روتر', 320, 160), net('w', 'اینترنت 10M', 560, 160)], links: [['u', 'r'], ['r', 'w']] },
  steps: [
    { title: 'Queue Tree چیست', text: 'queue simple برای محدود کردن یک IP ساده است، ولی queue tree به شما اجازه می‌دهد صف‌ها را درختی بسازید: یک صف والد (مثلاً کل WAN) و زیرش صف‌های فرزند برای هر نوع ترافیک. هر صف با packet-mark کار می‌کند، پس اول باید mangle داشته باشید.', say: 'درخت صف، با علامت‌ها کار می‌کند.', cmd: '/queue tree add name=wan-total parent=global max-limit=10M', hop: ['r', 'w'] },
    { title: 'صف‌های فرزند', text: 'برای هر نوع ترافیک یک صف فرزند با parent=wan-total بسازید. صف صدا priority=1 (بالاترین) و limit-at تضمینی می‌گیرد؛ ترافیک معمولی priority=8. limit-at یعنی «این مقدار را همیشه داشته باش» و max-limit یعنی «بیشتر از این نرو».', say: 'صدا اول، بقیه بعد.', cmd: '/queue tree add name=voice parent=wan-total packet-mark=voice priority=1 limit-at=1M max-limit=2M\n/queue tree add name=other parent=wan-total packet-mark=other priority=8 max-limit=8M', hop: ['r', 'w'] },
    { title: 'بررسی', text: 'با /queue tree print stats و /queue tree monitor ببینید هر صف چقدر ترافیک می‌برد. اگر صفی صفر است، packet-mark آن را در mangle چک کنید. برای صف‌بندی درست، mangle باید در chain=forward و روی خروجی درست باشد.', say: 'آمار صف‌ها را ببین.', cmd: '/queue tree print stats', hop: ['r'] }
  ],
  quiz: [{ q: 'queue tree برای تطبیق ترافیک به چه چیزی نیاز دارد؟', options: ['packet-mark از mangle', 'فقط آدرس IP', 'هیچ چیزی'], answer: 0, why: 'هر صف در queue tree با packet-mark ترافیکش را می‌شناسد.' }, { q: "Queue Tree به چه چیزی نیاز دارد؟", options: ["علامت‌گذاری قبلی با mangle", "فقط یک لینک", "خاموش کردن NAT"], answer: 0, why: "بدون علامت، ترافیک را نمی‌شناسد." }] },

// ===== MTCUME =====
{ order: 143, slug: 'mtcume-user-manager', title: 'MTCUME: مدیریت کاربران با User Manager', level: 'MTCUME · بخش ۱',
  summary: 'ساخت پروفایل و کاربر، محدودیت زمانی و حجمی و گزارش مصرف.',
  scene: { nodes: [pc('u', 'کاربر مهمان', 80, 160), rt('r', 'روتر (User Manager)', 330, 160), net('i', 'اینترنت', 560, 160)], links: [['u', 'r'], ['r', 'i']] },
  steps: [
    { title: 'User Manager', text: 'User Manager یک سیستم مدیریت کاربر و صورتحساب داخلی RouterOS است: برای Hotspot، PPPoE و PPTP کاربر می‌سازید و پروفایل با محدودیت زمانی/حجمی به آن‌ها می‌دهید. در RouterOS ۷ به‌صورت بسته‌ی user-manager نصب می‌شود.', say: 'یک دفتر کاربر برای همه‌ی سرویس‌ها.', cmd: '/user-manager profile add name=10M-1h rate-limit=10M session-timeout=1h', hop: ['r'] },
    { title: 'ساخت کاربر', text: 'برای هر مشترک یک کاربر با نام و رمز بسازید و پروفایل را به او بدهید. می‌توانید تاریخ انقضا (comment یا profile validity) بگذارید و کاربر را در گروه خاصی قرار دهید.', say: 'هر مشترک، یک حساب.', cmd: '/user-manager user add name=ali password=Ali12345 profile=10M-1h\n/user-manager user print', hop: ['r', 'u'] },
    { title: 'گزارش مصرف', text: 'با /user-manager user print و /user-manager profile print مصرف و وضعیت کاربران را ببینید. برای قطع کاربر یا تغییر پروفایل، همان کاربر را edit کنید. گزارش‌ها به‌صورت دوره‌ای در دیتابیس User Manager ذخیره می‌شوند.', say: 'کی چقدر مصرف کرد؟', cmd: '/user-manager user print\n/user-manager profile print', hop: ['r', 'i'] }
  ],
  quiz: [{ q: 'User Manager در RouterOS برای چه کاری است؟', options: ['مدیریت کاربران و پروفایل‌های Hotspot/PPPoE', 'مسیریابی OSPF', 'تنظیم وایرلس'], answer: 0, why: 'User Manager سیستم حساب کاربری و محدودیت مصرف است.' }, { q: "User Manager برای چه کاری است؟", options: ["مدیریت کاربران و پروفایل‌ها", "مسیریابی", "فایروال"], answer: 0, why: "برای Hotspot، PPP و Wireless." }] },

// ===== MTCEWE =====
{ order: 144, slug: 'mtcewe-switch-chip', title: 'MTCEWE: سوئیچ‌چیپ و Bridge Hardware Offload', level: 'MTCEWE · بخش ۱',
  summary: 'تفاوت سوئیچ سخت‌افزاری و نرم‌افزاری، hw=yes و بررسی ترافیک CPU.',
  scene: { nodes: [pc('a', 'PC-A', 80, 80), pc('b', 'PC-B', 80, 240), rt('sw', 'سوئیچ میکروتیک', 330, 160), rt('r', 'روتر', 560, 160)], links: [['a', 'sw'], ['b', 'sw'], ['sw', 'r']] },
  steps: [
    { title: 'سوئیچ چیپ', text: 'در دستگاه‌های میکروتیک با سوئیچ چیپ (مثل hEX، CRS)، پورت‌ها می‌توانند در سطح سخت‌افزار سوئیچ شوند؛ یعنی بسته‌ها بدون درگیر کردن CPU رد می‌شوند. اگر bridge با hw=no ساخته شود، همه‌ی ترافیک از CPU می‌گذرد و سرعت و تأخیر بد می‌شود.', say: 'hw=yes یعنی سرعت سخت‌افزاری.', cmd: '/interface bridge add name=br-lan\n/interface bridge port add bridge=br-lan interface=ether2 hw=yes\n/interface bridge port add bridge=br-lan interface=ether3 hw=yes', hop: ['sw'] },
    { title: 'قیدهای offload', text: 'همه‌ی قابلیت‌ها با offload سازگار نیستند: VLAN filtering، DHCP Snooping، STP و bridge filter ممکن است offload را خاموش کنند. با /interface bridge port print و ستون hw می‌بینید کدام پورت واقعاً offload دارد (H یعنی سخت‌افزاری).', say: 'H یعنی سخت‌افزاری.', cmd: '/interface bridge port print', hop: ['sw'] },
    { title: 'بررسی CPU', text: 'با /system resource print و /interface ethernet monitor ببینید CPU چقدر درگیر است. اگر با ترافیک بالا CPU نزدیک ۱۰۰٪ می‌رود، احتمالاً ترافیک از سخت‌افزار رد نمی‌شود؛ قوانین offload را کم کنید یا از سوئیچ‌های مدیریت‌پذیر استفاده کنید.', say: 'CPU بالا یعنی offload کار نمی‌کند.', cmd: '/system resource print\n/interface bridge print', hop: ['sw', 'r'] }
  ],
  quiz: [{ q: 'hw=yes در bridge port چه اثری دارد؟', options: ['سوئیچینگ در سطح سخت‌افزار انجام می‌شود', 'پورت را خاموش می‌کند', 'پورت را Trunk می‌کند'], answer: 0, why: 'بدون offload، ترافیک از CPU می‌گذرد و کند می‌شود.' }, { q: "Switch Chip چه مزیتی دارد؟", options: ["سوییچینگ سخت‌افزاری با سرعت بالا", "رمزنگاری ترافیک", "مسیریابی BGP"], answer: 0, why: "ترافیک لایه ۲ را بدون CPU پردازش می‌کند." }] },

{ order: 145, slug: 'mtcewe-bridge-vlan-switch', title: 'MTCEWE: VLAN روی سوئیچ با Bridge VLAN Filtering', level: 'MTCEWE · بخش ۲',
  summary: 'ساخت VLAN، پورت access و trunk، و VLAN Filtering روی bridge.',
  scene: { nodes: [pc('a', 'VLAN 10', 80, 80), pc('b', 'VLAN 20', 80, 240), rt('sw', 'سوئیچ', 330, 160), rt('r', 'روتر', 560, 160)], links: [['a', 'sw'], ['b', 'sw'], ['sw', 'r']] },
  steps: [
    { title: 'ساخت bridge با VLAN Filtering', text: 'به‌جای ساخت bridge جداگانه برای هر VLAN، یک bridge با vlan-filtering=yes می‌سازید و پورت‌ها را با pvid به VLAN مربوطه می‌چسبانید. VLAN Filtering باعث می‌شود VLANها واقعاً از هم جدا شوند.', say: 'یک bridge، چند VLAN.', cmd: '/interface bridge add name=br-vlan vlan-filtering=yes', hop: ['sw'] },
    { title: 'پورت access و trunk', text: 'پورت کاربر pvid=10 (access) و پورت روتر با frame-types=admit-only-vlan-tagged (trunk) تنظیم می‌شود. بعد در /interface bridge vlan باید هر VLAN و پورت‌های tagged/untagged آن را صریحاً تعریف کنید.', say: 'pvid برای access، tagged برای trunk.', cmd: '/interface bridge port add bridge=br-vlan interface=ether2 pvid=10\n/interface bridge port add bridge=br-vlan interface=ether4 frame-types=admit-only-vlan-tagged\n/interface bridge vlan add bridge=br-vlan vlan-ids=10 tagged=ether4 untagged=ether2', hop: ['sw', 'a'] },
    { title: 'بررسی', text: 'با /interface bridge vlan print و /interface bridge port print جدول VLAN و وضعیت پورت‌ها را ببینید. اگر VLANی کار نمی‌کند، اول مطمئن شوید در bridge vlan تعریف شده و پورت tagged درست است.', say: 'جدول VLAN را چک کن.', cmd: '/interface bridge vlan print\n/interface bridge port print', hop: ['sw', 'b', 'r'] }
  ],
  quiz: [{ q: 'برای پورت متصل به روتر در حالت trunk چه تنظیمی لازم است؟', options: ['frame-types=admit-only-vlan-tagged', 'pvid=1', 'hw=no'], answer: 0, why: 'پورت trunk باید فقط فریم‌های برچسب‌دار را بپذیرد.' }, { q: "VLAN Filtering در Bridge چه می‌کند؟", options: ["جداسازی VLANها روی همان Bridge", "رمزنگاری", "افزایش سرعت"], answer: 0, why: "به‌جای ساخت Bridge جداگانه." }] },

// ===== افزوده‌های تکمیلی MTCWE / MTCSE / MTCTCE / MTCUME =====
{ order: 146, slug: 'mtcwe-wireless-roam', title: 'MTCWE: رومینگ و کیفیت سیگنال در چند AP', level: 'MTCWE · بخش ۴',
  summary: 'چیدمان کانال، توان ارسال و شرایط رومینگ بین APها برای اتصال بدون قطعی.',
  scene: { nodes: [pc('c', 'لپ‌تاپ', 70, 150), rt('ap1', 'AP-1 (کانال 1)', 250, 70), rt('ap2', 'AP-2 (کانال 6)', 250, 240), net('i', 'شبکه‌ی داخلی', 540, 150)], links: [['c', 'ap1'], ['c', 'ap2'], ['ap1', 'i'], ['ap2', 'i']] },
  steps: [
    { title: 'چیدمان کانال', text: 'در باند 2.4GHz فقط کانال‌های 1 و 6 و 11 بدون هم‌پوشانی‌اند. APهای مجاور را روی کانال‌های متفاوت بگذارید تا هم‌کانال نشوند؛ در 5GHz کانال‌ها بیشتر و هم‌پوشانی کمتر است و لینک‌های پرترافیک را بهتر است به 5GHz برد.', say: '1 و 6 و 11، بدون هم‌پوشانی.', cmd: '/interface wireless set wlan1 channel-width=20mhz frequency=2412\n/interface wireless monitor wlan1 once', hop: ['ap1', 'ap2'] },
    { title: 'توان و نرخ', text: 'tx-power خیلی زیاد همیشه بهتر نیست: کلاینت با سیگنال قوی از AP دور می‌چسبد و رومینگ دیر می‌افتد. با wireless tx-power-mode و antenna-gain توان را متعادل کنید تا محدوده‌ی هر AP طبیعی باشد. نرخ‌های پایه (basic-rates) باید در همه‌ی APها یکسان باشد وگرنه کلاینت به بعضی APها وصل نمی‌شود.', say: 'توان متوسط، رومینگ روان‌تر.', cmd: '/interface wireless set wlan1 tx-power=17 antenna-gain=3', hop: ['ap1'] },
    { title: 'بررسی اتصال', text: 'با registration-table وضعیت هر کلاینت و سیگنال آن را ببینید. سیگنال قوی‌تر از -70dBm و ccq بالا یعنی اتصال سالم. برای رومینگ سریع‌تر در کلاینت‌های حرفه‌ای از 802.11r/k/v استفاده می‌شود که در نسخه‌های تازه‌ی RouterOS هم پشتیبانی می‌شود.', say: 'سیگنال را نگاه کن، نه عدد توان.', cmd: '/interface wireless registration-table print', hop: ['c', 'ap1', 'ap2'] }
  ],
  quiz: [{ q: 'کدام کانال‌های 2.4GHz هم‌پوشانی ندارند؟', options: ['1، 6 و 11', '1، 2 و 3', '2، 7 و 12'], answer: 0, why: 'هر کانال 20MHz پهنا دارد و فاصله‌ی کانال‌ها 5MHz است.' }, { q: "برای رومینگ روان بین APها کدام مورد لازم است؟", options: ["SSID و رمز یکسان", "کانال‌های متفاوت و SSID متفاوت", "خاموش کردن WPA"], answer: 0, why: "کلاینت باید بدون تغییر تنظیمات جابه‌جا شود." }] },

{ order: 147, slug: 'mtcwe-wireless-bridge-client', title: 'MTCWE: کلاینت وایرلس و Bridge بین لینک و LAN', level: 'MTCWE · بخش ۵',
  summary: 'یک رادیو به‌عنوان station وصل می‌شود و با bridge به LAN محلی پل می‌زند.',
  scene: { nodes: [rt('ap', 'AP مرکزی', 90, 150), rt('st', 'Station (شعبه)', 340, 150), pc('lan', 'LAN شعبه', 560, 150)], links: [['ap', 'st'], ['st', 'lan']] },
  steps: [
    { title: 'Station', text: 'رادیوی شعبه را mode=station می‌گذارید و SSID و پروفایل امنیتی همان AP مرکزی را می‌دهد. با wireless registration-table می‌بینید که به AP وصل شده است. اگر SSID پنهان است، connect-list را با ssid و security-profile تعریف کنید.', say: 'station یعنی کلاینت.', cmd: '/interface wireless set wlan1 mode=station ssid=MikroLAN security-profile=lan-sec\n/interface wireless registration-table print', hop: ['ap', 'st'] },
    { title: 'پل زدن با Bridge', text: 'برای اینکه دستگاه‌های LAN شعبه از لینک وایرلس استفاده کنند، wlan1 و ether2 را در یک bridge می‌گذارید. توجه کنید که در این حالت آدرس IP به bridge می‌دهید نه به wlan1، وگرنه پل درست کار نمی‌کند.', say: 'IP روی bridge، نه روی wlan1.', cmd: '/interface bridge add name=br-wifi\n/interface bridge port add bridge=br-wifi interface=wlan1\n/interface bridge port add bridge=br-wifi interface=ether2\n/ip address add address=192.168.20.2/24 interface=br-wifi', hop: ['st', 'lan'] },
    { title: 'بررسی', text: 'با /interface bridge host print جدول MAC و با /ping آدرس AP مرکزی، اتصال لایه ۲ و ۳ را بررسی کنید. اگر پینگ نمی‌آید، اول مطمئن شوید IP را از wlan1 برداشته‌اید و روی bridge گذاشته‌اید.', say: 'لایه ۲ سالم است؟', cmd: '/interface bridge host print\n/ping 192.168.20.1 count=3', hop: ['st', 'ap'] }
  ],
  quiz: [{ q: 'در پیکربندی bridge با وایرلس، آدرس IP را کجا می‌گذاریم؟', options: ['روی wlan1', 'روی bridge', 'روی ether2'], answer: 1, why: 'با IP روی bridge، هر دو اینترفیس عضو آن یک سگمنت می‌شوند.' }, { q: "Station Bridge چه کاری می‌کند؟", options: ["وصل شدن به AP و پل کردن ترافیک سیمی", "ساخت AP جدید", "مدیریت کاربران"], answer: 0, why: "برای اتصال یک سگمنت سیمی به وای‌فای." }] },

{ order: 148, slug: 'mtcse-firewall-hardening', title: 'MTCSE: سخت‌سازی فایروال با Address List و Connection State', level: 'MTCSE · بخش ۳',
  summary: 'ترتیب قانون‌ها، stateful filtering و لیست‌های آدرس برای کنترل دقیق ورودی.',
  scene: { nodes: [net('w', 'اینترنت', 80, 150), rt('r', 'روتر مرزی', 330, 150), pc('m', 'مدیر', 560, 150)], links: [['w', 'r'], ['r', 'm']] },
  steps: [
    { title: 'ترتیب قانون‌ها', text: 'فایروال RouterOS قانون‌ها را از بالا به پایین می‌سنجد و اولین تطابق برنده است؛ پس قانون‌های اجازه باید قبل از drop بیایند. ساختار رایج chain=input: اجازه‌ی established/related، اجازه‌ی ICMP، اجازه‌ی مدیریت از LAN، و در آخر drop از WAN.', say: 'بالا allow، پایین drop.', cmd: '/ip firewall filter add chain=input connection-state=established,related action=accept\n/ip firewall filter add chain=input connection-state=invalid action=drop\n/ip firewall filter add chain=input protocol=icmp action=accept comment="ICMP"\n/ip firewall filter add chain=input in-interface=ether1 action=drop comment="WAN-DROP"', hop: ['w', 'r'] },
    { title: 'لیست آدرس مدیریت', text: 'به‌جای نوشتن آدرس در چند قانون، یک address-list بسازید (مثلاً mgmt) و در قانون از src-address-list استفاده کنید. اضافه کردن IP جدید بعداً فقط یک خط به لیست است. برای بستن مهاجم هم می‌توان از add-src-to-address-list استفاده کرد.', say: 'یک لیست، چند قانون.', cmd: '/ip firewall address-list add list=mgmt address=192.168.10.0/24\n/ip firewall filter add chain=input src-address-list=mgmt action=accept comment="MGMT"', hop: ['r', 'm'] },
    { title: 'بررسی', text: 'با /ip firewall filter print stats شمارنده‌ها را ببینید: اگر قانون WAN-DROP شمارنده‌ی صفر دارد یعنی ترافیک از آن رد نمی‌شود. با /ip firewall connection print اتصال‌های فعال و با /log print تلاش‌های بسته‌شده را بررسی کنید.', say: 'شمارنده‌ها را نگاه کن.', cmd: '/ip firewall filter print stats\n/ip firewall connection print', hop: ['r', 'w'] }
  ],
  quiz: [{ q: 'ترتیب قانون‌ها در فایروال RouterOS چطور اعمال می‌شود؟', options: ['اولین تطابق برنده است، از بالا به پایین', 'قانون‌ها هم‌زمان اجرا می‌شوند', 'آخرین تطابق برنده است'], answer: 0, why: 'به همین دلیل قانون‌های allow باید قبل از drop بیایند.' }, { q: "در انتهای chain=input چه قانونی می‌گذاریم؟", options: ["action=drop", "action=accept", "action=log"], answer: 0, why: "هر چیز غیرمجاز باید رد شود." }] },

{ order: 149, slug: 'mtcse-vpn-security', title: 'MTCSE: امن‌سازی VPN و مدیریت کلیدها', level: 'MTCSE · بخش ۴',
  summary: 'WireGuard در برابر L2TP/IPsec، مدیریت کلیدها و محدود کردن دسترسی تونل.',
  scene: { nodes: [pc('c', 'کاربر دورکار', 80, 150), net('w', 'اینترنت', 300, 150), rt('r', 'روتر شرکت', 540, 150)], links: [['c', 'w'], ['w', 'r']] },
  steps: [
    { title: 'انتخاب پروتکل', text: 'WireGuard سریع‌تر، ساده‌تر و کم‌مصرف‌تر از L2TP/IPsec است و کلیدهایش با Curve25519 ساخته می‌شود؛ برای وصل کردن شعبه‌ها و کاربران دورکار انتخاب اول است. L2TP/IPsec برای سازگاری با ویندوزهای قدیمی یا کلاینت‌های دیگر کاربرد دارد.', say: 'WireGuard اول، L2TP برای سازگاری.', cmd: '/interface wireguard add name=wg0 listen-port=13231 private-key="<کلید-خصوصی-روتر>"', hop: ['r', 'w'] },
    { title: 'کلیدها و peer', text: 'هر طرف یک جفت کلید دارد. کلید خصوصی را هیچ‌وقت به کسی ندهید و فقط کلید عمومی peer را در تنظیمات وارد کنید. با allowed-address محدوده‌ی دقیق شبکه‌ی آن peer را تعیین کنید تا نتواند به بقیه‌ی شبکه برسد.', say: 'فقط کلید عمومی را می‌دهیم.', cmd: '/interface wireguard peers add interface=wg0 public-key="<کلید-عمومی-کاربر>" allowed-address=10.10.10.2/32', hop: ['r'] },
    { title: 'محدود کردن دسترسی تونل', text: 'بعد از وصل شدن تونل، دسترسی peer را در فایروال محدود کنید: به‌جای اجازه‌ی کامل، فقط به سرویس مورد نیاز (مثلاً یک سرور داخلی) اجازه بدهید و بقیه را drop کنید. آدرس تونل را در یک address-list بگذارید تا قوانین خوانا باشند.', say: 'تونل وصل شد، ولی همه‌جا نه.', cmd: '/ip firewall address-list add list=vpn-clients address=10.10.10.0/24\n/ip firewall filter add chain=forward src-address-list=vpn-clients dst-address=192.168.10.20 action=accept\n/ip firewall filter add chain=forward src-address-list=vpn-clients action=drop', hop: ['r', 'c'] }
  ],
  quiz: [{ q: 'کدام کلید را برای peer دیگر ارسال می‌کنیم؟', options: ['کلید خصوصی', 'کلید عمومی', 'هر دو'], answer: 1, why: 'کلید خصوصی هرگز نباید از دستگاه بیرون برود.' }, { q: "کدام گزینه درباره‌ی امنیت VPN درست است؟", options: ["استفاده از رمزنگاری قوی و به‌روزرسانی RouterOS", "PPTP امن‌ترین است", "رمز ساده کافی است"], answer: 0, why: "PPTP شکسته شده است." }] },

{ order: 150, slug: 'mtctce-pcc-load-balance', title: 'MTCTCE: توزیع بار با PCC روی دو ISP', level: 'MTCTCE · بخش ۳',
  summary: 'connection-mark با PCC و route-mark برای پخش ترافیک بین دو لینک.',
  scene: { nodes: [pc('u', 'کاربران', 80, 160), rt('r', 'روتر', 330, 160), net('isp1', 'ISP-1', 560, 80), net('isp2', 'ISP-2', 560, 240)], links: [['u', 'r'], ['r', 'isp1'], ['r', 'isp2']] },
  steps: [
    { title: 'PCC چیست', text: 'PCC (Per Connection Classifier) هر اتصال جدید را بر اساس ترکیبی از آدرس و پورت (مثلاً src-address و dst-address) هش می‌کند و به یکی از لینک‌ها می‌فرستد. نکته‌ی مهم: PCC باید روی هر دو جهت (prerouting و output) و با همان پارامترها باشد وگرنه اتصال برمی‌گردد و قطع می‌شود.', say: 'یک اتصال، یک لینک.', cmd: '/ip firewall mangle add chain=prerouting in-interface=bridge dst-address-type=!local per-connection-classifier=both-addresses:2/0 action=mark-connection new-connection-mark=isp1-conn\n/ip firewall mangle add chain=prerouting in-interface=bridge dst-address-type=!local per-connection-classifier=both-addresses:2/1 action=mark-connection new-connection-mark=isp2-conn', hop: ['r', 'u'] },
    { title: 'route-mark و مسیرها', text: 'برای هر connection-mark یک packet-mark بسازید و در جدول مسیر، دو مسیر پیش‌فرض با routing-mark و gateway جداگانه بسازید. بدون route-mark، روتر همه را از مسیر پیش‌فرض اصلی می‌فرستد.', say: 'علامت اتصال → مسیر.', cmd: '/ip firewall mangle add chain=prerouting connection-mark=isp1-conn action=mark-routing new-routing-mark=to-isp1\n/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 routing-mark=to-isp1', hop: ['r', 'isp1'] },
    { title: 'بررسی و NAT', text: 'باید برای هر دو لینک masquerade جدا داشته باشید وگرنه NAT با آدرس اشتباه انجام می‌شود. با /ip firewall connection print و /ip route print ببینید اتصال‌ها روی کدام لینک هستند. اگر یک لینک قطع شد، PCC به‌تنهایی failover نمی‌دهد و باید با netwatch یا routing rule مسیر جایگزین تعریف کنید.', say: 'دو لینک، دو NAT.', cmd: '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade\n/ip firewall nat add chain=srcnat out-interface=ether2 action=masquerade\n/ip firewall connection print', hop: ['isp2', 'r'] }
  ],
  quiz: [{ q: 'اگر PCC فقط در یک جهت از دو جهت ترافیک اعمال شود چه می‌شود؟', options: ['اتصال‌ها برمی‌گردند و قطع می‌شوند', 'هیچ مشکلی پیش نمی‌آید', 'فقط سرعت کم می‌شود'], answer: 0, why: 'بسته‌های برگشتی باید از همان مسیری برگردند که رفتند.' }, { q: "PCC چه کاری انجام می‌دهد؟", options: ["تقسیم بار بین چند لینک", "رمزنگاری", "مسیریابی استاتیک"], answer: 0, why: "Per Connection Classifier." }] },

{ order: 151, slug: 'mtctce-queue-simple-limit', title: 'MTCTCE: محدود کردن کاربران با Queue Simple', level: 'MTCTCE · بخش ۴',
  summary: 'ساخت صف ساده با target، max-limit و time محدودیت ساعتی.',
  scene: { nodes: [pc('u', 'کاربران', 80, 80), pc('v', 'کاربر VIP', 80, 240), rt('r', 'روتر', 330, 160), net('w', 'اینترنت', 560, 160)], links: [['u', 'r'], ['v', 'r'], ['r', 'w']] },
  steps: [
    { title: 'Queue Simple', text: 'queue simple ساده‌ترین راه محدود کردن یک یا چند آدرس است: target آدرس‌های مورد نظر و max-limit سقف سرعت (download/upload). برای یک کاربر واحد کافی است و اول از این استفاده کنید، نه queue tree.', say: 'ساده‌ترین راه برای محدود کردن یک کاربر.', cmd: '/queue simple add name=limit-192.168.10.50 target=192.168.10.50/32 max-limit=2M/2M', hop: ['r', 'u'] },
    { title: 'محدودیت زمانی', text: 'با پارامتر time می‌توانید صف را فقط در ساعات مشخص فعال کنید (مثلاً ساعات کاری) و با limit-at حداقل سرعت تضمین‌شده بدهید. صف‌های simple به ترتیب اولویت (و سپس ترتیب) اعمال می‌شوند.', say: 'صف فقط در ساعات مشخص.', cmd: '/queue simple add name=work-hours target=192.168.10.0/24 max-limit=4M/1M time=8h-18h,mon,tue,wed,thu,fri', hop: ['r'] },
    { title: 'بررسی', text: 'با /queue simple print stats و /queue simple monitor ببینید هر صف چقدر ترافیک می‌برد. اگر صفی صفر است، آدرس target یا اینترفیس درست نیست؛ در RouterOS ۷ صف‌ها روی bridge و VLAN هم کار می‌کنند اما نیاز به تنظیم درست اینترفیس دارند.', say: 'آمار صف را نگاه کن.', cmd: '/queue simple print stats', hop: ['r', 'w'] }
  ],
  quiz: [{ q: 'max-limit=2M/2M در queue simple چه معنایی دارد؟', options: ['حداکثر ۲ مگابیت برای دانلود و ۲ مگابیت برای آپلود', '۲ مگابایت در ثانیه برای هر کاربر', '۲ اتصال هم‌زمان'], answer: 0, why: 'ترتیب مقدارها download/upload است.' }, { q: "Simple Queue برای چه کاری مناسب است؟", options: ["محدود کردن سرعت یک کاربر یا شبکه", "رمزنگاری ترافیک", "فیلتر کردن وب"], answer: 0, why: "ساده‌ترین راه کنترل پهنای باند." }] },

{ order: 152, slug: 'mtcume-hotspot-profiles', title: 'MTCUME: پروفایل‌های Hotspot و محدودیت مصرف', level: 'MTCUME · بخش ۲',
  summary: 'ساخت پروفایل Hotspot با نرخ، مدت و حجم، و اتصال آن به کاربران.',
  scene: { nodes: [pc('g', 'مهمان', 80, 150), rt('r', 'روتر (Hotspot)', 330, 150), net('i', 'اینترنت', 560, 150)], links: [['g', 'r'], ['r', 'i']] },
  steps: [
    { title: 'پروفایل Hotspot', text: 'پروفایل Hotspot تعیین می‌کند کاربر چه محدودیتی داشته باشد: rate-limit سرعت، session-timeout مدت هر نشست، shared-users تعداد دستگاه هم‌زمان و on-login اسکریپت اجرا در زمان ورود. پروفایل پیش‌فرض برای همه‌ی کاربران بدون پروفایل است.', say: 'پروفایل، قوانین مهمان است.', cmd: '/ip hotspot profile add name=guest-1h rate-limit=2M/2M session-timeout=1h shared-users=1', hop: ['r'] },
    { title: 'کاربر با پروفایل', text: 'کاربر را با پروفایل بسازید و برای حساب‌های موقت از /ip hotspot user add استفاده کنید. اگر سیستم User Manager فعال باشد، کاربران از آنجا می‌آیند؛ در غیر این صورت همین کاربران محلی کافی‌اند.', say: 'کاربر + پروفایل.', cmd: '/ip hotspot user add name=guest1 password=Guest1234 profile=guest-1h\n/ip hotspot user print', hop: ['r', 'g'] },
    { title: 'بررسی نشست‌ها', text: 'با /ip hotspot active print ببینید چه کسی وصل است و چقدر مصرف کرده؛ با /ip hotspot host print دستگاه‌های شناسایی‌شده را ببینید. برای قطع کاربر از /ip hotspot active remove شماره‌ی نشست استفاده کنید.', say: 'کی وصل است و چقدر مصرف کرد؟', cmd: '/ip hotspot active print\n/ip hotspot host print', hop: ['r', 'i'] }
  ],
  quiz: [{ q: 'session-timeout در پروفایل Hotspot چه می‌کند؟', options: ['مدت هر نشست کاربر را محدود می‌کند', 'سرعت را محدود می‌کند', 'تعداد کاربران را محدود می‌کند'], answer: 0, why: 'shared-users تعداد دستگاه هم‌زمان را کنترل می‌کند.' }, { q: "پروفایل Hotspot چه چیزی را تعیین می‌کند؟", options: ["محدودیت سرعت و زمان کاربر", "آدرس IP روتر", "نوع کابل"], answer: 0, why: "rate-limit و session-timeout." }] }
];