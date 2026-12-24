// ماموریت‌های تازه: حملات شبکه — امن‌سازی و پاسخ به حادثه (بخش ۱۲ به بعد)
module.exports = [
  { order: 230, slug: 'sec-hardening-tls-service', icon: '🔐', title: 'امن‌سازی: سخت‌کردن سرویس HTTPS روتر',
    story: 'روتر شما سرویس www را روی HTTP باز گذاشته و گواهی‌اش خودامضاست. باید HTTPS با گواهی معتبر و بدون HTTP را راه بیندازید.',
    nodes: [{ id: 'a', label: 'کاربر', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }],
    links: [['a', 'r']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'سرویس www (HTTP) را خاموش کنید.', hint: '/ip service disable www', expect: 'ip service disable www', say: 'HTTP بسته شد.', win: { nodes: [], links: [] }, wrong: [{ re: 'enable www', msg: 'باید www را خاموش کنید.' }] },
    { goal: 'سرویس www-ssl را فعال کنید.', hint: '/ip service enable www-ssl', expect: 'ip service enable www-ssl', say: 'فقط HTTPS فعال است.', win: { nodes: [], links: [] } },
    { goal: 'یک گواهی با نام router-cert بسازید.', hint: '/certificate add name=router-cert common-name=router.local key-size=2048 days-valid=365', expect: 'certificate add .*name=router-cert.*common-name=router\\.local.*key-size=2048.*days-valid=365', say: 'گواهی ساخته شد.', win: { nodes: ['a'], links: [['a', 'r']] } },
    { goal: 'سرویس www-ssl را به این گواهی وصل کنید.', hint: '/ip service set www-ssl certificate=router-cert', expect: 'ip service set www-ssl .*certificate=router-cert', say: 'HTTPS با گواهی معتبر کار می‌کند. 🔐', win: { nodes: [], links: [] } }
    ] },

  { order: 231, slug: 'sec-hardening-ssh-keys', icon: '🗝️', title: 'امن‌سازی: ورود به SSH با کلید',
    story: 'ورود با رمز برای مدیریت روتر کافی نیست. یک کلید عمومی اضافه می‌کنید و ورود با رمز را می‌بندید.',
    nodes: [{ id: 'm', label: 'مدیر', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }],
    links: [['m', 'r']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'کاربر admin را ببینید.', hint: '/user print', expect: 'user print', say: 'کاربر فعلی و گروهش را می‌بینیم.', win: { nodes: [], links: [] } },
    { goal: 'یک کلید عمومی برای admin وارد کنید.', hint: '/user ssh-keys add user=admin key-owner=manager public-key="ssh-ed25519 AAAAC3Nza"', expect: 'user ssh-keys add .*user=admin.*key-owner=manager.*public-key="ssh-ed25519 AAAAC3Nza"', say: 'کلید عمومی ثبت شد.', win: { nodes: [], links: [] }, wrong: [{ re: 'public-key=""', msg: 'کلید باید مقدار داشته باشد.' }] },
    { goal: 'ورود با رمز را روی SSH غیرفعال کنید.', hint: '/ip ssh set always-allow-password-login=no', expect: 'ip ssh set .*always-allow-password-login=no', say: 'ورود با رمز بسته شد.', win: { nodes: [], links: [] } },
    { goal: 'الگوریتم‌های قوی SSH را روشن کنید.', hint: '/ip ssh set strong-crypto=yes', expect: 'ip ssh set .*strong-crypto=yes', say: 'SSH فقط با کلید و الگوریتم قوی کار می‌کند. 🗝️', win: { nodes: [], links: [] } }
    ] },

  { order: 232, slug: 'sec-hardening-tls-policy', icon: '📜', title: 'امن‌سازی: سیاست TLS و بستن نسخه‌های قدیمی',
    story: 'کاربران با TLS قدیمی وصل می‌شوند. باید نسخه‌های ضعیف را ببندید و فقط TLS 1.2 و 1.3 را اجازه دهید.',
    nodes: [{ id: 'u', label: 'کاربر', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }, { id: 's', label: 'سرور', type: 'router', x: 580, y: 150 }],
    links: [['u', 'r'], ['r', 's']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'پروفایل TLS را بسازید و فقط TLS 1.2 و 1.3 را اجازه دهید.', hint: '/tool tls-policy add name=modern-tls min-version=1.2', expect: 'tool tls-policy add .*name=modern-tls.*min-version=1\\.2', say: 'نسخه‌های قدیمی TLS بسته شد.', win: { nodes: [], links: [] } },
    { goal: 'این سیاست را روی سرویس‌های TLS اعمال کنید.', hint: '/ip service set www-ssl tls-policy=modern-tls', expect: 'ip service set www-ssl .*tls-policy=modern-tls', say: 'HTTPS فقط با TLS 1.2+ کار می‌کند.', win: { nodes: ['s'], links: [['r', 's']] } },
    { goal: 'سیاست‌های TLS را ببینید.', hint: '/tool tls-policy print', expect: 'tool tls-policy print', say: 'سیاست modern-tls فعال است. 📜', win: { nodes: [], links: [] } }
    ] },

  { order: 233, slug: 'sec-hardening-dns-block', icon: '🧭', title: 'امن‌سازی: بلاک کردن دامنه‌های مخرب در DNS',
    story: 'کاربران روی دامنه‌های فیشینگ کلیک می‌کنند. با DNS Static این دامنه‌ها را به آدرس نامعتبر می‌فرستید.',
    nodes: [{ id: 'u', label: 'کاربر', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }, { id: 'd', label: 'DNS', type: 'cloud', x: 580, y: 150 }],
    links: [['u', 'r'], ['r', 'd']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'دامنه‌ی مشکوک را به 0.0.0.0 نگاشت کنید.', hint: '/ip dns static add name=evil-phish.example address=0.0.0.0', expect: 'ip dns static add .*name=evil-phish\\.example.*address=0\\.0\\.0\\.0', say: 'این دامنه به هیچ‌جا نمی‌رسد.', win: { nodes: [], links: [] } },
    { goal: 'دامنه‌ی دوم را هم بلاک کنید.', hint: '/ip dns static add name=badware.example address=0.0.0.0', expect: 'ip dns static add .*name=badware\\.example.*address=0\\.0\\.0\\.0', say: 'دامنه‌ی دوم هم بلاک شد.', win: { nodes: ['d'], links: [['r', 'd']] } },
    { goal: 'لیست DNS Static را ببینید.', hint: '/ip dns static print', expect: 'ip dns static print', say: 'دامنه‌های مخرب بلاک شده‌اند. 🧭', win: { nodes: [], links: [] } }
    ] },

  { order: 234, slug: 'sec-hardening-wifi-wpa3', icon: '📶', title: 'امن‌سازی: وای‌فای با WPA2 قوی و PMF',
    story: 'وای‌فای شما با رمز کوتاه و WPS باز است. رمز بلند می‌گذارید، WPS را خاموش و PMF را اجباری می‌کنید.',
    nodes: [{ id: 'c', label: 'کاربر', type: 'pc', x: 90, y: 150 }, { id: 'ap', label: 'AP', type: 'router', x: 330, y: 150 }, { id: 'a', label: 'مهاجم', type: 'pc', x: 580, y: 150 }],
    links: [['c', 'ap'], ['a', 'ap']],
    start: { nodes: ['ap'], links: [] },
    steps: [
    { goal: 'پروفایل امنیتی را ببینید.', hint: '/interface wireless security-profiles print', expect: 'interface wireless security-profiles print', say: 'پروفایل فعلی را می‌بینیم. 📶', win: { nodes: [], links: [] } },
    { goal: 'WPS را روی اینترفیس خاموش کنید.', hint: '/interface wireless set wlan1 wps-mode=disabled', expect: 'interface wireless set wlan1 .*wps-mode=disabled', say: 'حمله‌ی PIN روی WPS بسته شد.', win: { nodes: [], links: [] } },
    { goal: 'PMF را اجباری کنید.', hint: '/interface wireless security-profiles set default management-protection=required', expect: 'interface wireless security-profiles set default .*management-protection=required', say: 'Deauth جعلی رد می‌شود.', win: { nodes: ['a'], links: [['a', 'ap']] } },
    { goal: 'رمز وای‌فای را به یک رمز بلند تغییر دهید.', hint: '/interface wireless security-profiles set default wpa2-pre-shared-key="Str0ng!Passw0rd#2024Long"', expect: 'interface wireless security-profiles set default .*wpa2-pre-shared-key="Str0ng!Passw0rd#2024Long"', say: 'رمز بلند و تصادفی شد. 📶', win: { nodes: [], links: [] } }
    ] },

  { order: 235, slug: 'sec-hardening-email-spoof', icon: '📧', title: 'امن‌سازی: جلوگیری از جعل ایمیل در DNS',
    story: 'می‌خواهید کسی نتواند به نام دامنه‌ی شما ایمیل بفرستد. رکوردهای SPF و DMARC را در DNS تنظیم می‌کنید.',
    nodes: [{ id: 'm', label: 'سرور ایمیل', type: 'router', x: 200, y: 150 }, { id: 'd', label: 'DNS', type: 'router', x: 450, y: 150 }],
    links: [['m', 'd']],
    start: { nodes: ['d'], links: [] },
    steps: [
    { goal: 'رکورد SPF را اضافه کنید.', hint: '/ip dns static add name=example.com type=TXT text="v=spf1 ip4:203.0.113.5 -all"', expect: 'ip dns static add .*name=example\\.com.*type=TXT.*text="v=spf1 ip4:203\\.0\\.113\\.5 -all"', say: 'SPF اعلام کرد فقط این IP مجاز است.', win: { nodes: [], links: [] } },
    { goal: 'رکورد DMARC را اضافه کنید.', hint: '/ip dns static add name=_dmarc.example.com type=TXT text="v=DMARC1; p=reject"', expect: 'ip dns static add .*name=_dmarc\\.example\\.com.*type=TXT.*text="v=DMARC1; p=reject"', say: 'ایمیل جعلی کاملاً رد می‌شود.', win: { nodes: ['m'], links: [['m', 'd']] }, wrong: [{ re: 'p=none', msg: 'سیاست باید reject باشد.' }] },
    { goal: 'رکوردها را ببینید.', hint: '/ip dns static print', expect: 'ip dns static print', say: 'SPF و DMARC ثبت شدند. 📧', win: { nodes: [], links: [] } }
    ] },

  { order: 236, slug: 'sec-hardening-ids-logging', icon: '🛰️', title: 'امن‌سازی: ثبت و پایش برای کشف حمله',
    story: 'بدون لاگ و پایش، حمله را نمی‌بینید. لاگ فایروال را به سرور می‌فرستید و ترافیک مشکوک را پایش می‌کنید.',
    nodes: [{ id: 'a', label: 'مهاجم', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }, { id: 's', label: 'سرور Syslog', type: 'router', x: 580, y: 150 }],
    links: [['a', 'r'], ['r', 's']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'لاگ فایروال را به سرور Syslog بفرستید.', hint: '/system logging add topics=firewall action=remote remote=10.0.0.50', expect: 'system logging add .*topics=firewall.*action=remote.*remote=10\\.0\\.0\\.50', say: 'لاگ‌ها بیرون از روتر ذخیره می‌شوند.', win: { nodes: ['s'], links: [['r', 's']] }, wrong: [{ re: 'action=memory', msg: 'برای ارسال به سرور باید remote باشد.' }] },
    { goal: 'لاگ‌های فایروال را ببینید.', hint: '/log print where topics~"firewall"', expect: 'log print where topics~"firewall"', say: 'تلاش‌های مشکوک در لاگ دیده می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'قانونی برای ثبت تلاش‌های ناموفق SSH اضافه کنید.', hint: '/ip firewall filter add chain=input protocol=tcp dst-port=22 action=log log-prefix="SSH-ATTEMPT"', expect: 'ip firewall filter add .*chain=input.*protocol=tcp.*dst-port=22.*action=log.*log-prefix="SSH-ATTEMPT"', say: 'هر تلاش SSH ثبت می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'با Netwatch آپ‌تایم روتر را پایش کنید.', hint: '/tool netwatch add host=10.0.0.1 interval=30s', expect: 'tool netwatch add .*host=10\\.0\\.0\\.1.*interval=30s', say: 'قطع‌شدن روتر هشدار می‌دهد. 🛰️', win: { nodes: [], links: [] } }
    ] },

  { order: 237, slug: 'sec-hardening-quarantine', icon: '🚧', title: 'امن‌سازی: قرنطینه‌ی دستگاه آلوده',
    story: 'یک دستگاه در شبکه آلوده شده. باید بدون قطع کل شبکه، آن را از بقیه جدا کنید.',
    nodes: [{ id: 'a', label: 'دستگاه آلوده', type: 'pc', x: 90, y: 80 }, { id: 'u', label: 'کاربر سالم', type: 'pc', x: 90, y: 240 }, { id: 'r', label: 'روتر', type: 'router', x: 340, y: 160 }],
    links: [['a', 'r'], ['u', 'r']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'یک آدرس‌لیست quarantine بسازید و IP دستگاه آلوده را در آن بگذارید.', hint: '/ip firewall address-list add list=quarantine address=10.0.0.66', expect: 'ip firewall address-list add .*list=quarantine.*address=10\\.0\\.0\\.66', say: 'دستگاه آلوده علامت‌گذاری شد.', win: { nodes: [], links: [] }, wrong: [{ re: 'list=blacklist', msg: 'لیست باید quarantine باشد.' }] },
    { goal: 'ترافیک این لیست را به روتر محدود کنید تا فقط به DNS برسد.', hint: '/ip firewall filter add chain=forward src-address-list=quarantine action=drop', expect: 'ip firewall filter add .*chain=forward.*src-address-list=quarantine.*action=drop', say: 'دستگاه آلوده از بقیه‌ی شبکه جدا شد.', win: { nodes: ['u'], links: [['u', 'r']] } },
    { goal: 'لیست قرنطینه را ببینید.', hint: '/ip firewall address-list print where list=quarantine', expect: 'ip firewall address-list print where .*list=quarantine', say: 'قرنطینه فعال است و بقیه‌ی شبکه سالم است. 🚧', win: { nodes: [], links: [] } }
    ] },

  { order: 238, slug: 'sec-hardening-vpn-access', icon: '🔑', title: 'امن‌سازی: محدود کردن دسترسی VPN',
    story: 'کاربر VPN شما به کل شبکه دسترسی دارد. با فایروال دسترسی‌اش را فقط به ساب‌نت مشخص محدود می‌کنید.',
    nodes: [{ id: 'v', label: 'کاربر VPN', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }, { id: 's', label: 'سرور داخلی', type: 'router', x: 580, y: 150 }],
    links: [['v', 'r'], ['r', 's']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'پیرهای WireGuard را ببینید.', hint: '/interface wireguard peers print', expect: 'interface wireguard peers print', say: 'لیست کاربران VPN را می‌بینیم. 🔑', win: { nodes: [], links: [] } },
    { goal: 'دسترسی کاربر VPN را فقط به ساب‌نت 10.10.0.0/24 محدود کنید.', hint: '/ip firewall filter add chain=forward src-address=10.10.0.0/24 dst-address=!10.10.0.0/24 action=drop', expect: 'ip firewall filter add .*chain=forward.*src-address=10\\.10\\.0\\.0\\/24.*dst-address=!10\\.10\\.0\\.0\\/24.*action=drop', say: 'کاربر VPN به بقیه‌ی شبکه دسترسی ندارد.', win: { nodes: ['s'], links: [['r', 's']] } },
    { goal: 'اتصال‌های WireGuard را ببینید.', hint: '/log print where topics~"wireguard"', expect: 'log print where topics~"wireguard"', say: 'اتصال‌های VPN ثبت می‌شوند.', win: { nodes: [], links: [] } },
    { goal: 'قوانین فایروال را ببینید.', hint: '/ip firewall filter print', expect: 'ip firewall filter print', say: 'دسترسی VPN محدود شد. 🔑', win: { nodes: [], links: [] } }
    ] },

  { order: 239, slug: 'sec-hardening-backup-config', icon: '💾', title: 'امن‌سازی: بکاپ امن و بازیابی تنظیمات',
    story: 'بکاپ تنظیمات روتر باید سالم و محافظت‌شده باشد. بکاپ می‌گیرید، خروجی متنی می‌گیرید و رمز فایل را می‌گذارید.',
    nodes: [{ id: 'r', label: 'روتر', type: 'router', x: 200, y: 150 }, { id: 's', label: 'سرور بکاپ', type: 'router', x: 450, y: 150 }],
    links: [['r', 's']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'بکاپ باینری با رمز بگیرید.', hint: '/system backup save name=secure-backup password=BackupPass1', expect: 'system backup save .*name=secure-backup.*password=BackupPass1', say: 'بکاپ رمزدار ساخته شد.', win: { nodes: [], links: [] }, wrong: [{ re: 'password=""', msg: 'بکاپ باید رمز داشته باشد.' }] },
    { goal: 'خروجی متنی از تنظیمات بگیرید.', hint: '/export file=config-export', expect: 'export .*file=config-export', say: 'فایل متنی برای مقایسه و مستندسازی.', win: { nodes: [], links: [] } },
    { goal: 'فهرست فایل‌های روتر را ببینید.', hint: '/file print', expect: 'file print', say: 'فایل بکاپ و خروجی تنظیمات موجودند.', win: { nodes: ['s'], links: [['r', 's']] } },
    { goal: 'تنظیمات سیستم را برای ثبت در مستندات ببینید.', hint: '/system resource print', expect: 'system resource print', say: 'نسخه و منابع روتر ثبت شد. 💾', win: { nodes: [], links: [] } }
    ] }
];
