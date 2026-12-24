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
  quiz: [{ q: 'برای سرویس‌دهی به کلاینت‌ها کدام mode مناسب است؟', options: ['station', 'ap-bridge', 'monitor'], answer: 1, why: 'station کلاینت است و monitor فقط شنود می‌کند.' }] },

{ order: 137, slug: 'mtcwe-wireless-nstreme', title: 'MTCWE: لینک وایرلس با NV2 و Nstreme', level: 'MTCWE · بخش ۲',
  summary: 'وصل کردن دو نقطه با یک لینک وایرلس نقطه‌به‌نقطه و مقایسه‌ی پروتکل‌های اختصاصی.',
  scene: { nodes: [rt('a', 'AP (سمت الف)', 130, 150), rt('b', 'Station (سمت ب)', 430, 150), net('l1', 'LAN الف', 30, 150), net('l2', 'LAN ب', 540, 150)], links: [['l1', 'a'], ['a', 'b'], ['b', 'l2']] },
  steps: [
    { title: 'دو سر لینک', text: 'یک سر را ap-bridge و سر دیگر را station می‌گذارید. SSID و کانال/فرکانس و پروفایل امنیتی باید یکی باشد. در لینک‌های طولانی، antenna-gain و tx-power را درست تنظیم کنید تا سطح سیگنال نه زیاد و نه کم باشد.', say: 'یک سر AP، یک سر Station.', cmd: '/interface wireless set wlan1 mode=ap-bridge ssid=PTP-LINK\n# سمت مقابل: /interface wireless set wlan1 mode=station ssid=PTP-LINK', hop: ['a', 'b'] },
    { title: 'NV2 و Nstreme', text: 'NV2 پروتکل اختصاصی و پیش‌فرض جدید میکروتیک برای لینک‌های PTP/PMP است و در برابر Nstreme کارایی و تأخیر بهتری دارد. NV2 باید روی هر دو سر فعال باشد؛ اگر یکی نباشد لینک وصل نمی‌شود.', say: 'هر دو سر NV2.', cmd: '/interface wireless set wlan1 nv2-enabled=yes nv2-cell-radius=10', hop: ['a', 'b'] },
    { title: 'بررسی لینک', text: 'با /interface wireless monitor و registration-table کیفیت لینک را ببینید: ccq (میزان موفقیت ارسال) باید نزدیک ۱۰۰٪ باشد، tx/rx-rate بالا و signal قوی. اگر ccq پایین است، تداخل کانال یا سیگنال کم را بررسی کنید.', say: 'ccq نزدیک ۱۰۰٪ یعنی لینک سالم.', cmd: '/interface wireless monitor wlan1 once\n/interface wireless registration-table print', hop: ['a', 'b'] }
  ],
  quiz: [{ q: 'NV2 باید روی چند سر لینک فعال باشد؟', options: ['فقط سمت AP', 'روی هر دو سر', 'هیچ‌کدام'], answer: 1, why: 'اگر پروتکل دو سر یکی نباشد لینک برقرار نمی‌شود.' }] },

