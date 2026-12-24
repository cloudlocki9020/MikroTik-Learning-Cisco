// ماموریت‌های تکمیلی مسیرهای حرفه‌ای میکروتیک (دور دوم): MTCWE، MTCSE، MTCTCE و MTCUME
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const W0 = { nodes: [], links: [] };
const st = (goal, hint, expect, say, win = W0, wrong) => ({ goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });

module.exports = [
// ===== MTCWE =====
{ order: 176, slug: 'wireless-station-bridge', icon: '🔗', title: 'MTCWE: کلاینت وایرلس و پل به LAN', story: 'رادیوی شعبه باید به AP مرکزی وصل شود و دستگاه‌های LAN شعبه را به همان شبکه ببرد. station + bridge.',
  nodes: [N('ap', 'AP مرکزی', 'router', 90, 150), N('st', 'Station', 'router', 340, 150), N('lan', 'LAN شعبه', 'pc', 560, 150)],
  links: [['ap', 'st'], ['st', 'lan']], start: { nodes: ['st'], links: [] },
  steps: [
    st('رادیو را station کنید: SSID=MikroLAN و امنیت lan-sec', '/interface wireless set wlan1 mode=station ssid=MikroLAN security-profile=lan-sec', 'interface wireless set wlan1 .*mode=station.*ssid=MikroLAN.*security-profile=lan-sec', 'رادیو مثل یک کلاینت به AP وصل می‌شود.', W0, [w('mode=ap-bridge', 'این رادیو باید station باشد.')]),
    st('یک bridge به نام br-wifi بسازید.', '/interface bridge add name=br-wifi', 'interface bridge add .*name=br-wifi', 'bridge برای پل زدن آماده شد.'),
    st('wlan1 را به br-wifi اضافه کنید.', '/interface bridge port add bridge=br-wifi interface=wlan1', 'interface bridge port add .*bridge=br-wifi.*interface=wlan1', 'وایرلس عضو bridge شد.', { nodes: ['ap'], links: [['ap', 'st']] }),
    st('ether2 را هم به br-wifi اضافه کنید.', '/interface bridge port add bridge=br-wifi interface=ether2', 'interface bridge port add .*bridge=br-wifi.*interface=ether2', 'پورت LAN هم عضو bridge شد.', { nodes: ['lan'], links: [['st', 'lan']] }),
    st('آدرس IP را روی bridge بگذارید: 192.168.20.2/24', '/ip address add address=192.168.20.2/24 interface=br-wifi', 'ip address add .*address=192\\.168\\.20\\.2/24.*interface=br-wifi', 'IP روی bridge نشست، نه روی wlan1.'),
    st('جدول MACهای bridge را ببینید.', '/interface bridge host print', 'interface bridge host print', 'دستگاه‌های LAN شعبه از لینک وایرلس رد می‌شوند. 🔗')
  ] },

{ order: 177, slug: 'wireless-roam-channel', icon: '📡', title: 'MTCWE: کانال و توان برای رومینگ', story: 'دو AP نزدیک هم نباید هم‌کانال باشند و توان زیاد باعث چسبیدن کلاینت می‌شود. کانال و توان را تنظیم می‌کنید.',
  nodes: [N('c', 'لپ‌تاپ', 'pc', 70, 150), N('ap1', 'AP-1', 'router', 280, 70), N('ap2', 'AP-2', 'router', 280, 240)],
  links: [['c', 'ap1'], ['c', 'ap2']], start: { nodes: ['ap1', 'ap2'], links: [] },
  steps: [
    st('AP اول را روی کانال 1 (2412MHz) با پهنای 20MHz بگذارید.', '/interface wireless set wlan1 channel-width=20mhz frequency=2412', 'interface wireless set wlan1 .*channel-width=20mhz.*frequency=2412', 'AP-1 روی کانال 1 نشست.', W0, [w('frequency=2437', 'کانال 1 همان 2412MHz است، نه 2437.')]),
    st('AP دوم را روی کانال 6 (2437MHz) بگذارید.', '/interface wireless set wlan1 frequency=2437', 'interface wireless set wlan1 .*frequency=2437', 'دو AP دیگر هم‌کانال نیستند.'),
    st('توان ارسال AP اول را 17dBm کنید.', '/interface wireless set wlan1 tx-power=17', 'interface wireless set wlan1 .*tx-power=17', 'توان متعادل شد تا کلاینت دور بچسبد.', { nodes: ['c'], links: [['c', 'ap1']] }),
    st('وضعیت لینک و سیگنال کلاینت را ببینید.', '/interface wireless registration-table print', 'interface wireless registration-table print', 'سیگنال بین -60 و -70dBm ایده‌آل است. 📡')
  ] },

// ===== MTCSE =====
{ order: 178, slug: 'security-firewall-order', icon: '🧱', title: 'MTCSE: ترتیب قانون‌های فایروال', story: 'اولین تطابق برنده است: اگر drop را قبل از allow بگذارید، حتی مدیر هم قفل می‌شود. ترتیب درست را می‌سازید.',
  nodes: [N('w', 'اینترنت', 'cloud', 80, 150), N('r', 'روتر', 'router', 330, 150), N('m', 'مدیر', 'pc', 560, 150)],
  links: [['w', 'r'], ['r', 'm']], start: { nodes: ['r'], links: [] },
  steps: [
    st('قانون اجازه‌ی اتصال‌های established و related را در chain=input بسازید.', '/ip firewall filter add chain=input connection-state=established,related action=accept', 'ip firewall filter add .*chain=input.*connection-state=established,related.*action=accept', 'جواب اتصال‌های خودمان عبور می‌کند.'),
    st('بسته‌های invalid را در chain=input دور بریزید.', '/ip firewall filter add chain=input connection-state=invalid action=drop', 'ip firewall filter add .*chain=input.*connection-state=invalid.*action=drop', 'بسته‌های نامعتبر حذف شدند.'),
    st('اجازه‌ی ICMP را بدهید تا ping کار کند.', '/ip firewall filter add chain=input protocol=icmp action=accept', 'ip firewall filter add .*chain=input.*protocol=icmp.*action=accept', 'ping پاسخ می‌دهد.'),
    st('در انتهای زنجیره ترافیک WAN را drop کنید.', '/ip firewall filter add chain=input in-interface=ether1 action=drop', 'ip firewall filter add .*chain=input.*in-interface=ether1.*action=drop', 'هر چیز دیگری از WAN بسته شد.', { nodes: ['w'], links: [['w', 'r']] }),
    st('شمارنده‌های قانون‌ها را ببینید.', '/ip firewall filter print stats', 'ip firewall filter print', 'شمارنده‌ی قانون drop باید بالا رفته باشد. 🧱')
  ] },

{ order: 179, slug: 'security-address-list-mgmt', icon: '📋', title: 'MTCSE: لیست آدرس مدیریت', story: 'به‌جای تکرار آدرس در چند قانون، یک address-list می‌سازید و قوانین را به آن وصل می‌کنید.',
  nodes: [N('w', 'اینترنت', 'cloud', 80, 150), N('r', 'روتر', 'router', 330, 150), N('m', 'مدیر', 'pc', 560, 150)],
  links: [['w', 'r'], ['r', 'm']], start: { nodes: ['r'], links: [] },
  steps: [
    st('شبکه‌ی مدیریت 192.168.10.0/24 را در لیست mgmt بگذارید.', '/ip firewall address-list add list=mgmt address=192.168.10.0/24', 'ip firewall address-list add .*list=mgmt.*address=192\\.168\\.10\\.0/24', 'شبکه‌ی مدیر در لیست ثبت شد.', W0, [w('address-list add .*list=(?!mgmt)', 'نام لیست باید mgmt باشد.')]),
    st('یک IP مدیر دیگر را هم به همان لیست اضافه کنید: 203.0.113.9', '/ip firewall address-list add list=mgmt address=203.0.113.9', 'ip firewall address-list add .*list=mgmt.*address=203\\.0\\.113\\.9', 'مدیر دورکار هم به لیست آمد.'),
    st('در chain=input به ترافیک این لیست اجازه بدهید.', '/ip firewall filter add chain=input src-address-list=mgmt action=accept', 'ip firewall filter add .*chain=input.*src-address-list=mgmt.*action=accept', 'فقط اعضای لیست به روتر دسترسی دارند.', { nodes: ['m'], links: [['r', 'm']] }),
    st('لیست را ببینید.', '/ip firewall address-list print', 'ip firewall address-list print', 'یک لیست، چند قانون. 📋')
  ] },

{ order: 180, slug: 'security-wireguard-peer', icon: '🔐', title: 'MTCSE: تونل امن WireGuard با allowed-address', story: 'کاربر دورکار باید فقط به یک سرور داخلی برسد. تونل WireGuard می‌سازید و دسترسی را محدود می‌کنید.',
  nodes: [N('c', 'کاربر دورکار', 'pc', 80, 150), N('w', 'اینترنت', 'cloud', 300, 150), N('r', 'روتر شرکت', 'router', 540, 150)],
  links: [['c', 'w'], ['w', 'r']], start: { nodes: ['r'], links: [] },
  steps: [
    st('اینترفیس WireGuard به نام wg0 روی پورت 13231 بسازید.', '/interface wireguard add name=wg0 listen-port=13231 private-key="ROUTER-PRIVATE-KEY"', 'interface wireguard add .*name=wg0.*listen-port=13231.*private-key=.*ROUTER-PRIVATE-KEY', 'تونل WireGuard ساخته شد.'),
    st('آدرس 10.10.10.1/24 را به wg0 بدهید.', '/ip address add address=10.10.10.1/24 interface=wg0', 'ip address add .*address=10\\.10\\.10\\.1/24.*interface=wg0', 'روتر در تونل آدرس گرفت.'),
    st('peer کاربر را با allowed-address=10.10.10.2/32 اضافه کنید.', '/interface wireguard peers add interface=wg0 public-key="CLIENT-PUBLIC-KEY" allowed-address=10.10.10.2/32', 'interface wireguard peers add .*interface=wg0.*public-key=.*allowed-address=10\\.10\\.10\\.2/32', 'فقط همین یک آدرس از کاربر پذیرفته می‌شود.', W0, [w('allowed-address=0\\.0\\.0\\.0/0', 'allowed-address را به آدرس دقیق کاربر محدود کنید.')]),
    st('فقط دسترسی کاربر به سرور 192.168.10.20 را در forward اجازه بدهید.', '/ip firewall filter add chain=forward src-address=10.10.10.2 dst-address=192.168.10.20 action=accept', 'ip firewall filter add .*chain=forward.*src-address=10\\.10\\.10\\.2.*dst-address=192\\.168\\.10\\.20.*action=accept', 'کاربر فقط سرور داخلی را می‌بیند.', { nodes: ['c'], links: [['c', 'w']] }),
    st('همسایه‌های WireGuard را ببینید.', '/interface wireguard peers print', 'interface wireguard peers print', 'تونل امن آماده است. 🔐')
  ] },

// ===== MTCTCE =====
{ order: 181, slug: 'tce-pcc-balance', icon: '⚖️', title: 'MTCTCE: توزیع بار دو ISP با PCC', story: 'دو لینک اینترنت دارید. با PCC هر اتصال جدید به یکی از دو لینک می‌رود و با routing-mark مسیرش مشخص می‌شود.',
  nodes: [N('u', 'کاربران', 'pc', 80, 160), N('r', 'روتر', 'router', 330, 160), N('i1', 'ISP-1', 'cloud', 560, 80), N('i2', 'ISP-2', 'cloud', 560, 240)],
  links: [['u', 'r'], ['r', 'i1'], ['r', 'i2']], start: { nodes: ['u', 'r'], links: [['u', 'r']] },
  steps: [
    st('قانون PCC اول: اتصال‌های LAN را با per-connection-classifier=both-addresses:2/0 علامت isp1-conn بزنید.', '/ip firewall mangle add chain=prerouting in-interface=bridge per-connection-classifier=both-addresses:2/0 action=mark-connection new-connection-mark=isp1-conn', 'ip firewall mangle add .*chain=prerouting.*in-interface=bridge.*per-connection-classifier=both-addresses:2/0.*action=mark-connection.*new-connection-mark=isp1-conn', 'نیمی از اتصال‌ها به لینک اول.', W0, [w('new-connection-mark=isp2-conn', 'برای نیمه‌ی اول باید isp1-conn باشد.')]),
    st('قانون دوم: نیمه‌ی دیگر با 2/1 علامت isp2-conn.', '/ip firewall mangle add chain=prerouting in-interface=bridge per-connection-classifier=both-addresses:2/1 action=mark-connection new-connection-mark=isp2-conn', 'ip firewall mangle add .*chain=prerouting.*in-interface=bridge.*per-connection-classifier=both-addresses:2/1.*action=mark-connection.*new-connection-mark=isp2-conn', 'نیمی دیگر به لینک دوم.'),
    st('برای isp1-conn یک routing-mark بسازید: to-isp1', '/ip firewall mangle add chain=prerouting connection-mark=isp1-conn action=mark-routing new-routing-mark=to-isp1', 'ip firewall mangle add .*chain=prerouting.*connection-mark=isp1-conn.*action=mark-routing.*new-routing-mark=to-isp1', 'علامت مسیر ساخته شد.', { nodes: ['i1'], links: [['r', 'i1']] }),
    st('مسیر پیش‌فرض با routing-mark=to-isp1 و gateway=192.168.1.1 بسازید.', '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 routing-mark=to-isp1', 'ip route add .*dst-address=0\\.0\\.0\\.0/0.*gateway=192\\.168\\.1\\.1.*routing-mark=to-isp1', 'این ترافیک از لینک ISP-1 بیرون می‌رود.'),
    st('برای لینک دوم هم masquerade جدا بسازید (out-interface=ether2).', '/ip firewall nat add chain=srcnat out-interface=ether2 action=masquerade', 'ip firewall nat add .*chain=srcnat.*out-interface=ether2.*action=masquerade', 'NAT لینک دوم تنظیم شد.', { nodes: ['i2'], links: [['r', 'i2']] }),
    st('اتصال‌های فعال را ببینید.', '/ip firewall connection print', 'ip firewall connection print', 'هر دو لینک در حال استفاده‌اند. ⚖️')
  ] },

{ order: 182, slug: 'tce-simple-queue-time', icon: '⏱️', title: 'MTCTCE: محدودیت ساعتی با Queue Simple', story: 'سرعت کاربران در ساعات کاری کم و در شب آزاد باشد. با queue simple و پارامتر time این را می‌سازید.',
  nodes: [N('u', 'کاربران', 'pc', 80, 80), N('v', 'کاربر VIP', 'pc', 80, 240), N('r', 'روتر', 'router', 330, 160), N('w', 'اینترنت', 'cloud', 560, 160)],
  links: [['u', 'r'], ['v', 'r'], ['r', 'w']], start: { nodes: ['r'], links: [] },
  steps: [
    st('یک صف ساده بسازید: نام limit-u، هدف 192.168.10.50/32 و max-limit=2M/2M', '/queue simple add name=limit-u target=192.168.10.50/32 max-limit=2M/2M', 'queue simple add .*name=limit-u.*target=192\\.168\\.10\\.50/32.*max-limit=2M/2M', 'سرعت این کاربر به ۲ مگ محدود شد.', W0, [w('max-limit=(?!2M/2M)', 'محدودیت باید 2M/2M باشد.')]),
    st('یک صف ساعتی برای ساعات کاری بسازید: نام work-hours با time=8h-18h,mon,tue,wed,thu,fri', '/queue simple add name=work-hours target=192.168.10.0/24 max-limit=4M/1M time=8h-18h,mon,tue,wed,thu,fri', 'queue simple add .*name=work-hours.*time=8h-18h', 'این صف فقط در ساعات کاری فعال است.', { nodes: ['u'], links: [['u', 'r']] }),
    st('برای کاربر VIP یک صف با limit-at تضمینی بسازید: نام vip با limit-at=5M/5M', '/queue simple add name=vip target=192.168.10.9/32 limit-at=5M/5M max-limit=10M/10M', 'queue simple add .*name=vip.*limit-at=5M/5M', 'VIP حداقل سرعت تضمینی دارد.', { nodes: ['v'], links: [['v', 'r']] }),
    st('آمار صف‌ها را ببینید.', '/queue simple print stats', 'queue simple print', 'صف‌ها فعال‌اند و ترافیک می‌شمارند. ⏱️')
  ] },

// ===== MTCUME =====
{ order: 183, slug: 'ume-hotspot-profile', icon: '🏷️', title: 'MTCUME: پروفایل Hotspot با محدودیت سرعت و نشست', story: 'برای مهمان‌های هتل پروفایل می‌سازید: سرعت ۲ مگ، نشست یک‌ساعته و فقط یک دستگاه هم‌زمان.',
  nodes: [N('g', 'مهمان', 'pc', 80, 150), N('r', 'روتر (Hotspot)', 'router', 330, 150), N('i', 'اینترنت', 'cloud', 560, 150)],
  links: [['g', 'r'], ['r', 'i']], start: { nodes: ['r'], links: [] },
  steps: [
    st('پروفایل Hotspot بسازید: نام guest-1h، rate-limit=2M/2M و session-timeout=1h', '/ip hotspot profile add name=guest-1h rate-limit=2M/2M session-timeout=1h', 'ip hotspot profile add .*name=guest-1h.*rate-limit=2M/2M.*session-timeout=1h', 'پروفایل مهمان ساخته شد.', W0, [w('name=(?!guest-1h)', 'نام پروفایل باید guest-1h باشد.')]),
    st('در همان پروفایل shared-users را 1 بگذارید.', '/ip hotspot profile set guest-1h shared-users=1', 'ip hotspot profile set guest-1h .*shared-users=1', 'هر مهمان فقط با یک دستگاه وصل می‌شود.'),
    st('یک کاربر با نام guest1 و رمز Guest1234 و همین پروفایل بسازید.', '/ip hotspot user add name=guest1 password=Guest1234 profile=guest-1h', 'ip hotspot user add .*name=guest1.*password=Guest1234.*profile=guest-1h', 'حساب مهمان آماده است.', { nodes: ['g'], links: [['g', 'r']] }),
    st('نشست‌های فعال Hotspot را ببینید.', '/ip hotspot active print', 'ip hotspot active print', 'مهمان با محدودیت ۲ مگ و یک ساعت وصل شد. 🏷️', { nodes: ['i'], links: [['r', 'i']] })
  ] },

{ order: 184, slug: 'ume-pppoe-profiles', icon: '📶', title: 'MTCUME: پروفایل‌های PPPoE و محدودیت ترافیک', story: 'مشترکین PPPoE باید پروفایل با نرخ مشخص و حجم مصرفی داشته باشند. پروفایل و secret را می‌سازید.',
  nodes: [N('c1', 'مشترک ۱', 'pc', 70, 80), N('c2', 'مشترک ۲', 'pc', 70, 240), N('r', 'روتر ISP', 'router', 330, 160), N('i', 'اینترنت', 'cloud', 560, 160)],
  links: [['c1', 'r'], ['c2', 'r'], ['r', 'i']], start: { nodes: ['r'], links: [] },
  steps: [
    st('پروفایل PPP با نام ppp-5M و rate-limit=5M/5M بسازید.', '/ppp profile add name=ppp-5M rate-limit=5M/5M local-address=10.30.0.1 remote-address=pppoe-pool', 'ppp profile add .*name=ppp-5M.*rate-limit=5M/5M', 'پروفایل مشترکین ۵ مگی ساخته شد.'),
    st('یک secret بسازید: نام sub1 با رمز Sub1Pass و پروفایل ppp-5M', '/ppp secret add name=sub1 password=Sub1Pass profile=ppp-5M service=pppoe', 'ppp secret add .*name=sub1.*password=Sub1Pass.*profile=ppp-5M.*service=pppoe', 'مشترک اول ثبت شد.', { nodes: ['c1'], links: [['c1', 'r']] }),
    st('یک secret دیگر با پروفایل ارزان‌تر: نام sub2 و پروفایل ppp-2M', '/ppp secret add name=sub2 password=Sub2Pass profile=ppp-2M service=pppoe', 'ppp secret add .*name=sub2.*profile=ppp-2M.*service=pppoe', 'مشترک دوم با سرعت کمتر ثبت شد.', { nodes: ['c2'], links: [['c2', 'r']] }),
    st('پروفایل‌ها را ببینید تا rate-limit را تأیید کنید.', '/ppp profile print', 'ppp profile print', 'هر مشترک پروفایل خودش را دارد. 📶', { nodes: ['i'], links: [['r', 'i']] })
  ] }
];
