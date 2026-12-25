// ماموریت‌های تکمیلی میکروتیک (بخش دوم): VPN، پشتیبان، NTP، User Manager، Bonding، Firewall امن
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const W0 = { nodes: [], links: [] };
const st = (goal, hint, expect, say, win = W0, wrong) => ({ goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });

module.exports = [
{ order: 146, slug: 'vpn-wireguard-peer', icon: '🔐', title: 'WireGuard: تونل بین دفتر و شعبه', story: 'شعبه باید با IP داخلی به دفتر وصل شود. کلیدها را می‌سازید، peer را تعریف می‌کنید و آدرس تونل را می‌دهید.',
  nodes: [N('br', 'شعبه (192.168.20.0/24)', 'router', 90, 160), N('hq', 'دفتر (192.168.10.0/24)', 'router', 430, 160), N('net', 'اینترنت', 'cloud', 260, 300)],
  links: [['br', 'hq'], ['br', 'net'], ['hq', 'net']], start: { nodes: ['br'], links: [['br', 'net']] },
  steps: [
    st('یک اینترفیس WireGuard با پورت 13231 بسازید.', '/interface wireguard add name=wg-hq listen-port=13231', 'interface wireguard add .*name=wg-hq.*listen-port=13231', 'اینترفیس تونل ساخته شد.', W0, [w('interface wireguard add .*listen-port=(?!13231)', 'پورت شنود باید 13231 باشد.')]),
    st('کلید خصوصی تونل را ببینید و کپی کنید (برای peer طرف مقابل لازم است).', '/interface wireguard print', 'interface wireguard print', 'کلیدها را برای دفتر می‌فرستیم.'),
    st('یک IP تونل به اینترفیس بدهید: 10.10.10.2/24', '/ip address add address=10.10.10.2/24 interface=wg-hq', 'ip address add .*address=10\\.10\\.10\\.2/24.*interface=wg-hq', 'شعبه آدرس تونل گرفت.', { nodes: ['hq'], links: [['br', 'hq']] }),
    st('peer دفتر را با کلید عمومی‌اش و endpoint عمومی اضافه کنید.', '/interface wireguard peers add interface=wg-hq public-key="PEER_KEY_HQ" endpoint-address=203.0.113.5 endpoint-port=13231 allowed-address=10.10.10.0/24,192.168.10.0/24', 'interface wireguard peers add .*interface=wg-hq.*public-key=.*endpoint-address=203\\.0\\.113\\.5.*endpoint-port=13231.*allowed-address=.*10\\.10\\.10\\.0/24', 'peer دفتر ثبت شد؛ تونل بالا می‌آید.', { nodes: ['hq'], links: [['br', 'hq']] }),
    st('یک NAT mask برای دسترسی به شبکه‌ی دفتر اضافه کنید.', '/ip firewall nat add chain=srcnat out-interface=wg-hq action=masquerade', 'ip firewall nat add .*chain=srcnat.*out-interface=wg-hq.*action=masquerade', 'ترافیک به سمت دفتر NAT می‌شود.', { nodes: ['hq'], links: [['br', 'hq']] }),
    st('وضعیت تونل را ببینید.', '/interface wireguard peers print', 'interface wireguard peers print', 'اگر Handshake دیده شود، تونل برقرار است. 🔐')
  ] },

{ order: 147, slug: 'vpn-l2tp-server', icon: '🛡️', title: 'L2TP/IPsec Server برای کاربران راه دور', story: 'کارمندی از خانه وصل می‌شود. استخر آدرس، پروفایل PPP و L2TP Server را می‌سازید و کاربر PPP را اضافه می‌کنید.',
  nodes: [N('home', 'کارمند (خانه)', 'pc', 80, 150), N('r', 'روتر', 'router', 310, 150), N('lan', 'شبکه‌ی داخلی', 'cloud', 545, 150)],
  links: [['home', 'r'], ['r', 'lan']], start: { nodes: ['r'], links: [] },
  steps: [
    st('یک pool برای کاربران VPN بسازید: 10.20.20.10 تا 10.20.20.50', '/ip pool add name=vpn-pool ranges=10.20.20.10-10.20.20.50', 'ip pool add .*name=vpn-pool.*ranges=10\\.20\\.20\\.10-10\\.20\\.20\\.50', 'آدرس‌های VPN آماده است.', W0, [w('ip pool add .*ranges=(?!10\\.20\\.20\\.10-10\\.20\\.20\\.50)', 'محدوده باید 10.20.20.10 تا 10.20.20.50 باشد.')]),
    st('پروفایل PPP با همین pool و DNS بسازید.', '/ppp profile add name=vpn-profile local-address=10.20.20.1 remote-address=vpn-pool dns-server=192.168.10.1', 'ppp profile add .*name=vpn-profile.*local-address=10\\.20\\.20\\.1.*remote-address=vpn-pool.*dns-server=192\\.168\\.10\\.1', 'پروفایل کاربران راه دور ساخته شد.'),
    st('L2TP Server را با پروفایل پیش‌فرض روشن کنید.', '/interface l2tp-server server set enabled=yes default-profile=vpn-profile', 'interface l2tp-server server set .*enabled=yes.*default-profile=vpn-profile', 'روتر منتظر اتصال L2TP است.', { nodes: ['home'], links: [['home', 'r']] }),
    st('یک کاربر PPP با نام ali و رمز Vpn@123 بسازید.', '/ppp secret add name=ali password=Vpn@123 service=l2tp profile=vpn-profile', 'ppp secret add .*name=ali.*password=Vpn@123.*service=l2tp', 'کاربر ali می‌تواند وصل شود.', { nodes: ['home'], links: [['home', 'r']] }, [w('ppp secret add .*password=(?!Vpn@123)', 'رمز کاربر باید Vpn@123 باشد.')]),
    st('کاربران متصل را ببینید.', '/ppp active print', 'ppp active print', 'وقتی ali وصل شود اینجا دیده می‌شود. 🛡️')
  ] },

{ order: 148, slug: 'backup-export-restore', icon: '💾', title: 'پشتیبان‌گیری و بازگردانی تنظیمات', story: 'قبل از هر تغییر مهم باید پشتیبان داشته باشید. یک backup باینری و یک export متنی می‌گیرید و بعد فایل‌ها را می‌بینید.',
  nodes: [N('adm', 'مدیر', 'pc', 80, 150), N('r', 'روتر', 'router', 320, 150)],
  links: [['adm', 'r']], start: { nodes: ['adm', 'r'], links: [['adm', 'r']] },
  steps: [
    st('یک backup باینری با نام before-upgrade بگیرید.', '/system backup save name=before-upgrade', 'system backup save .*name=before-upgrade', 'فایل backup ساخته شد.', W0, [w('system backup save .*name=(?!before-upgrade)', 'نام فایل باید before-upgrade باشد.')]),
    st('یک export متنی از تنظیمات بگیرید تا قابل خواندن باشد.', '/export file=config-export', 'export .*file=config-export', 'نسخه‌ی متنی تنظیمات هم ذخیره شد.'),
    st('فایل‌های پشتیبان را ببینید.', '/file print', 'file print', 'دو فایل backup و export در لیست هستند. 💾'),
    st('برای بازگردانی، backup را load کنید (اینجا فقط دستور را تمرین می‌کنیم).', '/system backup load name=before-upgrade', 'system backup load .*name=before-upgrade', 'در عمل، روتر به همان وضعیت برمی‌گردد و ری‌استارت می‌شود.')
  ] },

{ order: 149, slug: 'ntp-client-setup', icon: '⏰', title: 'NTP: هم‌زمان‌سازی ساعت روتر', story: 'لاگ‌ها و گواهی‌ها به ساعت درست نیاز دارند. NTP را روشن می‌کنید، سرورها را می‌دهید و وضعیت را می‌بینید.',
  nodes: [N('r', 'روتر', 'router', 300, 150), N('ntp', 'سرور NTP', 'cloud', 545, 150)],
  links: [['r', 'ntp']], start: { nodes: ['r'], links: [] },
  steps: [
    st('NTP client را با سرورهای عمومی روشن کنید.', '/system ntp client set enabled=yes servers=pool.ntp.org,1.1.1.1', 'system ntp client set .*enabled=yes.*servers=', 'روتر ساعت را از اینترنت می‌گیرد.', { nodes: ['ntp'], links: [['r', 'ntp']] }),
    st('وضعیت هم‌زمان‌سازی را ببینید.', '/system ntp client print', 'system ntp client print', 'اگر synced باشد، ساعت درست است. ⏰'),
    st('ساعت فعلی روتر را چک کنید.', '/system clock print', 'system clock print', 'ساعت باید با زمان واقعی بخواند.')
  ] },

{ order: 150, slug: 'firewall-port-scan', icon: '🧱', title: 'بستن پورت‌های اضافی روی WAN', story: 'اسکنرها دنبال پورت‌های باز هستند. در chain=input هر چیزی جز SSH و ICMP را از WAN می‌بندید.',
  nodes: [N('net', 'اینترنت', 'cloud', 80, 150), N('r', 'روتر', 'router', 310, 150), N('lan', 'شبکه‌ی داخلی', 'cloud', 545, 150)],
  links: [['net', 'r'], ['r', 'lan']], start: { nodes: ['r', 'lan'], links: [['r', 'lan']] },
  steps: [
    st('اجازه‌ی SSH از اینترنت را بدهید (پورت 22).', '/ip firewall filter add chain=input in-interface=ether1 protocol=tcp dst-port=22 action=accept', 'ip firewall filter add .*chain=input.*in-interface=ether1.*protocol=tcp.*dst-port=22.*action=accept', 'SSH از بیرون باز است.', W0, [w('ip firewall filter add .*dst-port=(?!22)', 'پورت SSH همان 22 است.')]),
    st('ICMP (ping) از اینترنت را اجازه بدهید.', '/ip firewall filter add chain=input in-interface=ether1 protocol=icmp action=accept', 'ip firewall filter add .*chain=input.*in-interface=ether1.*protocol=icmp.*action=accept', 'ping برای عیب‌یابی باز ماند.'),
    st('بقیه‌ی ترافیک ورودی از WAN را drop کنید.', '/ip firewall filter add chain=input in-interface=ether1 action=drop', 'ip firewall filter add .*chain=input.*in-interface=ether1.*action=drop', 'هر پورت دیگری از بیرون بسته شد.', { nodes: ['net'], links: [['net', 'r']] }),
    st('قانون‌ها را ببینید.', '/ip firewall filter print', 'ip firewall (filter )?print', 'ترتیب قانون‌ها مهم است؛ acceptها بالای drop هستند. 🧱')
  ] },

{ order: 151, slug: 'user-manager', icon: '👥', title: 'کاربران Hotspot: ساخت پروفایل و کاربر', story: 'برای مهمان‌ها باید کاربر و پروفایل بسازید. یک پروفایل با محدودیت زمانی و یک کاربر آزمایشی می‌سازید.',
  nodes: [N('ph', 'مهمان', 'phone', 80, 150), N('r', 'روتر', 'router', 310, 150), N('isp', 'اینترنت', 'cloud', 545, 150)],
  links: [['ph', 'r'], ['r', 'isp']], start: { nodes: ['r'], links: [] },
  steps: [
    st('یک پروفایل Hotspot برای مهمان‌ها با نام guest بسازید.', '/ip hotspot user profile add name=guest shared-users=2', 'ip hotspot user profile add .*name=guest.*shared-users=2', 'پروفایل مهمان ساخته شد.', W0, [w('hotspot user profile add .*shared-users=(?!2)', 'تعداد کاربر مشترک باید 2 باشد.')]),
    st('یک کاربر hotspot با نام guest1 و رمز 1234 بسازید.', '/ip hotspot user add name=guest1 password=1234 profile=guest', 'ip hotspot user add .*name=guest1.*password=1234.*profile=guest', 'کاربر مهمان آماده است.', { nodes: ['ph'], links: [['ph', 'r']] }, [w('hotspot user add .*password=(?!1234)', 'رمز کاربر باید 1234 باشد.')]),
    st('کاربران hotspot را ببینید.', '/ip hotspot user print', 'ip hotspot user print', 'guest1 در لیست است. 👥'),
    st('کاربران فعال را ببینید.', '/ip hotspot active print', 'ip hotspot active print', 'وقتی مهمان وارد شود اینجا دیده می‌شود.')
  ] },

{ order: 152, slug: 'bonding-lacp2', icon: '🔗', title: 'LACP: دو لینک بین دو سوئیچ', story: 'بین دو سوئیچ میکروتیک دو کابل دارید. با bonding در حالت 802.3ad آن‌ها را یک لینک منطقی می‌کنید.',
  nodes: [N('sw1', 'SW1', 'switch', 120, 150), N('sw2', 'SW2', 'switch', 430, 150), N('pc', 'کاربران', 'pc', 280, 300)],
  links: [['sw1', 'sw2'], ['sw1', 'pc']], start: { nodes: ['sw1', 'sw2'], links: [['sw1', 'sw2']] },
  steps: [
    st('یک bonding با نام bond1 و حالت 802.3ad بسازید.', '/interface bonding add name=bond1 mode=802.3ad slaves=ether2,ether3', 'interface bonding add .*name=bond1.*mode=802\\.3ad.*slaves=ether2,ether3', 'لینک منطقی ساخته شد.', W0, [w('interface bonding add .*mode=(?!802\\.3ad)', 'برای LACP حالت باید 802.3ad باشد.')]),
    st('یک bridge بسازید و bond1 را در آن بگذارید.', '/interface bridge add name=bridge-lacp', 'interface bridge add .*name=bridge-lacp', 'bridge ساخته شد.'),
    st('bond1 را به bridge اضافه کنید.', '/interface bridge port add bridge=bridge-lacp interface=bond1', 'interface bridge port add .*bridge=bridge-lacp.*interface=bond1', 'لینک ترکیبی وارد bridge شد.', { nodes: ['pc'], links: [['sw1', 'pc']] }),
    st('وضعیت bonding را ببینید.', '/interface bonding print', 'interface bonding print', 'هر دو slave باید active باشند. 🔗')
  ] },

{ order: 153, slug: 'dhcp-client-wan', icon: '📡', title: 'گرفتن IP از ISP با DHCP Client', story: 'اینترفیس WAN باید آدرس را از ISP بگیرد. DHCP client را روی ether1 روشن می‌کنید و NAT را وصل می‌کنید.',
  nodes: [N('r', 'روتر', 'router', 300, 150), N('isp', 'ISP', 'cloud', 545, 150), N('pc', 'کاربران', 'pc', 80, 150)],
  links: [['r', 'isp'], ['pc', 'r']], start: { nodes: ['r'], links: [] },
  steps: [
    st('DHCP client را روی ether1 روشن کنید.', '/ip dhcp-client add interface=ether1 disabled=no use-peer-dns=yes', 'ip dhcp-client add .*interface=ether1.*disabled=no', 'روتر آدرس و DNS را از ISP می‌گیرد.', { nodes: ['isp'], links: [['r', 'isp']] }, [w('ip dhcp-client add .*interface=(?!ether1)', 'اینترفیس WAN همان ether1 است.')]),
    st('آدرس گرفته‌شده را ببینید.', '/ip dhcp-client print', 'ip dhcp-client print', 'آدرس و Gateway از ISP ثبت شد.'),
    st('جدول مسیر را ببینید؛ باید مسیر پیش‌فرض از ISP داشته باشید.', '/ip route print', 'ip route print', 'مسیر default via ISP در جدول است. 📡'),
    st('NAT را برای خروج کاربران روشن کنید.', '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade', 'ip firewall nat add .*chain=srcnat.*out-interface=ether1.*action=masquerade', 'کاربران با IP روتر به اینترنت می‌روند.', { nodes: ['pc'], links: [['pc', 'r']] })
  ] },

{ order: 154, slug: 'hotspot-walled-garden', icon: '🌱', title: 'Walled Garden: باز کردن سایت بانک برای مهمان', story: 'مهمان‌ها قبل از ورود باید صفحه‌ی بانک را ببینند. با Walled Garden این سایت بدون لاگین باز می‌شود.',
  nodes: [N('ph', 'مهمان', 'phone', 80, 150), N('r', 'روتر', 'router', 310, 150), N('bank', 'سایت بانک', 'cloud', 545, 150)],
  links: [['ph', 'r'], ['r', 'bank']], start: { nodes: ['r'], links: [] },
  steps: [
    st('دامنه‌ی bank.example را در walled-garden اضافه کنید.', '/ip hotspot walled-garden add dst-host=bank.example', 'ip hotspot walled-garden add .*dst-host=bank\\.example', 'این دامنه بدون ورود باز می‌شود.', W0, [w('walled-garden add .*dst-host=(?!bank\\.example)', 'دامنه باید bank.example باشد.')]),
    st('آدرس IP سرور بانک را هم در walled-garden-ip بگذارید.', '/ip hotspot walled-garden ip add dst-address=203.0.113.20 action=accept', 'ip hotspot walled-garden ip add .*dst-address=203\\.0\\.113\\.20.*action=accept', 'ترافیک IP آن سرور هم باز شد.', { nodes: ['bank'], links: [['r', 'bank']] }),
    st('لیست walled-garden را ببینید.', '/ip hotspot walled-garden print', 'ip hotspot walled-garden print', 'مهمان‌ها حالا می‌توانند وارد سایت بانک شوند. 🌱')
  ] }
];