{ order: 138, slug: 'mtcwe-wireless-pmp', title: 'MTCWE: شبکه‌ی نقطه‌به‌چندنقطه و CAPsMAN', level: 'MTCWE · بخش ۳',
  summary: 'مدیریت متمرکز چند AP با CAPsMAN و توزیع SSID و پروفایل از یک نقطه.',
  scene: { nodes: [rt('cap', 'CAPsMAN', 320, 70), rt('ap1', 'AP-1', 100, 250), rt('ap2', 'AP-2', 320, 250), rt('ap3', 'AP-3', 540, 250)], links: [['cap', 'ap1'], ['cap', 'ap2'], ['cap', 'ap3']] },
  steps: [
    { title: 'چرا CAPsMAN', text: 'وقتی چند AP دارید، تنظیم دستی هر کدام دردسر است و تغییر رمز باید روی همه تکرار شود. CAPsMAN یک کنترلر مرکزی است: پروفایل‌ها را یک‌جا می‌سازید و APها با join آن را دریافت می‌کنند (کشف با mDNS یا IP دستی).', say: 'یک کنترلر، چند AP.', cmd: '/interface wireless cap set enabled=yes interfaces=wlan1 discovery=on certificate=none', hop: ['cap', 'ap1'] },
    { title: 'پروفایل مرکزی', text: 'در CAPsMAN دو نوع پروفایل دارید: configuration (SSID، امنیت، کانال) و provisioning (کدام AP با چه پروفایلی). هر دو را می‌سازید و channel را روی auto می‌گذارید تا هر AP کانال خالی را خودش پیدا کند.', say: 'پروفایل بساز، APها خودشان می‌گیرند.', cmd: '/interface wireless security-profiles add name=cap-sec authentication-types=wpa2-psk wpa2-pre-shared-key=Heslo12345\n/caps-man configuration add name=cap-cfg ssid=MikroLAN security=cap-sec channel=2412', hop: ['cap'] },
    { title: 'بررسی', text: 'با /interface wireless cap print و /caps-man registration-table ببینید کدام AP وصل شده و کدام کلاینت روی کدام AP است. با /caps-man remote-cap print می‌توانید یک AP را به کانال یا پروفایل خاصی قید کنید.', say: 'APها را در یک نگاه ببین.', cmd: '/interface wireless cap print\n/caps-man registration-table print', hop: ['cap', 'ap2', 'ap3'] }
  ],
  quiz: [{ q: 'وظیفه‌ی CAPsMAN چیست؟', options: ['مدیریت متمرکز تنظیمات چند AP', 'مسیریابی بین VLANها', 'ساخت تونل'], answer: 0, why: 'CAPsMAN تنظیمات وایرلس را از یک نقطه به APها پخش می‌کند.' }] },

// ===== MTCSE =====
{ order: 139, slug: 'mtcse-hardening', title: 'MTCSE: سخت‌سازی روتر (Hardening)', level: 'MTCSE · بخش ۱',
  summary: 'بستن سرویس‌های اضافه، محدود کردن دسترسی مدیریت و روشن کردن logging امنیتی.',
  scene: { nodes: [net('w', 'اینترنت', 80, 150), rt('r', 'روتر مرزی', 330, 150), pc('a', 'مدیر', 570, 150)], links: [['w', 'r'], ['r', 'a']] },
  steps: [
    { title: 'بستن سرویس‌های اضافه', text: 'هر سرویس باز، یک سطح حمله است. سرویس‌هایی که لازم ندارید (telnet، ftp، www، api، ssh از سمت WAN) را خاموش کنید یا با address محدود کنید. سرویس discovery را هم روی اینترفیس WAN ببندید تا کسی روتر را پیدا نکند.', say: 'هر چه بازتر، خطرناک‌تر.', cmd: '/ip service disable telnet,ftp,www,api\n/ip service set ssh address=192.168.10.0/24\n/ip neighbor discovery-settings set discover-interface-list=LAN', hop: ['r'] },
    { title: 'دسترسی مدیریت', text: 'کاربر admin پیش‌فرض را با نام غیرقابل حدس عوض کنید یا بسازید و گروه‌های دسترسی (full/read/write) را دقیق بدهید. رمز قوی و policy محدود: کاربر پشتیبان نباید حق تغییر فایروال داشته باشد.', say: 'کمترین دسترسی لازم.', cmd: '/user add name=noc group=read password=StrongPass!123\n/user disable admin', hop: ['r', 'a'] },
    { title: 'لاگ و فایروال', text: 'قانون‌های ورودی WAN را با logging=yes ببندید تا تلاش‌های ناموفق در log ثبت شوند و با /log print ببینید. قانون drop در انتهای chain=input برای ترافیک ناشناخته‌ی WAN هم لازم است.', say: 'ببین چه کسی در می‌زند.', cmd: '/ip firewall filter add chain=input in-interface=ether1 action=drop log=yes log-prefix="WAN-DROP"\n/log print', hop: ['w', 'r'] }
  ],
  quiz: [{ q: 'چرا سرویس‌های بی‌استفاده را می‌بندیم؟', options: ['برای کم کردن سطح حمله', 'برای زیاد کردن سرعت اینترنت', 'برای ساخت VLAN'], answer: 0, why: 'هر پورت باز می‌تواند هدف حمله باشد.' }] },

