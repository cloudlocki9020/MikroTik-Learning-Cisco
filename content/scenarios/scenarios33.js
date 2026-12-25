// ماموریت‌های تازه: حملات شبکه و امن‌سازی (آسان به سخت)
module.exports = [
  { order: 219, slug: 'attack-service-audit', icon: '🔎', title: 'امن‌سازی روتر: بستن سرویس‌های خطرناک',
    story: 'یک اسکنر بیرونی روی روتر شما پورت‌های مدیریتی را پیدا کرده. اول باید ببینید چه سرویس‌هایی باز است و بعد بی‌مصرف‌ها را خاموش کنید.',
    nodes: [{ id: 'a', label: 'اسکنر', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }, { id: 'u', label: 'مدیر', type: 'pc', x: 580, y: 150 }],
    links: [['a', 'r'], ['r', 'u']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'فهرست سرویس‌های فعال روتر را ببینید.', hint: '/ip service print', expect: 'ip service print', say: 'می‌بینید telnet، ftp و www هم باز هستند. 🔎', win: { nodes: [], links: [] } },
    { goal: 'سرویس‌های telnet، ftp و api را خاموش کنید.', hint: '/ip service disable telnet,ftp,api', expect: 'ip service disable telnet,ftp,api', say: 'سه سرویس ناامن بسته شد.', win: { nodes: [], links: [] }, wrong: [{ re: '^/ip service enable', msg: 'باید سرویس‌ها را خاموش کنید نه روشن.' }] },
    { goal: 'سرویس ssh را فقط برای شبکه‌ی مدیریت 10.0.0.0/24 باز بگذارید.', hint: '/ip service set ssh address=10.0.0.0/24', expect: 'ip service set ssh .*address=10\\.0\\.0\\.0\\/24', say: 'فقط مدیر از شبکه‌ی مدیریت می‌تواند SSH بزند.', win: { nodes: ['u'], links: [['r', 'u']] }, wrong: [{ re: 'address=0\\.0\\.0\\.0/0', msg: 'نباید به همه‌ی آدرس‌ها باز باشد.' }] },
    { goal: 'رمزنگاری قوی SSH را روشن کنید.', hint: '/ip ssh set strong-crypto=yes', expect: 'ip ssh set .*strong-crypto=yes', say: 'الگوریتم‌های ضعیف SSH حذف شدند.', win: { nodes: [], links: [] } }
    ] },

  { order: 220, slug: 'attack-firewall-input-hardening', icon: '🧱', title: 'امن‌سازی فایروال: بستن ورودی روتر',
    story: 'هر کسی از اینترنت می‌تواند به روتر شما اتصال بزند. با قوانین درست chain=input جلویش را می‌گیرید.',
    nodes: [{ id: 'a', label: 'اینترنت', type: 'cloud', x: 90, y: 150 }, { id: 'r', label: 'روتر مرزی', type: 'router', x: 330, y: 150 }, { id: 'l', label: 'LAN', type: 'pc', x: 580, y: 150 }],
    links: [['a', 'r'], ['r', 'l']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'اول اتصال‌های established و related را بپذیرید.', hint: '/ip firewall filter add chain=input connection-state=established,related action=accept', expect: 'ip firewall filter add .*chain=input.*connection-state=established,related.*action=accept', say: 'پاسخ بسته‌های جاری قطع نمی‌شود.', win: { nodes: [], links: [] }, wrong: [{ re: 'action=drop', msg: 'این قانون باید accept باشد.' }] },
    { goal: 'ICMP را با محدودیت نرخ بپذیرید.', hint: '/ip firewall filter add chain=input protocol=icmp limit=10,10 action=accept', expect: 'ip firewall filter add .*chain=input.*protocol=icmp.*limit=10,10.*action=accept', say: 'پینگ از بیرون محدود شد ولی قطع نشد.', win: { nodes: [], links: [] } },
    { goal: 'بقیه‌ی ترافیک ورودی به روتر را drop کنید.', hint: '/ip firewall filter add chain=input action=drop', expect: 'ip firewall filter add .*chain=input.*action=drop', say: 'هر چیزی که مجاز نشده باشد دور ریخته می‌شود.', win: { nodes: ['a'], links: [['a', 'r']] } },
    { goal: 'قوانین فایروال را ببینید.', hint: '/ip firewall filter print', expect: 'ip firewall filter print', say: 'ترتیب قانون‌ها مهم است: acceptها قبل از drop. 🧱', win: { nodes: [], links: [] } }
    ] },

  { order: 221, slug: 'attack-forward-block-wan', icon: '🚧', title: 'امن‌سازی فایروال: جلوگیری از ورود از اینترنت به LAN',
    story: 'ترافیک LAN به اینترنت باید برود، ولی هیچ‌کس از بیرون نباید به کلاینت‌ها دسترسی مستقیم داشته باشد.',
    nodes: [{ id: 'a', label: 'اینترنت', type: 'cloud', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }, { id: 'l', label: 'LAN', type: 'pc', x: 580, y: 150 }],
    links: [['a', 'r'], ['r', 'l']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'اتصال‌های established/related در forward را بپذیرید.', hint: '/ip firewall filter add chain=forward connection-state=established,related action=accept', expect: 'ip firewall filter add .*chain=forward.*connection-state=established,related.*action=accept', say: 'پاسخ ترافیک داخلی عبور می‌کند.', win: { nodes: [], links: [] }, wrong: [{ re: 'action=drop', msg: 'این قانون باید accept باشد.' }] },
    { goal: 'ترافیک با connection-state=invalid را دور بریزید.', hint: '/ip firewall filter add chain=forward connection-state=invalid action=drop', expect: 'ip firewall filter add .*chain=forward.*connection-state=invalid.*action=drop', say: 'بسته‌های بی‌ربط دور ریخته می‌شوند.', win: { nodes: [], links: [] } },
    { goal: 'ترافیک جدید از سمت WAN را drop کنید.', hint: '/ip firewall filter add chain=forward in-interface=ether1 action=drop', expect: 'ip firewall filter add .*chain=forward.*in-interface=ether1.*action=drop', say: 'هیچ اتصال جدیدی از اینترنت به LAN نمی‌رسد.', win: { nodes: ['l'], links: [['r', 'l']] } },
    { goal: 'قوانین را بررسی کنید.', hint: '/ip firewall filter print', expect: 'ip firewall filter print', say: 'ترتیب: acceptها، invalid، سپس drop از WAN. 🚧', win: { nodes: [], links: [] } }
    ] },

  { order: 222, slug: 'attack-bruteforce-block', icon: '⛔', title: 'امن‌سازی: مسدود کردن حمله‌ی Brute Force ورود',
    story: 'لاگ نشان می‌دهد کسی از بیرون دارد رمز SSH را حدس می‌زند. بعد از چند تلاش ناموفق، IP او را در لیست سیاه می‌گذارید.',
    nodes: [{ id: 'a', label: 'مهاجم', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }],
    links: [['a', 'r']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'یک آدرس‌لیست blacklist بسازید (به‌صورت قانون فایروال).', hint: '/ip firewall address-list add list=blacklist address=0.0.0.0', expect: 'ip firewall address-list add .*list=blacklist.*address=0\\.0\\.0\\.0', say: 'لیست سیاه آماده شد.', win: { nodes: [], links: [] } },
    { goal: 'قانونی بسازید که ۵ تلاش ناموفق روی پورت ۲۲ را در blacklist ثبت کند.', hint: '/ip firewall filter add chain=input protocol=tcp dst-port=22 connection-state=new src-address-list=!blacklist action=add-src-to-address-list address-list=blacklist address-list-timeout=1d', expect: 'ip firewall filter add .*chain=input.*protocol=tcp.*dst-port=22.*connection-state=new.*src-address-list=!blacklist.*action=add-src-to-address-list.*address-list=blacklist.*address-list-timeout=1d', say: 'پس از ۵ تلاش، مهاجم یک روز مسدود می‌شود.', win: { nodes: ['a'], links: [['a', 'r']] } },
    { goal: 'قانون drop برای آدرس‌های blacklist اضافه کنید.', hint: '/ip firewall filter add chain=input src-address-list=blacklist action=drop', expect: 'ip firewall filter add .*chain=input.*src-address-list=blacklist.*action=drop', say: 'مهاجم دیگر به روتر نمی‌رسد. ⛔', win: { nodes: [], links: [] } },
    { goal: 'لیست سیاه را ببینید.', hint: '/ip firewall address-list print where list=blacklist', expect: 'ip firewall address-list print where .*list=blacklist', say: 'IP مهاجم در لیست سیاه است.', win: { nodes: [], links: [] } }
    ] },

  { order: 223, slug: 'attack-dhcp-snooping-mk', icon: '🕵️', title: 'امن‌سازی لایه ۲: DHCP Snooping در MikroTik',
    story: 'یک سرور DHCP جعلی روی شبکه راه افتاده. روی سوئیچ MikroTik، پورت سرور واقعی را trusted می‌کنید و بقیه untrusted می‌مانند.',
    nodes: [{ id: 'u', label: 'کاربر', type: 'pc', x: 90, y: 80 }, { id: 'a', label: 'سرور جعلی', type: 'pc', x: 90, y: 240 }, { id: 'sw', label: 'SW1', type: 'router', x: 340, y: 160 }, { id: 'r', label: 'سرور DHCP', type: 'router', x: 580, y: 160 }],
    links: [['u', 'sw'], ['a', 'sw'], ['sw', 'r']],
    start: { nodes: ['sw'], links: [] },
    steps: [
    { goal: 'DHCP Snooping را فعال کنید.', hint: '/ip dhcp snooping set enabled=yes', expect: 'ip dhcp snooping set .*enabled=yes', say: 'Snooping روشن شد.', win: { nodes: [], links: [] }, wrong: [{ re: 'enabled=no', msg: 'باید enabled=yes باشد.' }] },
    { goal: 'پورت رو به سرور واقعی (ether3) را trusted کنید.', hint: '/interface ethernet set ether3 dhcp-snooping=yes', expect: 'interface ethernet set ether3 .*dhcp-snooping=yes', say: 'فقط پورت سرور اجازه‌ی Offer دارد.', win: { nodes: ['r'], links: [['sw', 'r']] } },
    { goal: 'وضعیت Snooping را ببینید.', hint: '/ip dhcp snooping print', expect: 'ip dhcp snooping print', say: 'پورت سرور trusted و بقیه untrusted هستند. 🕵️', win: { nodes: [], links: [] } }
    ] },

  { order: 224, slug: 'attack-arp-reply-only', icon: '🛡️', title: 'امن‌سازی: مقابله با ARP Spoofing و MitM',
    story: 'مهاجم ARP جعلی می‌فرستد و خودش را gateway جا می‌زند. با reply-only و ورودی دستی ARP، جلویش را می‌گیرید.',
    nodes: [{ id: 'u', label: 'کاربر', type: 'pc', x: 90, y: 80 }, { id: 'a', label: 'مهاجم', type: 'pc', x: 90, y: 240 }, { id: 'r', label: 'روتر', type: 'router', x: 340, y: 160 }, { id: 'g', label: 'gateway', type: 'router', x: 580, y: 160 }],
    links: [['u', 'r'], ['a', 'r'], ['r', 'g']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'ARP اینترفیس LAN را reply-only کنید.', hint: '/interface ethernet set ether2 arp=reply-only', expect: 'interface ethernet set ether2 .*arp=reply-only', say: 'روتر فقط جواب ARP می‌دهد و خودش ARP نمی‌پرسد.', win: { nodes: [], links: [] }, wrong: [{ re: 'arp=enabled', msg: 'برای این محافظت باید reply-only باشد.' }] },
    { goal: 'ARP استاتیک gateway را ثبت کنید.', hint: '/ip arp add address=10.0.0.1 mac-address=AA:BB:CC:DD:EE:FF interface=ether2', expect: 'ip arp add .*address=10\\.0\\.0\\.1.*mac-address=AA:BB:CC:DD:EE:FF.*interface=ether2', say: 'نقشه‌ی ARP ثابت شد و جعلی قبول نمی‌شود.', win: { nodes: ['g'], links: [['r', 'g']] } },
    { goal: 'جدول ARP را ببینید.', hint: '/ip arp print', expect: 'ip arp print', say: 'ورودی‌ها ثابت‌اند و ARP Spoofing بی‌اثر است. 🛡️', win: { nodes: [], links: [] } }
    ] },

  { order: 225, slug: 'attack-syn-flood-defense', icon: '🌊', title: 'امن‌سازی: مقابله با حمله‌ی SYN Flood',
    story: 'سرور شما زیر SYN Flood است. با SYN Cookie و Connection Limit، جدول اتصال پر نمی‌شود.',
    nodes: [{ id: 'a', label: 'مهاجم', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }, { id: 's', label: 'سرور', type: 'router', x: 580, y: 150 }],
    links: [['a', 'r'], ['r', 's']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'SYN Cookie را روی روتر روشن کنید.', hint: '/ip settings set tcp-syncookies=yes', expect: 'ip settings set .*tcp-syncookies=yes', say: 'اتصال‌های نیمه‌باز در حافظه نگه داشته نمی‌شوند.', win: { nodes: [], links: [] }, wrong: [{ re: 'tcp-syncookies=no', msg: 'باید yes باشد.' }] },
    { goal: 'محدودیت تعداد اتصال هم‌زمان از هر IP را روی ۲۰ بگذارید.', hint: '/ip firewall filter add chain=forward protocol=tcp connection-limit=20,32 action=drop', expect: 'ip firewall filter add .*chain=forward.*protocol=tcp.*connection-limit=20,32.*action=drop', say: 'هر IP بیشتر از ۲۰ اتصال هم‌زمان نمی‌تواند باز کند.', win: { nodes: [], links: [] } },
    { goal: 'محدودیت نرخ برای ترافیک جدید TCP بگذارید.', hint: '/ip firewall filter add chain=input protocol=tcp limit=50,10 action=accept', expect: 'ip firewall filter add .*chain=input.*protocol=tcp.*limit=50,10.*action=accept', say: 'ورودی بیش از حد مجاز محدود شد.', win: { nodes: ['s'], links: [['r', 's']] } },
    { goal: 'تنظیمات را ببینید.', hint: '/ip settings print', expect: 'ip settings print', say: 'SYN Cookie فعال و محدودیت‌ها اعمال شد. 🌊', win: { nodes: [], links: [] } }
    ] },

  { order: 226, slug: 'attack-dns-hardening', icon: '🧭', title: 'امن‌سازی: DNS امن و جلوگیری از Amplification',
    story: 'روتر شما به‌عنوان DNS باز به اینترنت سرویس می‌دهد و ممکن است در حمله‌ی Amplification استفاده شود.',
    nodes: [{ id: 'a', label: 'مهاجم', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }, { id: 'l', label: 'LAN', type: 'pc', x: 580, y: 150 }],
    links: [['a', 'r'], ['r', 'l']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'درخواست‌های DNS از بیرون را غیرفعال کنید.', hint: '/ip dns set allow-remote-requests=no', expect: 'ip dns set .*allow-remote-requests=no', say: 'روتر دیگر به اینترنت DNS نمی‌دهد.', win: { nodes: [], links: [] }, wrong: [{ re: 'allow-remote-requests=yes', msg: 'برای LAN کافی است؛ اینترنتی نه.' }] },
    { goal: 'سرور DNS را به یک resolver معتبر بدهید.', hint: '/ip dns set servers=1.1.1.1,9.9.9.9', expect: 'ip dns set .*servers=1\\.1\\.1\\.1,9\\.9\\.9\\.9', say: 'resolver معتبر برای پرس‌وجوهای خود روتر.', win: { nodes: [], links: [] } },
    { goal: 'قانون فایروال برای drop کردن DNS از WAN اضافه کنید.', hint: '/ip firewall filter add chain=input protocol=udp dst-port=53 in-interface=ether1 action=drop', expect: 'ip firewall filter add .*chain=input.*protocol=udp.*dst-port=53.*in-interface=ether1.*action=drop', say: 'هیچ‌کس از بیرون نمی‌تواند از DNS شما استفاده کند.', win: { nodes: ['a'], links: [['a', 'r']] } },
    { goal: 'تنظیمات DNS را ببینید.', hint: '/ip dns print', expect: 'ip dns print', say: 'DNS روتر امن شد. 🧭', win: { nodes: [], links: [] } }
    ] },

  { order: 227, slug: 'attack-l2-port-hardening', icon: '🔒', title: 'امن‌سازی سوئیچ: پورت بی‌استفاده و Port Isolation',
    story: 'پورت‌های خالی سوئیچ باز هستند و هر کسی می‌تواند کابل بزند. آن‌ها را shutdown می‌کنید و بین کلاینت‌ها جداسازی می‌گذارید.',
    nodes: [{ id: 'u1', label: 'کاربر ۱', type: 'pc', x: 90, y: 80 }, { id: 'u2', label: 'کاربر ۲', type: 'pc', x: 90, y: 240 }, { id: 'sw', label: 'SW1', type: 'router', x: 340, y: 160 }],
    links: [['u1', 'sw'], ['u2', 'sw']],
    start: { nodes: ['sw'], links: [] },
    steps: [
    { goal: 'پورت‌های بی‌استفاده (ether4 و ether5) را خاموش کنید.', hint: '/interface ethernet set ether4 disabled=yes', expect: 'interface ethernet set ether4 .*disabled=yes', say: 'پورت خالی بسته شد.', win: { nodes: [], links: [] }, wrong: [{ re: 'disabled=no', msg: 'باید disabled=yes باشد.' }] },
    { goal: 'Port Isolation را روی پورت‌های کاربر روشن کنید تا همدیگر را نبینند.', hint: '/interface bridge port set [find interface=ether2] horizon=1', expect: 'interface bridge port set \\[find .*interface=ether2\\].*horizon=1', say: 'کاربران نمی‌توانند ترافیک همدیگر را ببینند.', win: { nodes: ['u1', 'u2'], links: [['u1', 'sw'], ['u2', 'sw']] } },
    { goal: 'BPDU Guard را روی پورت‌های کاربر روشن کنید.', hint: '/interface bridge port set [find interface=ether2] bpdu-guard=yes', expect: 'interface bridge port set \\[find .*interface=ether2\\].*bpdu-guard=yes', say: 'اگر مهاجم BPDU بفرستد، پورت بسته می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'وضعیت پورت‌های bridge را ببینید.', hint: '/interface bridge port print', expect: 'interface bridge port print', say: 'پورت‌ها امن شدند. 🔒', win: { nodes: [], links: [] } }
    ] },

  { order: 228, slug: 'attack-wireless-hardening', icon: '📶', title: 'امن‌سازی وای‌فای: مقابله با Deauth و Evil Twin',
    story: 'مهاجم با Deauth کاربران را قطع می‌کند تا Handshake بگیرد. با PMF و خاموش کردن WPS جلویش را می‌گیرید.',
    nodes: [{ id: 'c', label: 'کاربر', type: 'pc', x: 90, y: 150 }, { id: 'ap', label: 'AP', type: 'router', x: 330, y: 150 }, { id: 'a', label: 'مهاجم', type: 'pc', x: 580, y: 150 }],
    links: [['c', 'ap'], ['a', 'ap']],
    start: { nodes: ['ap'], links: [] },
    steps: [
    { goal: 'پروفایل امنیتی وای‌فای را ببینید.', hint: '/interface wireless security-profiles print', expect: 'interface wireless security-profiles print', say: 'پروفایل فعلی را می‌بینیم. 📶', win: { nodes: [], links: [] } },
    { goal: 'Management Protection (PMF) را اجباری کنید تا Deauth جعلی رد شود.', hint: '/interface wireless security-profiles set default management-protection=required', expect: 'interface wireless security-profiles set default .*management-protection=required', say: 'پیام‌های مدیریتی حالا احراز می‌شوند.', win: { nodes: [], links: [] }, wrong: [{ re: 'management-protection=disabled', msg: 'باید required باشد.' }] },
    { goal: 'WPS را خاموش کنید.', hint: '/interface wireless set wlan1 wps-mode=disabled', expect: 'interface wireless set wlan1 .*wps-mode=disabled', say: 'حمله‌ی PIN روی WPS بسته شد.', win: { nodes: ['a'], links: [['a', 'ap']] } },
    { goal: 'وضعیت اینترفیس وای‌فای را ببینید.', hint: '/interface wireless print', expect: 'interface wireless print', say: 'وای‌فای در برابر Deauth و Evil Twin مقاوم شد. 📶', win: { nodes: [], links: [] } }
    ] },

  { order: 229, slug: 'attack-log-monitoring', icon: '📊', title: 'امن‌سازی: لاگ، هشدار و کشف حمله',
    story: 'بدون لاگ، حمله را نمی‌بینید. لاگ را به سرور می‌فرستید و برای قطع‌شدن ارتباط هشدار می‌گذارید.',
    nodes: [{ id: 'a', label: 'مهاجم', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'روتر', type: 'router', x: 330, y: 150 }, { id: 's', label: 'سرور Syslog', type: 'router', x: 580, y: 150 }],
    links: [['a', 'r'], ['r', 's']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { goal: 'لاگ را به سرور 10.0.0.50 بفرستید.', hint: '/system logging add topics=firewall action=remote remote=10.0.0.50', expect: 'system logging add .*topics=firewall.*action=remote.*remote=10\\.0\\.0\\.50', say: 'لاگ‌های فایروال بیرون از روتر ذخیره می‌شوند.', win: { nodes: ['s'], links: [['r', 's']] }, wrong: [{ re: 'action=memory', msg: 'برای ارسال به سرور باید action=remote باشد.' }] },
    { goal: 'پیام‌های حمله را در لاگ ببینید.', hint: '/log print where topics~"firewall"', expect: 'log print where topics~"firewall"', say: 'تلاش‌های ورود ناموفق در لاگ دیده می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'با netwatch آپ‌تایم gateway را پایش کنید.', hint: '/tool netwatch add host=10.0.0.1 interval=30s', expect: 'tool netwatch add .*host=10\\.0\\.0\\.1.*interval=30s', say: 'اگر gateway قطع شود، هشدار می‌گیرید. 📊', win: { nodes: [], links: [] } },
    { goal: 'لیست مانیتور را ببینید.', hint: '/tool netwatch print', expect: 'tool netwatch print', say: 'پایش فعال شد.', win: { nodes: [], links: [] } }
    ] }
];
