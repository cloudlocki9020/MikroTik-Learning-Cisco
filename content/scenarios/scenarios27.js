// ماموریت‌های تکمیلی میکروتیک برای مسیرهای حرفه‌ای: MTCWE، MTCSE، MTCTCE، MTCUME و MTCEWE
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const W0 = { nodes: [], links: [] };
const st = (goal, hint, expect, say, win = W0, wrong) => ({ goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });

module.exports = [
// ===== MTCWE =====
{ order: 165, slug: 'wireless-ap-secure', icon: '📶', title: 'MTCWE: Access Point با WPA2', story: 'یک AP میکروتیک باید سرویس بدهد: SSID، باند، کانال و رمز WPA2. بعد کلاینت‌ها را در جدول ثبت ببینید.',
  nodes: [N('pc', 'لپ‌تاپ', 'pc', 80, 150), N('ap', 'AP', 'router', 320, 150), N('isp', 'اینترنت', 'cloud', 555, 150)],
  links: [['pc', 'ap'], ['ap', 'isp']], start: { nodes: ['ap'], links: [] },
  steps: [
    st('اینترفیس wlan1 را در حالت ap-bridge با SSID=MikroLAN و کانال 2412 روشن کنید.', '/interface wireless set wlan1 mode=ap-bridge band=2ghz-b/g/n frequency=2412 ssid=MikroLAN disabled=no', 'interface wireless set wlan1 .*mode=ap-bridge.*band=2ghz-b/g/n.*frequency=2412.*ssid=MikroLAN', 'AP آماده‌ی پخش SSID است.', W0, [w('mode=station', 'برای سرویس‌دهی باید mode=ap-bridge باشد.')]),
    st('یک پروفایل امنیتی WPA2 بسازید: نام lan-sec و رمز Heslo12345', '/interface wireless security-profiles add name=lan-sec mode=dynamic-keys authentication-types=wpa2-psk wpa2-pre-shared-key=Heslo12345', 'security-profiles add .*name=lan-sec.*authentication-types=wpa2-psk.*wpa2-pre-shared-key=Heslo12345', 'رمز وایرلس تنظیم شد.'),
    st('پروفایل امنیتی را روی wlan1 اعمال کنید.', '/interface wireless set wlan1 security-profile=lan-sec', 'interface wireless set wlan1 .*security-profile=lan-sec', 'فقط کسانی که رمز دارند وصل می‌شوند.', { nodes: ['pc'], links: [['pc', 'ap']] }),
    st('جدول ثبت کلاینت‌ها را ببینید.', '/interface wireless registration-table print', 'interface wireless registration-table print', 'کلاینت با سیگنال قوی وصل شد. 📶')
  ] },

{ order: 166, slug: 'wireless-ptp-link', icon: '🛰️', title: 'MTCWE: لینک نقطه‌به‌نقطه با NV2', story: 'دو ساختمان را با وایرلس وصل می‌کنید: یک سر AP، یک سر Station، و NV2 روی هر دو سر.',
  nodes: [N('a', 'ساختمان الف', 'router', 100, 150), N('b', 'ساختمان ب', 'router', 460, 150)],
  links: [['a', 'b']], start: { nodes: ['a', 'b'], links: [] },
  steps: [
    st('سمت الف را ap-bridge با SSID=PTP-LINK کنید.', '/interface wireless set wlan1 mode=ap-bridge ssid=PTP-LINK', 'interface wireless set wlan1 .*mode=ap-bridge.*ssid=PTP-LINK', 'یک سر لینک آماده است.'),
    st('سمت ب را station با همان SSID کنید.', '/interface wireless set wlan1 mode=station ssid=PTP-LINK', 'interface wireless set wlan1 .*mode=station.*ssid=PTP-LINK', 'دو سر لینک هم‌نام شدند.', W0, [w('mode=ap-bridge', 'سمت مقابل باید station باشد.')]),
    st('روی هر دو سر NV2 را فعال کنید (nv2-cell-radius=10).', '/interface wireless set wlan1 nv2-enabled=yes nv2-cell-radius=10', 'interface wireless set wlan1 .*nv2-enabled=yes.*nv2-cell-radius=10', 'لینک با پروتکل NV2 کار می‌کند.'),
    st('کیفیت لینک را با monitor ببینید.', '/interface wireless monitor wlan1 once', 'interface wireless monitor wlan1', 'ccq باید نزدیک ۱۰۰٪ باشد. 🛰️')
  ] },

{ order: 167, slug: 'wireless-capsman', icon: '🎛️', title: 'MTCWE: مدیریت متمرکز APها با CAPsMAN', story: 'سه AP دارید. با CAPsMAN یک کنترلر می‌سازید، پروفایل مرکزی می‌دهید و APها را به آن وصل می‌کنید.',
  nodes: [N('cap', 'CAPsMAN', 'router', 320, 70), N('ap1', 'AP-1', 'router', 100, 250), N('ap2', 'AP-2', 'router', 320, 250), N('ap3', 'AP-3', 'router', 540, 250)],
  links: [['cap', 'ap1'], ['cap', 'ap2'], ['cap', 'ap3']], start: { nodes: ['cap'], links: [] },
  steps: [
    st('CAPsMAN را روی اینترفیس wlan1 روشن کنید.', '/interface wireless cap set enabled=yes interfaces=wlan1 discovery=on', 'interface wireless cap set .*enabled=yes.*interfaces=wlan1.*discovery=on', 'کنترلر آماده‌ی پذیرش APهاست.', W0, [w('enabled=no', 'CAPsMAN باید روشن باشد.')]),
    st('یک پروفایل امنیتی مرکزی بسازید: cap-sec با WPA2.', '/interface wireless security-profiles add name=cap-sec authentication-types=wpa2-psk wpa2-pre-shared-key=Heslo12345', 'security-profiles add .*name=cap-sec.*wpa2-psk', 'رمز مرکزی ساخته شد.'),
    st('پیکربندی مرکزی را بسازید: نام cap-cfg، SSID=MikroLAN و امنیت cap-sec.', '/caps-man configuration add name=cap-cfg ssid=MikroLAN security=cap-sec channel=2412', 'caps-man configuration add .*name=cap-cfg.*ssid=MikroLAN.*security=cap-sec.*channel=2412', 'APها این تنظیمات را می‌گیرند.', { nodes: ['ap1'], links: [['cap', 'ap1']] }),
    st('پروفایل provisioning را به cap-cfg وصل کنید.', '/caps-man provisioning add action=create-dynamic-enabled master-configuration=cap-cfg', 'caps-man provisioning add .*action=create-dynamic-enabled.*master-configuration=cap-cfg', 'هر AP جدید خودکار پیکربندی می‌شود.', { nodes: ['ap2'], links: [['cap', 'ap2']] }),
    st('APهای وصل‌شده و کلاینت‌ها را ببینید.', '/caps-man registration-table print', 'caps-man registration-table print', 'همه‌ی APها زیر یک مدیریت. 🎛️')
  ] },

// ===== MTCSE =====
{ order: 168, slug: 'security-hardening-services', icon: '🛡️', title: 'MTCSE: بستن سرویس‌ها و محدود کردن مدیریت', story: 'روتر مرزی نباید همه‌ی سرویس‌ها را به اینترنت باز بگذارد. سرویس‌های اضافه را خاموش و مدیریت را محدود می‌کنید.',
  nodes: [N('w', 'اینترنت', 'cloud', 80, 150), N('r', 'روتر مرزی', 'router', 320, 150), N('a', 'مدیر', 'pc', 560, 150)],
  links: [['w', 'r'], ['r', 'a']], start: { nodes: ['r'], links: [] },
  steps: [
    st('سرویس‌های telnet، ftp، www و api را خاموش کنید.', '/ip service disable telnet,ftp,www,api', 'ip service disable .*telnet.*ftp', 'چهار سرویس خطرناک بسته شد.', W0, [w('ip service set .*disabled=no', 'برای بستن باید disable بزنید.')]),
    st('دسترسی SSH را به شبکه‌ی مدیریت 192.168.10.0/24 محدود کنید.', '/ip service set ssh address=192.168.10.0/24', 'ip service set ssh .*address=192\\.168\\.10\\.0/24', 'فقط مدیر داخلی می‌تواند SSH بزند.'),
    st('سرویس discovery را روی LAN محدود کنید.', '/ip neighbor discovery-settings set discover-interface-list=LAN', 'neighbor discovery-settings set .*discover-interface-list=LAN', 'روتر از بیرون دیده نمی‌شود.'),
    st('یک کاربر پشتیبان با گروه read بسازید: نام noc با رمز StrongPass!123', '/user add name=noc group=read password=StrongPass!123', 'user add .*name=noc.*group=read', 'کاربر پشتیبان فقط می‌خواند.', { nodes: ['a'], links: [['r', 'a']] }),
    st('وضعیت سرویس‌ها را ببینید.', '/ip service print', 'ip service print', 'فقط سرویس‌های لازم باز است. 🛡️')
  ] },

{ order: 169, slug: 'security-arp-hardening', icon: '🧷', title: 'MTCSE: مقابله با ARP Spoofing', story: 'یک مهاجم ARP جعلی می‌فرستد تا خودش را Gateway جا بزند. با ARP ایستا و reply-only جلویش را می‌گیرید.',
  nodes: [N('atk', 'مهاجم', 'pc', 80, 80), N('vic', 'قربانی', 'pc', 80, 240), N('sw', 'سوئیچ', 'router', 320, 160), N('gw', 'Gateway', 'router', 550, 160)],
  links: [['atk', 'sw'], ['vic', 'sw'], ['sw', 'gw']], start: { nodes: ['sw', 'gw'], links: [['sw', 'gw']] },
  steps: [
    st('یک رکورد ARP ایستا برای Gateway بسازید: 192.168.10.1 با MAC AA:BB:CC:DD:EE:01 روی bridge', '/ip arp add address=192.168.10.1 mac-address=AA:BB:CC:DD:EE:01 interface=bridge', 'ip arp add .*address=192\\.168\\.10\\.1.*mac-address=AA:BB:CC:DD:EE:01.*interface=bridge', 'MAC واقعی Gateway قفل شد.', W0, [w('ip arp add .*address=192\\.168\.10\.2', 'آدرس Gateway باید 192.168.10.1 باشد.')]),
    st('روی bridge حالت ARP را reply-only کنید.', '/interface bridge set bridge arp=reply-only', 'interface bridge set bridge .*arp=reply-only', 'روتر فقط به ARPهای ثبت‌شده جواب می‌دهد.', { nodes: ['vic'], links: [['vic', 'sw']] }),
    st('جدول ARP را ببینید تا رکورد ایستا را تأیید کنید.', '/ip arp print', 'ip arp print', 'مهاجم دیگر نمی‌تواند Gateway را جعل کند. 🧷'),
    st('قانون bridge filter برای دور ریختن ARP مشکوک بسازید.', '/interface bridge filter add chain=input mac-protocol=arp action=accept', 'interface bridge filter add .*chain=input.*mac-protocol=arp', 'ترافیک ARP در سطح bridge کنترل شد.')
  ] },

{ order: 170, slug: 'security-dhcp-rogue', icon: '🚨', title: 'MTCSE: جلوگیری از DHCP جعلی', story: 'کسی روی شبکه سرور DHCP جعلی راه انداخته. با محدود کردن پورت‌ها و تنظیم درست سرور DHCP جلویش را می‌گیرید.',
  nodes: [N('rogue', 'DHCP جعلی', 'pc', 80, 80), N('c', 'کلاینت', 'pc', 80, 240), N('sw', 'سوئیچ', 'router', 320, 160), N('srv', 'DHCP واقعی', 'router', 550, 160)],
  links: [['rogue', 'sw'], ['c', 'sw'], ['sw', 'srv']], start: { nodes: ['sw'], links: [] },
  steps: [
    st('در سرور DHCP گزینه‌ی add-arp را روشن کنید تا ARP کلاینت‌ها هم ثبت شود.', '/ip dhcp-server set dhcp-lan add-arp=yes', 'ip dhcp-server set .*add-arp=yes', 'ARP کلاینت‌ها با جدول DHCP هم‌گام شد.', W0, [w('add-arp=no', 'برای این کار باید add-arp=yes باشد.')]),
    st('یک قانون bridge filter بسازید که درخواست DHCP (UDP 67) از پورت غیرمجاز را دور بریزد.', '/interface bridge filter add chain=input ip-protocol=udp dst-port=67 action=drop', 'interface bridge filter add .*chain=input.*ip-protocol=udp.*dst-port=67.*action=drop', 'درخواست DHCP از پورت مشکوک رد می‌شود.', { nodes: ['rogue'], links: [['rogue', 'sw']] }),
    st('پورت سرور DHCP واقعی را مستثنی کنید (action=accept قبل از drop).', '/interface bridge filter add chain=input in-interface=ether5 ip-protocol=udp dst-port=67 action=accept', 'interface bridge filter add .*chain=input.*in-interface=ether5.*ip-protocol=udp.*dst-port=67.*action=accept', 'سرور واقعی آزاد است.', { nodes: ['srv'], links: [['sw', 'srv']] }),
    st('قانون‌ها را ببینید.', '/interface bridge filter print', 'interface bridge filter print', 'کلاینت‌ها فقط از سرور واقعی آدرس می‌گیرند. 🚨')
  ] },

// ===== MTCTCE =====
{ order: 171, slug: 'tce-mangle-marks', icon: '🏷️', title: 'MTCTCE: علامت‌گذاری ترافیک با Mangle', story: 'برای QoS و policy routing باید ترافیک را علامت بزنید. اول connection-mark بعد packet-mark.',
  nodes: [N('u', 'کاربران', 'pc', 80, 80), N('r', 'روتر', 'router', 320, 160), N('w', 'اینترنت', 'cloud', 560, 160), N('vo', 'سرور VoIP', 'cloud', 320, 330)],
  links: [['u', 'r'], ['r', 'w'], ['r', 'vo']], start: { nodes: ['u', 'r'], links: [['u', 'r']] },
  steps: [
    st('ترافیک LAN را در chain=prerouting با connection-mark=lan-conn علامت بزنید.', '/ip firewall mangle add chain=prerouting src-address=192.168.10.0/24 action=mark-connection new-connection-mark=lan-conn', 'ip firewall mangle add .*chain=prerouting.*src-address=192\\.168\\.10\\.0/24.*action=mark-connection.*new-connection-mark=lan-conn', 'همه‌ی اتصال‌های LAN یک علامت دارند.', W0, [w('chain=forward', 'برای علامت‌گذاری اتصال‌های LAN باید chain=prerouting باشد.')]),
    st('ترافیک VoIP (UDP پورت‌های 5060 و 10000-20000) را با packet-mark=voice علامت بزنید.', '/ip firewall mangle add chain=forward protocol=udp dst-port=5060,10000-20000 action=mark-packet new-packet-mark=voice passthrough=no', 'ip firewall mangle add .*chain=forward.*protocol=udp.*dst-port=5060,10000-20000.*action=mark-packet.*new-packet-mark=voice', 'بسته‌های صدا علامت خوردند.', { nodes: ['vo'], links: [['r', 'vo']] }),
    st('شمارنده‌های قانون‌ها را ببینید.', '/ip firewall mangle print stats', 'ip firewall mangle print', 'شمارنده‌ی قانون صدا باید بالا رفته باشد. 🏷️')
  ] },

{ order: 172, slug: 'tce-queue-tree-priority', icon: '🌳', title: 'MTCTCE: Queue Tree با اولویت صدا', story: 'پهنای باند WAN ده مگ است. با queue tree درخت صف می‌سازید تا صدا همیشه اول برود.',
  nodes: [N('u', 'کاربران', 'pc', 80, 160), N('r', 'روتر', 'router', 320, 160), N('w', 'WAN 10M', 'cloud', 560, 160)],
  links: [['u', 'r'], ['r', 'w']], start: { nodes: ['r', 'w'], links: [['r', 'w']] },
  steps: [
    st('یک صف والد بسازید: نام wan-total با max-limit=10M و parent=global', '/queue tree add name=wan-total parent=global max-limit=10M', 'queue tree add .*name=wan-total.*parent=global.*max-limit=10M', 'کل لینک WAN زیر یک صف رفت.', W0, [w('name=(?!wan-total)', 'نام صف والد باید wan-total باشد.')]),
    st('صف فرزند برای صدا بسازید: parent=wan-total، packet-mark=voice، priority=1 و limit-at=1M', '/queue tree add name=voice parent=wan-total packet-mark=voice priority=1 limit-at=1M max-limit=2M', 'queue tree add .*name=voice.*packet-mark=voice.*priority=1', 'صدا همیشه اول می‌رود.', { nodes: ['w'], links: [['r', 'w']] }),
    st('صف فرزند برای بقیه‌ی ترافیک: name=other با priority=8 و max-limit=8M', '/queue tree add name=other parent=wan-total packet-mark=other priority=8 max-limit=8M', 'queue tree add .*name=other.*priority=8', 'بقیه‌ی ترافیک در صف دوم می‌ماند.'),
    st('آمار صف‌ها را ببینید.', '/queue tree print stats', 'queue tree print', 'صف صدا ترافیک می‌برد و بقیه‌ی ترافیک قربانی نمی‌شود. 🌳')
  ] },

// ===== MTCUME =====
{ order: 173, slug: 'ume-profile-user', icon: '👤', title: 'MTCUME: پروفایل و کاربر در User Manager', story: 'برای Hotspot و PPPoE کاربران را با پروفایل محدودیت زمانی و حجمی می‌سازید.',
  nodes: [N('u', 'مهمان', 'pc', 80, 160), N('r', 'روتر', 'router', 320, 160), N('i', 'اینترنت', 'cloud', 560, 160)],
  links: [['u', 'r'], ['r', 'i']], start: { nodes: ['r'], links: [] },
  steps: [
    st('یک پروفایل بسازید: نام 10M-1h با rate-limit=10M و session-timeout=1h', '/user-manager profile add name=10M-1h rate-limit=10M session-timeout=1h', 'user-manager profile add .*name=10M-1h.*rate-limit=10M.*session-timeout=1h', 'پروفایل محدودیت ساخت.', W0, [w('user-manager profile add .*name=(?!10M-1h)', 'نام پروفایل باید 10M-1h باشد.')]),
    st('یک کاربر با نام ali و رمز Ali12345 بسازید و پروفایل را بدهید.', '/user-manager user add name=ali password=Ali12345 profile=10M-1h', 'user-manager user add .*name=ali.*password=Ali12345.*profile=10M-1h', 'کاربر ساخته شد.', { nodes: ['u'], links: [['u', 'r']] }),
    st('کاربران و پروفایل‌ها را ببینید.', '/user-manager user print', 'user-manager user print', 'لیست کاربران با پروفایلشان دیده می‌شود.', { nodes: ['i'], links: [['r', 'i']] })
  ] },

// ===== MTCEWE =====
{ order: 174, slug: 'cewe-bridge-offload', icon: '⚙️', title: 'MTCEWE: Bridge Hardware Offload', story: 'ترافیک سوئیچ نباید از CPU بگذرد. bridge با hw=yes می‌سازید و پورت‌ها را اضافه می‌کنید.',
  nodes: [N('a', 'PC-A', 'pc', 80, 80), N('b', 'PC-B', 'pc', 80, 240), N('sw', 'سوئیچ', 'router', 330, 160), N('r', 'روتر', 'router', 560, 160)],
  links: [['a', 'sw'], ['b', 'sw'], ['sw', 'r']], start: { nodes: ['sw'], links: [] },
  steps: [
    st('یک bridge به نام br-lan بسازید.', '/interface bridge add name=br-lan', 'interface bridge add .*name=br-lan', 'bridge ساخته شد.'),
    st('پورت ether2 را با hw=yes به bridge اضافه کنید.', '/interface bridge port add bridge=br-lan interface=ether2 hw=yes', 'interface bridge port add .*bridge=br-lan.*interface=ether2.*hw=yes', 'این پورت سخت‌افزاری سوئیچ می‌شود.', { nodes: ['a'], links: [['a', 'sw']] }, [w('hw=no', 'برای سرعت سخت‌افزاری باید hw=yes باشد.')]),
    st('پورت ether3 را هم با hw=yes اضافه کنید.', '/interface bridge port add bridge=br-lan interface=ether3 hw=yes', 'interface bridge port add .*bridge=br-lan.*interface=ether3.*hw=yes', 'پورت دوم هم offload دارد.', { nodes: ['b'], links: [['b', 'sw']] }),
    st('وضعیت پورت‌ها و ستون hw را ببینید.', '/interface bridge port print', 'interface bridge port print', 'ستون H یعنی ترافیک از CPU رد نمی‌شود. ⚙️')
  ] },

{ order: 175, slug: 'cewe-vlan-filtering', icon: '🧵', title: 'MTCEWE: VLAN Filtering روی یک Bridge', story: 'VLAN 10 و 20 را روی یک bridge جدا می‌کنید: پورت access با pvid و پورت trunk با tagged.',
  nodes: [N('a', 'VLAN 10', 'pc', 80, 80), N('b', 'VLAN 20', 'pc', 80, 240), N('sw', 'سوئیچ', 'router', 330, 160), N('r', 'روتر', 'router', 560, 160)],
  links: [['a', 'sw'], ['b', 'sw'], ['sw', 'r']], start: { nodes: ['sw'], links: [] },
  steps: [
    st('bridge را با vlan-filtering=yes بسازید: نام br-vlan', '/interface bridge add name=br-vlan vlan-filtering=yes', 'interface bridge add .*name=br-vlan.*vlan-filtering=yes', 'VLAN Filtering روشن شد.', W0, [w('vlan-filtering=no', 'برای جداسازی VLANها باید vlan-filtering=yes باشد.')]),
    st('پورت ether2 را با pvid=10 به bridge اضافه کنید.', '/interface bridge port add bridge=br-vlan interface=ether2 pvid=10', 'interface bridge port add .*bridge=br-vlan.*interface=ether2.*pvid=10', 'این پورت در VLAN 10 است.', { nodes: ['a'], links: [['a', 'sw']] }),
    st('پورت ether4 را trunk کنید: frame-types=admit-only-vlan-tagged', '/interface bridge port add bridge=br-vlan interface=ether4 frame-types=admit-only-vlan-tagged', 'interface bridge port add .*bridge=br-vlan.*interface=ether4.*frame-types=admit-only-vlan-tagged', 'پورت روتر فقط فریم برچسب‌دار می‌پذیرد.', { nodes: ['r'], links: [['sw', 'r']] }),
    st('VLAN 10 را با tagged=ether4 و untagged=ether2 تعریف کنید.', '/interface bridge vlan add bridge=br-vlan vlan-ids=10 tagged=ether4 untagged=ether2', 'interface bridge vlan add .*bridge=br-vlan.*vlan-ids=10.*tagged=ether4.*untagged=ether2', 'VLAN 10 در جدول bridge ثبت شد.'),
    st('جدول VLAN را ببینید.', '/interface bridge vlan print', 'interface bridge vlan print', 'VLANها از هم جدا شدند. 🧵')
  ] }
];