{ order: 140, slug: 'mtcse-layer2-attack', title: 'MTCSE: حملات لایه ۲ و دفاع در برابر آن‌ها', level: 'MTCSE · بخش ۲',
  summary: 'ARP Spoofing، MAC Flooding و DHCP Rogue؛ و راه‌های مقابله در RouterOS.',
  scene: { nodes: [pc('atk', 'مهاجم', 80, 80), pc('vic', 'قربانی', 80, 240), rt('sw', 'سوئیچ', 320, 160), rt('gw', 'Gateway', 550, 160)], links: [['atk', 'sw'], ['vic', 'sw'], ['sw', 'gw']] },
  steps: [
    { title: 'ARP Spoofing', text: 'مهاجم ARP جعلی می‌فرستد و خودش را Gateway معرفی می‌کند؛ ترافیک قربانی از او رد می‌شود. دفاع: arp=reply-only روی اینترفیس + رکوردهای ARP ایستا برای Gateway، یا استفاده از DHCP Snooping که ARP را با جدول DHCP می‌سنجد.', say: 'ARP جعلی را با جدول ثابت بگیر.', cmd: '/ip arp add address=192.168.10.1 mac-address=AA:BB:CC:DD:EE:01 interface=bridge\n/interface bridge set bridge arp=reply-only', hop: ['atk', 'sw', 'gw'] },
    { title: 'DHCP Rogue', text: 'اگر کسی سرور DHCP جعلی راه بیندازد، کلاینت‌ها آدرس اشتباه می‌گیرند. در RouterOS با /ip dhcp-server set add-arp=yes و محدود کردن پورت‌ها (bridge filter) جلوی آن را می‌گیرید؛ در سوئیچ‌های مدیریت‌پذیر DHCP Snooping و trusted port کار را انجام می‌دهد.', say: 'فقط سرور واقعی باید DHCP بدهد.', cmd: '/interface bridge filter add chain=input mac-protocol=ip ip-protocol=udp dst-port=67 action=drop\n# پورت سرور واقعی را با یک قانون allow قبل از آن مستثنی کنید', hop: ['sw'] },
    { title: 'MAC Flooding و پورت امن', text: 'اگر جدول MAC پر شود، سوئیچ مثل هاب همه‌چیز را پخش می‌کند. با محدود کردن تعداد MAC روی هر پورت (در سوئیچ‌های مدیریت‌پذیر) یا با bridge filter و rule روی mac-address جلوی آن را بگیرید.', say: 'یک پورت، یک دستگاه.', cmd: '/interface bridge filter print\n/interface bridge port print', hop: ['sw', 'vic'] }
  ],
  quiz: [{ q: 'ARP Spoofing با کدام تنظیم RouterOS محدود می‌شود؟', options: ['arp=reply-only و ARP ایستا', 'ntp client', 'queue simple'], answer: 0, why: 'با reply-only روتر فقط به ARPهای ثبت‌شده پاسخ می‌دهد.' }] },

