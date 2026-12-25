// ماموریت‌های تازه: سرفصل‌های جاافتاده (MTCNA و CCNA/CCNP طبق Outline رسمی)
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const W0 = { nodes: [], links: [] };
const st = (goal, hint, expect, say, win = W0, wrong) => ({ goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });
const cs = (prompt, goal, hint, expect, say, win = W0, wrong) => ({ prompt, goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });

module.exports = [
{ order: 249, slug: 'mtcna-fasttrack-conntrack', icon: '⚡', title: 'Packet Flow: FastTrack و Connection Tracking',
  story: 'فایروال شما همه‌ی بسته‌ها را از mangle عبور می‌دهد و CPU بالا رفته. با FastTrack اتصال‌های established را از مسیر فایروال دور می‌زنید.',
  nodes: [N('u', 'کاربر', 'pc', 90, 150), N('r', 'روتر', 'router', 330, 150), N('i', 'اینترنت', 'cloud', 580, 150)],
  links: [['u', 'r'], ['r', 'i']], start: { nodes: ['r'], links: [] },
  steps: [
    st('جدول connection tracking را ببینید.', '/ip firewall connection print', 'ip firewall connection print', 'اتصال‌های فعال را می‌بینیم. ⚡'),
    st('اتصال‌های established و related را در chain=forward پذیرش کنید.', '/ip firewall filter add chain=forward connection-state=established,related action=accept', 'ip firewall filter add .*chain=forward .*connection-state=established,related', 'اتصال‌های موجود عبور می‌کنند.'),
    st('قانون FastTrack را برای اتصال‌های established و related اضافه کنید.', '/ip firewall filter add chain=forward connection-state=established,related action=fasttrack-connection', 'ip firewall filter add .*chain=forward .*connection-state=established,related .*action=fasttrack-connection', 'بسته‌های بعدی این اتصال از فایروال عبور نمی‌کنند.'),
    st('قوانین فایروال را ببینید.', '/ip firewall filter print', 'ip firewall filter print', 'FastTrack فعال شد و CPU آزاد شد. ⚡')
  ] },

{ order: 250, slug: 'mtcna-device-mode-safe', icon: '🔓', title: 'Device-mode و Safe Mode: محافظت از پیکربندی',
  story: 'می‌خواهید تنظیمات خطرناک را ببندید و برای تغییرات راه دور از Safe Mode استفاده کنید.',
  nodes: [N('m', 'مدیر', 'pc', 90, 150), N('r', 'روتر', 'router', 330, 150)],
  links: [['m', 'r']], start: { nodes: ['r'], links: [] },
  steps: [
    st('وضعیت device-mode را ببینید.', '/system device-mode print', 'system device-mode print', 'قابلیت‌های محدودشده را می‌بینیم.'),
    st('سرویس‌های بی‌استفاده را خاموش کنید.', '/ip service disable telnet,ftp,www,api', 'ip service disable', 'سطح حمله کم شد.'),
    st('سرویس‌های فعال را ببینید.', '/ip service print', 'ip service print', 'فقط سرویس‌های لازم بازند.'),
    st('یک بکاپ قبل از تغییرات بگیرید.', '/system backup save name=before-change', 'system backup save .*name=before-change', 'بکاپ امن گرفته شد. 🔓')
  ] },

{ order: 251, slug: 'mtcna-romon-setup', icon: '🛰️', title: 'RoMON: مدیریت چند روتر از یک نقطه',
  story: 'چند روتر در لایه ۲ دارید که بعضی‌شان IP ندارند. با RoMON از یک روتر به همه وصل می‌شوید.',
  nodes: [N('m', 'مدیر', 'pc', 90, 80), N('r1', 'R1', 330, 80), N('r2', 'R2', 580, 80), N('r3', 'R3', 580, 220)],
  links: [['m', 'r1'], ['r1', 'r2'], ['r2', 'r3']], start: { nodes: ['r1'], links: [] },
  steps: [
    st('RoMON را روی روتر فعال کنید.', '/tool romon set enabled=yes', 'tool romon set enabled=yes', 'RoMON روشن شد.', { nodes: ['r2'], links: [['r1', 'r2']] }),
    st('برای RoMON رمز بگذارید.', '/tool romon set secrets=Rom0nSecret!', 'tool romon set .*secrets=', 'فقط با رمز می‌شود وصل شد.'),
    st('وضعیت RoMON را ببینید.', '/tool romon print', 'tool romon print', 'روترهای دیگر در RoMON دیده می‌شوند.', { nodes: ['r3'], links: [['r2', 'r3']] }),
    st('MAC-server را به LAN محدود کنید.', '/tool mac-server set allowed-interface-list=LAN', 'tool mac-server set .*allowed-interface-list=LAN', 'دسترسی MAC فقط از LAN ممکن است. 🛰️')
  ] },

{ order: 252, slug: 'mtcna-wireless-acl-isolation', icon: '🚧', title: 'وایرلس: Access List، Client Isolation و خاموش کردن WPS',
  story: 'وای‌فای شما هر کلاینتی را می‌پذیرد و کلاینت‌ها همدیگر را می‌بینند. Access List می‌گذارید و Client Isolation را روشن می‌کنید.',
  nodes: [N('c', 'کاربر', 'pc', 90, 150), N('ap', 'AP', 'router', 330, 150), N('a', 'مهاجم', 'pc', 580, 150)],
  links: [['c', 'ap'], ['a', 'ap']], start: { nodes: ['ap'], links: [] },
  steps: [
    st('WPS را روی اینترفیس خاموش کنید.', '/interface wireless set wlan1 wps-mode=disabled', 'interface wireless set .*wps-mode=disabled', 'حمله‌ی WPS بسته شد.'),
    st('Client Isolation را فعال کنید.', '/interface wireless set wlan1 default-forwarding=no', 'interface wireless set .*default-forwarding=no', 'کلاینت‌ها همدیگر را نمی‌بینند.', { nodes: ['a'], links: [['a', 'ap']] }),
    st('MAC کاربر مجاز را در Access List اضافه کنید.', '/interface wireless access-list add mac-address=00:11:22:33:44:55 interface=wlan1', 'interface wireless access-list add .*mac-address=00:11:22:33:44:55 .*interface=wlan1', 'فقط دستگاه مجاز وصل می‌شود.'),
    st('لیست دسترسی را ببینید.', '/interface wireless access-list print', 'interface wireless access-list print', 'Access List فعال است. 🚧')
  ] },

{ order: 253, slug: 'mtcna-ip-cloud-ddns', icon: '☁️', title: 'IP Cloud: نام DNS رایگان برای IP پویا',
  story: 'IP اینترنت شما پویاست. با IP Cloud یک نام ثابت می‌گیرید که همیشه به IP فعلی روتر اشاره کند.',
  nodes: [N('u', 'کاربر دور', 'pc', 90, 150), N('i', 'اینترنت', 'cloud', 330, 150), N('r', 'روتر', 'router', 580, 150)],
  links: [['u', 'i'], ['i', 'r']], start: { nodes: ['r'], links: [] },
  steps: [
    st('IP Cloud را فعال کنید.', '/ip cloud set ddns-enabled=yes', 'ip cloud set .*ddns-enabled=yes', 'روتر نام DNS رایگان گرفت.', { nodes: ['i'], links: [['i', 'r']] }),
    st('نام DNS را ببینید.', '/ip cloud print', 'ip cloud print', 'نامی مثل xxx.sn.mynetname.net آماده است.'),
    st('یک کاربر Back to Home بسازید.', '/ip cloud back-to-home-user add name=ali', 'ip cloud back-to-home-user add .*name=ali', 'کاربر VPN ساخته شد و QR کد آماده است.', { nodes: ['u'], links: [['u', 'i']] }),
    st('پورت‌های ورودی VPN را ببینید.', '/ip firewall filter print where chain=input', 'ip firewall filter print .*chain=input', 'فقط پورت‌های لازم باز است. ☁️')
  ] },

{ order: 254, slug: 'mtcna-supout-report', icon: '🧾', title: 'پشتیبانی: ساخت supout.rif و گزارش‌دهی',
  story: 'روتر مشکل دارد و باید به پشتیبانی میکروتیک گزارش بدهید. فایل supout می‌سازید و وضعیت سیستم را بررسی می‌کنید.',
  nodes: [N('m', 'مدیر', 'pc', 90, 150), N('r', 'روتر', 'router', 330, 150)],
  links: [['m', 'r']], start: { nodes: ['r'], links: [] },
  steps: [
    st('فایل supout.rif بسازید.', '/system sup-output save-file-name=supout.rif', 'system sup-output save-file-name=supout\\.rif', 'گزارش کامل روتر ساخته شد.'),
    st('وضعیت منابع روتر را ببینید.', '/system resource print', 'system resource print', 'نسخه و منابع را در گزارش می‌نویسیم.'),
    st('وضعیت سلامت را ببینید.', '/system health print', 'system health print', 'دما و ولتاژ را بررسی کردیم.'),
    st('فایل‌های روتر را ببینید.', '/file print', 'file print', 'supout.rif آماده‌ی ارسال به پشتیبانی است. 🧾')
  ] },

{ order: 255, slug: 'mtcna-routeros-update', icon: '🔄', title: 'به‌روزرسانی RouterOS و RouterBOOT',
  story: 'نسخه‌ی RouterOS قدیمی است. شاخه‌ی stable را بررسی می‌کنید، بکاپ می‌گیرید و RouterBOOT را هم به‌روز می‌کنید.',
  nodes: [N('m', 'مدیر', 'pc', 90, 150), N('r', 'روتر', 'router', 330, 150), N('s', 'سرور میکروتیک', 'cloud', 580, 150)],
  links: [['m', 'r'], ['r', 's']], start: { nodes: ['r'], links: [] },
  steps: [
    st('بسته‌های نصب‌شده را ببینید.', '/system package print', 'system package print', 'بسته‌های اضافه را می‌شناسیم.'),
    st('شاخه‌ی stable را تنظیم کنید.', '/system package update set channel=stable', 'system package update set .*channel=stable', 'شاخه‌ی پایدار انتخاب شد.'),
    st('بررسی به‌روزرسانی را اجرا کنید.', '/system package update check-for-updates', 'system package update check-for-updates', 'نسخه‌ی جدید پیدا شد.', { nodes: ['s'], links: [['r', 's']] }),
    st('وضعیت RouterBOOT را ببینید.', '/system routerboard print', 'system routerboard print', 'فریمور RouterBOOT را هم به‌روز می‌کنیم. 🔄')
  ] },

{ order: 256, slug: 'ccna-sdn-controller-api', icon: '🧩', title: 'CCNA: کنترلر SDN و فراخوانی REST API',
  story: 'یک کنترلر SDN دارید و می‌خواهید دستگاه‌های شبکه را با REST API ببینید و یک دستگاه جدید اضافه کنید.',
  prompt: 'CTRL#', vendor: 'cisco',
  nodes: [N('a', 'مدیر', 'pc', 90, 150), N('c', 'Controller', 'router', 330, 150), N('s', 'SW1', 'router', 580, 150)],
  links: [['a', 'c'], ['c', 's']], start: { nodes: ['c'], links: [] },
  steps: [
    cs('CTRL#', 'لیست دستگاه‌های شبکه را با GET بگیرید.', 'curl -X GET https://controller/api/v1/network-device', 'curl -X GET https://controller/api/v1/network-device', 'لیست دستگاه‌ها برگشت.'),
    cs('CTRL#', 'یک دستگاه جدید با POST اضافه کنید.', 'curl -X POST -H "Content-Type: application/json" -d "{\\"hostname\\":\\"SW3\\"}" https://controller/api/v1/network-device', 'curl -X POST .*Content-Type: application/json', 'دستگاه اضافه شد (کد ۲۰۱).', { nodes: ['a'], links: [['a', 'c']] }),
    cs('CTRL#', 'پاسخ سرور را با کد وضعیت ببینید.', 'curl -i https://controller/api/v1/network-device', 'curl -i https://controller/api/v1/network-device', 'کد ۲۰۰ OK را می‌بینیم.'),
    cs('CTRL#', 'دستگاه‌ها را با فیلتر JSON بخوانید.', 'curl -s https://controller/api/v1/network-device | python3 -m json.tool', 'curl -s .*json\\.tool', 'JSON خوانا شد. 🧩')
  ] },

{ order: 257, slug: 'ccna-ansible-playbook', icon: '📜', title: 'CCNA: اجرای Playbook با Ansible',
  story: 'می‌خواهید با Ansible روی سوئیچ‌ها VLAN بسازید. Inventory می‌سازید، Playbook را اجرا می‌کنید و نتیجه را می‌بینید.',
  prompt: 'ANSIBLE#', vendor: 'cisco',
  nodes: [N('a', 'Ansible', 'pc', 90, 150), N('s1', 'SW1', 'router', 330, 80), N('s2', 'SW2', 'router', 330, 220)],
  links: [['a', 's1'], ['a', 's2']], start: { nodes: ['a'], links: [] },
  steps: [
    cs('ANSIBLE#', 'فایل Inventory را ببینید.', 'cat inventory.ini', 'cat inventory\\.ini', 'لیست سوئیچ‌ها را می‌بینیم.'),
    cs('ANSIBLE#', 'Playbook را با ansible-playbook اجرا کنید.', 'ansible-playbook -i inventory.ini configure_vlan.yml', 'ansible-playbook -i inventory\\.ini', 'Playbook روی هر دو سوئیچ اجرا شد.', { nodes: ['s1', 's2'], links: [['a', 's1'], ['a', 's2']] }),
    cs('ANSIBLE#', 'نسخه‌ی Ansible را ببینید.', 'ansible --version', 'ansible --version', 'نسخه‌ی نصب‌شده را می‌بینیم.'),
    cs('ANSIBLE#', 'وضعیت سوئیچ را تأیید کنید.', 'ansible -i inventory.ini switches -m ios_command -a "show vlan brief"', 'ansible -i inventory\\.ini', 'VLANها ساخته شده‌اند. 📜')
  ] },

{ order: 258, slug: 'ccna-netconf-restconf', icon: '🔌', title: 'CCNA/CCNP: NETCONF و RESTCONF',
  story: 'می‌خواهید به‌جای CLI از مدل داده‌ی YANG استفاده کنید. NETCONF و RESTCONF را روی روتر فعال می‌کنید.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('a', 'مدیر', 'pc', 90, 150), N('r', 'R1', 'router', 330, 150)],
  links: [['a', 'r']], start: { nodes: ['r'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'NETCONF-YANG را فعال کنید.', 'netconf-yang', '^netconf-yang$', 'NETCONF روی پورت ۸۳۰ آماده شد.'),
    cs('R1(config)#', 'RESTCONF را فعال کنید.', 'restconf', '^restconf$', 'RESTCONF روی HTTPS آماده شد.'),
    cs('R1(config)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'نشست‌های NETCONF را ببینید.', 'show netconf-yang sessions', 'show netconf-yang sessions', 'وضعیت نشست‌های NETCONF. 🔌')
  ] },

{ order: 259, slug: 'ccnp-multicast-pim', icon: '📡', title: 'CCNP: مالتی‌کست با PIM Sparse و RP',
  story: 'می‌خواهید ترافیک مالتی‌کست از منبع به گیرنده برسد. PIM Sparse را فعال و RP را تعریف می‌کنید.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('src', 'منبع', 'pc', 90, 150), N('r1', 'R1', 'router', 330, 150), N('r2', 'R2', 'router', 580, 150)],
  links: [['src', 'r1'], ['r1', 'r2']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'Multicast Routing را سراسری فعال کنید.', 'ip multicast-routing', 'ip multicast-routing', 'مالتی‌کست روشن شد.'),
    cs('R1(config)#', 'وارد اینترفیس رو به منبع شوید.', 'interface GigabitEthernet0/0', 'interface gig(?:abitethernet)?0/0', 'اینترفیس منبع را تنظیم می‌کنیم.'),
    cs('R1(config-if)#', 'PIM Sparse را روی اینترفیس فعال کنید.', 'ip pim sparse-mode', 'ip pim sparse-mode', 'PIM Sparse فعال شد.', { nodes: ['src'], links: [['src', 'r1']] }),
    cs('R1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'نگاشت RP را ببینید.', 'show ip pim rp mapping', 'show ip pim rp mapping', 'RP تعریف‌شده را می‌بینیم.'),
    cs('R1#', 'جدول مسیر مالتی‌کست را ببینید.', 'show ip mroute', 'show ip mroute', 'درخت مالتی‌کست ساخته شد. 📡')
  ] },

{ order: 260, slug: 'ccnp-ipsla-tracking', icon: '⏱️', title: 'CCNP: اندازه‌گیری کیفیت مسیر با IP SLA',
  story: 'می‌خواهید تأخیر و از دست رفتن بسته را اندازه بگیرید و اگر مسیر خراب شد Failover کنید.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 150), N('r2', 'R2', 'router', 480, 150)],
  links: [['r1', 'r2']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'یک تست ICMP Echo بسازید.', 'ip sla 1', '^ip sla 1$', 'تست شماره ۱ ساخته شد.'),
    cs('R1(config-ip-sla)#', 'مقصد تست را 8.8.8.8 بگذارید.', 'icmp-echo 8.8.8.8', 'icmp-echo 8\\.8\\.8\\.8', 'مقصد تعیین شد.'),
    cs('R1(config-ip-sla)#', 'فرکانس تست را ۵ ثانیه بگذارید.', 'frequency 5', '^frequency 5$', 'هر ۵ ثانیه تست می‌شود.'),
    cs('R1(config-ip-sla)#', 'از حالت SLA خارج شوید.', 'exit', '^exit$', 'برگشتیم.'),
    cs('R1(config)#', 'زمان‌بندی تست را فعال کنید.', 'ip sla schedule 1 life forever start-time now', 'ip sla schedule 1 life forever start-time now', 'تست شروع شد.', { nodes: ['r2'], links: [['r1', 'r2']] }),
    cs('R1(config)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'آمار تست را ببینید.', 'show ip sla statistics', 'show ip sla statistics', 'تأخیر و از دست رفتن بسته اندازه‌گیری شد. ⏱️')
  ] }
];