// ===== MTCTCE =====
{ order: 141, slug: 'mtctce-mangle-mark', title: 'MTCTCE: علامت‌گذاری ترافیک با Mangle', level: 'MTCTCE · بخش ۱',
  summary: 'connection-mark و packet-mark: پایه‌ی QoS، PCC و policy routing.',
  scene: { nodes: [pc('u', 'کاربران', 80, 80), rt('r', 'روتر', 320, 160), net('w', 'اینترنت', 560, 160), net('vo', 'سرور VoIP', 320, 320)], links: [['u', 'r'], ['r', 'w'], ['r', 'vo']] },
  steps: [
    { title: 'چرا Mangle', text: 'mangle جایی است که ترافیک را «می‌شناسید» و علامت می‌زنید. اول connection را با connection-mark علامت می‌زنید (یک بار برای هر اتصال)، بعد packet را با packet-mark (برای هر بسته). بعداً در queue و route و firewall از همان علامت استفاده می‌کنید.', say: 'اول بشناس، بعد علامت بزن.', cmd: '/ip firewall mangle add chain=prerouting src-address=192.168.10.0/24 action=mark-connection new-connection-mark=lan-conn', hop: ['u', 'r'] },
    { title: 'علامت‌گذاری صدا', text: 'ترافیک VoIP را با پورت UDP یا آدرس سرور تشخیص دهید و با new-packet-mark=voice علامت بزنید. این علامت را بعداً در queue tree استفاده می‌کنید تا صدا اول برود.', say: 'صدا را جدا علامت بزن.', cmd: '/ip firewall mangle add chain=forward protocol=udp dst-port=5060,10000-20000 action=mark-packet new-packet-mark=voice passthrough=no', hop: ['r', 'vo'] },
    { title: 'بررسی شمارنده‌ها', text: 'با /ip firewall mangle print stats شمارنده‌ها را ببینید؛ اگر صفر است یعنی قانون مطابقت نمی‌کند (ترتیب قانون‌ها یا معیار را چک کنید). توجه کنید قانون‌ها به ترتیب اجرا می‌شوند و passthrough=no اجرای ادامه را قطع می‌کند.', say: 'شمارنده‌ی صفر یعنی قانون غلط است.', cmd: '/ip firewall mangle print stats', hop: ['r'] }
  ],
  quiz: [{ q: 'تفاوت connection-mark و packet-mark چیست؟', options: ['connection-mark برای کل اتصال و packet-mark برای هر بسته', 'هر دو یکی هستند', 'packet-mark فقط برای UDP است'], answer: 0, why: 'connection-mark یک بار به کل اتصال می‌خورد و packet-mark به تک‌تک بسته‌ها.' }] },

{ order: 142, slug: 'mtctce-queue-tree', title: 'MTCTCE: Queue Tree و اولویت‌بندی', level: 'MTCTCE · بخش ۲',
  summary: 'ساخت درخت صف با parent، max-limit و priority برای مدیریت پهنای باند.',
  scene: { nodes: [pc('u', 'کاربران', 80, 160), rt('r', 'روتر', 320, 160), net('w', 'اینترنت 10M', 560, 160)], links: [['u', 'r'], ['r', 'w']] },
  steps: [
    { title: 'Queue Tree چیست', text: 'queue simple برای محدود کردن یک IP ساده است، ولی queue tree به شما اجازه می‌دهد صف‌ها را درختی بسازید: یک صف والد (مثلاً کل WAN) و زیرش صف‌های فرزند برای هر نوع ترافیک. هر صف با packet-mark کار می‌کند، پس اول باید mangle داشته باشید.', say: 'درخت صف، با علامت‌ها کار می‌کند.', cmd: '/queue tree add name=wan-total parent=global max-limit=10M', hop: ['r', 'w'] },
    { title: 'صف‌های فرزند', text: 'برای هر نوع ترافیک یک صف فرزند با parent=wan-total بسازید. صف صدا priority=1 (بالاترین) و limit-at تضمینی می‌گیرد؛ ترافیک معمولی priority=8. limit-at یعنی «این مقدار را همیشه داشته باش» و max-limit یعنی «بیشتر از این نرو».', say: 'صدا اول، بقیه بعد.', cmd: '/queue tree add name=voice parent=wan-total packet-mark=voice priority=1 limit-at=1M max-limit=2M\n/queue tree add name=other parent=wan-total packet-mark=other priority=8 max-limit=8M', hop: ['r', 'w'] },
    { title: 'بررسی', text: 'با /queue tree print stats و /queue tree monitor ببینید هر صف چقدر ترافیک می‌برد. اگر صفی صفر است، packet-mark آن را در mangle چک کنید. برای صف‌بندی درست، mangle باید در chain=forward و روی خروجی درست باشد.', say: 'آمار صف‌ها را ببین.', cmd: '/queue tree print stats', hop: ['r'] }
  ],
  quiz: [{ q: 'queue tree برای تطبیق ترافیک به چه چیزی نیاز دارد؟', options: ['packet-mark از mangle', 'فقط آدرس IP', 'هیچ چیزی'], answer: 0, why: 'هر صف در queue tree با packet-mark ترافیکش را می‌شناسد.' }] },

// ===== MTCUME =====
{ order: 143, slug: 'mtcume-user-manager', title: 'MTCUME: مدیریت کاربران با User Manager', level: 'MTCUME · بخش ۱',
  summary: 'ساخت پروفایل و کاربر، محدودیت زمانی و حجمی و گزارش مصرف.',
  scene: { nodes: [pc('u', 'کاربر مهمان', 80, 160), rt('r', 'روتر (User Manager)', 330, 160), net('i', 'اینترنت', 560, 160)], links: [['u', 'r'], ['r', 'i']] },
  steps: [
    { title: 'User Manager', text: 'User Manager یک سیستم مدیریت کاربر و صورتحساب داخلی RouterOS است: برای Hotspot، PPPoE و PPTP کاربر می‌سازید و پروفایل با محدودیت زمانی/حجمی به آن‌ها می‌دهید. در RouterOS ۷ به‌صورت بسته‌ی user-manager نصب می‌شود.', say: 'یک دفتر کاربر برای همه‌ی سرویس‌ها.', cmd: '/user-manager profile add name=10M-1h rate-limit=10M session-timeout=1h', hop: ['r'] },
    { title: 'ساخت کاربر', text: 'برای هر مشترک یک کاربر با نام و رمز بسازید و پروفایل را به او بدهید. می‌توانید تاریخ انقضا (comment یا profile validity) بگذارید و کاربر را در گروه خاصی قرار دهید.', say: 'هر مشترک، یک حساب.', cmd: '/user-manager user add name=ali password=Ali12345 profile=10M-1h\n/user-manager user print', hop: ['r', 'u'] },
    { title: 'گزارش مصرف', text: 'با /user-manager user print و /user-manager profile print مصرف و وضعیت کاربران را ببینید. برای قطع کاربر یا تغییر پروفایل، همان کاربر را edit کنید. گزارش‌ها به‌صورت دوره‌ای در دیتابیس User Manager ذخیره می‌شوند.', say: 'کی چقدر مصرف کرد؟', cmd: '/user-manager user print\n/user-manager profile print', hop: ['r', 'i'] }
  ],
  quiz: [{ q: 'User Manager در RouterOS برای چه کاری است؟', options: ['مدیریت کاربران و پروفایل‌های Hotspot/PPPoE', 'مسیریابی OSPF', 'تنظیم وایرلس'], answer: 0, why: 'User Manager سیستم حساب کاربری و محدودیت مصرف است.' }] },

// ===== MTCEWE =====
{ order: 144, slug: 'mtcewe-switch-chip', title: 'MTCEWE: سوئیچ‌چیپ و Bridge Hardware Offload', level: 'MTCEWE · بخش ۱',
  summary: 'تفاوت سوئیچ سخت‌افزاری و نرم‌افزاری، hw=yes و بررسی ترافیک CPU.',
  scene: { nodes: [pc('a', 'PC-A', 80, 80), pc('b', 'PC-B', 80, 240), rt('sw', 'سوئیچ میکروتیک', 330, 160), rt('r', 'روتر', 560, 160)], links: [['a', 'sw'], ['b', 'sw'], ['sw', 'r']] },
  steps: [
    { title: 'سوئیچ چیپ', text: 'در دستگاه‌های میکروتیک با سوئیچ چیپ (مثل hEX، CRS)، پورت‌ها می‌توانند در سطح سخت‌افزار سوئیچ شوند؛ یعنی بسته‌ها بدون درگیر کردن CPU رد می‌شوند. اگر bridge با hw=no ساخته شود، همه‌ی ترافیک از CPU می‌گذرد و سرعت و تأخیر بد می‌شود.', say: 'hw=yes یعنی سرعت سخت‌افزاری.', cmd: '/interface bridge add name=br-lan\n/interface bridge port add bridge=br-lan interface=ether2 hw=yes\n/interface bridge port add bridge=br-lan interface=ether3 hw=yes', hop: ['sw'] },
    { title: 'قیدهای offload', text: 'همه‌ی قابلیت‌ها با offload سازگار نیستند: VLAN filtering، DHCP Snooping، STP و bridge filter ممکن است offload را خاموش کنند. با /interface bridge port print و ستون hw می‌بینید کدام پورت واقعاً offload دارد (H یعنی سخت‌افزاری).', say: 'H یعنی سخت‌افزاری.', cmd: '/interface bridge port print', hop: ['sw'] },
    { title: 'بررسی CPU', text: 'با /system resource print و /interface ethernet monitor ببینید CPU چقدر درگیر است. اگر با ترافیک بالا CPU نزدیک ۱۰۰٪ می‌رود، احتمالاً ترافیک از سخت‌افزار رد نمی‌شود؛ قوانین offload را کم کنید یا از سوئیچ‌های مدیریت‌پذیر استفاده کنید.', say: 'CPU بالا یعنی offload کار نمی‌کند.', cmd: '/system resource print\n/interface bridge print', hop: ['sw', 'r'] }
  ],
  quiz: [{ q: 'hw=yes در bridge port چه اثری دارد؟', options: ['سوئیچینگ در سطح سخت‌افزار انجام می‌شود', 'پورت را خاموش می‌کند', 'پورت را Trunk می‌کند'], answer: 0, why: 'بدون offload، ترافیک از CPU می‌گذرد و کند می‌شود.' }] },

{ order: 145, slug: 'mtcewe-bridge-vlan-switch', title: 'MTCEWE: VLAN روی سوئیچ با Bridge VLAN Filtering', level: 'MTCEWE · بخش ۲',
  summary: 'ساخت VLAN، پورت access و trunk، و VLAN Filtering روی bridge.',
  scene: { nodes: [pc('a', 'VLAN 10', 80, 80), pc('b', 'VLAN 20', 80, 240), rt('sw', 'سوئیچ', 330, 160), rt('r', 'روتر', 560, 160)], links: [['a', 'sw'], ['b', 'sw'], ['sw', 'r']] },
  steps: [
    { title: 'ساخت bridge با VLAN Filtering', text: 'به‌جای ساخت bridge جداگانه برای هر VLAN، یک bridge با vlan-filtering=yes می‌سازید و پورت‌ها را با pvid به VLAN مربوطه می‌چسبانید. VLAN Filtering باعث می‌شود VLANها واقعاً از هم جدا شوند.', say: 'یک bridge، چند VLAN.', cmd: '/interface bridge add name=br-vlan vlan-filtering=yes', hop: ['sw'] },
    { title: 'پورت access و trunk', text: 'پورت کاربر pvid=10 (access) و پورت روتر با frame-types=admit-only-vlan-tagged (trunk) تنظیم می‌شود. بعد در /interface bridge vlan باید هر VLAN و پورت‌های tagged/untagged آن را صریحاً تعریف کنید.', say: 'pvid برای access، tagged برای trunk.', cmd: '/interface bridge port add bridge=br-vlan interface=ether2 pvid=10\n/interface bridge port add bridge=br-vlan interface=ether4 frame-types=admit-only-vlan-tagged\n/interface bridge vlan add bridge=br-vlan vlan-ids=10 tagged=ether4 untagged=ether2', hop: ['sw', 'a'] },
    { title: 'بررسی', text: 'با /interface bridge vlan print و /interface bridge port print جدول VLAN و وضعیت پورت‌ها را ببینید. اگر VLANی کار نمی‌کند، اول مطمئن شوید در bridge vlan تعریف شده و پورت tagged درست است.', say: 'جدول VLAN را چک کن.', cmd: '/interface bridge vlan print\n/interface bridge port print', hop: ['sw', 'b', 'r'] }
  ],
  quiz: [{ q: 'برای پورت متصل به روتر در حالت trunk چه تنظیمی لازم است؟', options: ['frame-types=admit-only-vlan-tagged', 'pvid=1', 'hw=no'], answer: 0, why: 'پورت trunk باید فقط فریم‌های برچسب‌دار را بپذیرد.' }] }
];
