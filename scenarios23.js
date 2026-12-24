// ماموریت‌های تکمیلی میکروتیک: DNS، Pool، Address List، Hotspot، PPPoE، Bridge VLAN، Mangle، Queue و Failover
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const W0 = { nodes: [], links: [] };
const st = (goal, hint, expect, say, win = W0, wrong) => ({ goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });
const LAN = (n, l, t, x, y) => N(n, l, t, x, y);

module.exports = [
{ order: 126, slug: 'dns-server', icon: '📖', title: 'DNS روتر: کش و رکورد ایستا', story: 'کاربران باید نام‌ها را حل کنند. DNS روتر را روشن می‌کنید، به DNS ISP وصلش می‌کنید و یک رکورد ایستا برای سرور داخلی می‌سازید.',
  nodes: [N('pc', 'کاربران', 'pc', 80, 150), N('r', 'روتر', 'router', 300, 150), N('isp', 'DNS ISP', 'cloud', 540, 150)],
  links: [['pc', 'r'], ['r', 'isp']], start: { nodes: ['r'], links: [] },
  steps: [
    st('DNS روتر را روشن کنید تا به سؤال کاربران پاسخ دهد و cache بسازد.', '/ip dns set allow-remote-requests=yes', 'ip dns set .*allow-remote-requests=yes', 'حالا روتر برای کاربران یک DNS Server است.', { nodes: ['pc'], links: [['pc', 'r']] }),
    st('DNSهای ISP را به‌عنوان سرور بالادست تنظیم کنید.', '/ip dns set servers=1.1.1.1,8.8.8.8', 'ip dns set .*servers=', 'سؤال‌های ناشناخته را از ISP می‌پرسم.', { nodes: ['isp'], links: [['r', 'isp']] }),
    st('یک رکورد A برای سرور داخلی بسازید: web.lan ← 192.168.10.20', '/ip dns static add name=web.lan address=192.168.10.20', 'ip dns static add .*name=web\\.lan.*address=192\\.168\\.10\\.20', 'web.lan همیشه به سرور داخلی می‌رسد.', W0, [w('ip dns static add .*address=(?!192\\.168\\.10\\.20)', 'آدرس رکورد باید 192.168.10.20 باشد.')]),
    st('cache DNS را ببینید.', '/ip dns cache print', 'ip dns cache (print|show)', 'کش پر است؛ بار بعدی سریع‌تر جواب می‌دهم.')
  ] },

{ order: 127, slug: 'dhcp-pool', icon: '🧮', title: 'ساخت دستی DHCP: Pool و Network', story: 'بدون setup: خودتان pool، سرور DHCP و شبکه‌ی آن را می‌سازید و بعد Lease را بررسی می‌کنید.',
  nodes: [N('pc1', 'PC-1', 'pc', 70, 80), N('pc2', 'PC-2', 'pc', 70, 240), N('r', 'روتر', 'router', 320, 160), N('isp', 'اینترنت', 'cloud', 550, 160)],
  links: [['pc1', 'r'], ['pc2', 'r'], ['r', 'isp']], start: { nodes: ['r'], links: [] },
  steps: [
    st('یک pool به نام lan-pool با محدوده‌ی 192.168.10.100 تا 192.168.10.200 بسازید.', '/ip pool add name=lan-pool ranges=192.168.10.100-192.168.10.200', 'ip pool add .*name=lan-pool.*ranges=192\\.168\\.10\\.100-192\\.168\\.10\\.200', 'محدوده‌ی آدرس‌های قابل دادن آماده است.', W0, [w('ip pool add .*ranges=(?!192\\.168\\.10\\.100-192\\.168\\.10\\.200)', 'محدوده باید دقیقاً 192.168.10.100 تا 192.168.10.200 باشد.')]),
    st('سرور DHCP را روی bridge با همین pool بسازید.', '/ip dhcp-server add name=dhcp-lan interface=bridge address-pool=lan-pool disabled=no', 'ip dhcp-server add .*interface=bridge.*address-pool=lan-pool', 'سرور DHCP روی bridge گوش می‌دهد.', { nodes: ['pc1'], links: [['pc1', 'r']] }),
    st('شبکه‌ی DHCP را تعریف کنید: 192.168.10.0/24 با gateway 192.168.10.1 و DNS 192.168.10.1', '/ip dhcp-server network add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=192.168.10.1', 'ip dhcp-server network add .*address=192\\.168\\.10\\.0/24.*gateway=192\\.168\\.10\\.1.*dns-server=192\\.168\\.10\\.1', 'کلاینت‌ها Gateway و DNS را می‌گیرند.', { nodes: ['pc2'], links: [['pc2', 'r']] }),
    st('Leaseهای داده‌شده را ببینید.', '/ip dhcp-server lease print', 'ip dhcp-server lease print', 'دو کلاینت آدرس گرفتند. 🎉')
  ] },

{ order: 128, slug: 'address-list-black', icon: '🚫', title: 'لیست سیاه: بستن یک IP خاص', story: 'یک دستگاه در شبکه ترافیک مشکوک می‌سازد. آدرسش را در address-list می‌گذارید و با یک قانون ساده می‌بندید.',
  nodes: [N('pc', 'کاربر مشکوک', 'pc', 80, 150), N('r', 'روتر', 'router', 310, 150), N('isp', 'اینترنت', 'cloud', 545, 150)],
  links: [['pc', 'r'], ['r', 'isp']], start: { nodes: ['pc', 'r'], links: [['pc', 'r']] },
  steps: [
    st('آدرس 192.168.10.66 را در لیست blacklist بگذارید.', '/ip firewall address-list add list=blacklist address=192.168.10.66', 'ip firewall address-list add .*list=blacklist.*address=192\\.168\\.10\\.66', 'آدرس در لیست سیاه ثبت شد.', W0, [w('address-list add .*address=(?!192\\.168\\.10\\.66)', 'آدرس باید 192.168.10.66 باشد.')]),
    st('در chain=forward هر ترافیک این لیست را drop کنید.', '/ip firewall filter add chain=forward src-address-list=blacklist action=drop', 'ip firewall filter add .*chain=forward.*src-address-list=blacklist.*action=drop', 'این دستگاه دیگر جایی نمی‌رود.', { nodes: ['isp'], links: [['r', 'isp']] }),
    st('قانون‌ها را ببینید تا ترتیب و شمارنده را چک کنید.', '/ip firewall filter print', 'ip firewall (filter )?print', 'شمارنده‌ی قانون بالا رفت؛ یعنی کار می‌کند.')
  ] },

{ order: 129, slug: 'hotspot-setup', icon: '🏨', title: 'Hotspot: صفحه‌ی ورود برای مهمان‌ها', story: 'هتل می‌خواهد مهمان‌ها قبل از اینترنت، صفحه‌ی ورود ببینند. Hotspot را روی bridge راه می‌اندازید و پروفایل می‌سازید.',
  nodes: [N('ph', 'موبایل مهمان', 'phone', 80, 150), N('r', 'روتر', 'router', 310, 150), N('isp', 'اینترنت', 'cloud', 545, 150)],
  links: [['ph', 'r'], ['r', 'isp']], start: { nodes: ['r'], links: [] },
  steps: [
    st('سرور Hotspot را روی bridge با پروفایل پیش‌فرض بسازید.', '/ip hotspot add name=hotspot1 interface=bridge address-pool=dhcp-pool profile=default', 'ip hotspot add .*name=hotspot1.*interface=bridge.*profile=default', 'صفحه‌ی ورود مهمان‌ها آماده شد.', { nodes: ['ph'], links: [['ph', 'r']] }),
    st('یک کاربر مهمان با نام و رمز بسازید.', '/ip hotspot user add name=guest password=guest123 profile=default', 'ip hotspot user add .*name=guest.*password=guest123.*profile=default', 'مهمان با guest / guest123 وارد می‌شود.', { nodes: ['isp'], links: [['r', 'isp']] }),
    st('کاربران Hotspot را ببینید.', '/ip hotspot user print', 'ip hotspot user print', 'Hotspot فعال است. 🏨')
  ] },

{ order: 130, slug: 'pppoe-server', icon: '🔌', title: 'سرور PPPoE برای مشترکین', story: 'ISP محلی: مشترک‌ها با نام کاربری و رمز وصل می‌شوند. پروفایل، سرور و کاربر می‌سازید.',
  nodes: [N('c1', 'مشترک ۱', 'pc', 70, 80), N('c2', 'مشترک ۲', 'pc', 70, 240), N('r', 'روتر ISP', 'router', 320, 160), N('isp', 'اینترنت', 'cloud', 550, 160)],
  links: [['c1', 'r'], ['c2', 'r'], ['r', 'isp']], start: { nodes: ['r'], links: [] },
  steps: [
    st('یک pool برای مشترکین بسازید: 10.20.0.100 تا 10.20.0.200', '/ip pool add name=pppoe-pool ranges=10.20.0.100-10.20.0.200', 'ip pool add .*name=pppoe-pool.*ranges=10\\.20\\.0\\.100-10\\.20\\.0\\.200', 'محدوده‌ی آدرس مشترکین آماده است.'),
    st('پروفایل PPPoE با local-address=10.20.0.1 و remote-address=pppoe-pool بسازید.', '/ppp profile add name=pppoe-profile local-address=10.20.0.1 remote-address=pppoe-pool', 'ppp profile add .*name=pppoe-profile.*local-address=10\\.20\\.0\\.1', 'پروفایل مشترکین ساخته شد.'),
    st('سرور PPPoE را روی ether2 (سمت مشترکین) بسازید.', '/interface pppoe-server server add interface=ether2 service-name=ISP default-profile=pppoe-profile disabled=no', 'pppoe-server server add .*interface=ether2.*default-profile=pppoe-profile', 'مشترک‌ها می‌توانند وصل شوند.', { nodes: ['c1'], links: [['c1', 'r']] }),
    st('یک کاربر PPPoE بسازید: user1 با رمز pass1', '/ppp secret add name=user1 password=pass1 service=pppoe profile=pppoe-profile', 'ppp secret add .*name=user1.*password=pass1.*service=pppoe', 'user1 می‌تواند وصل شود.', { nodes: ['c2'], links: [['c2', 'r']] }),
    st('اتصال‌های فعال PPPoE را ببینید.', '/ppp active print', 'ppp active print', 'دو مشترک وصل شدند. 🔌')
  ] },

{ order: 131, slug: 'bridge-vlan-filter', icon: '🌉', title: 'Bridge VLAN Filtering: VLAN روی یک Bridge', story: 'یک bridge با پورت‌های access و trunk: VLAN 10 و 20 را با bridge vlan تعریف می‌کنید و VLAN Filtering را روشن می‌کنید.',
  nodes: [N('pc1', 'VLAN 10', 'pc', 70, 80), N('pc2', 'VLAN 20', 'pc', 70, 240), N('sw', 'سوئیچ', 'router', 320, 160), N('r', 'روتر', 'router', 550, 160)],
  links: [['pc1', 'sw'], ['pc2', 'sw'], ['sw', 'r']], start: { nodes: ['sw'], links: [] },
  steps: [
    st('VLAN Filtering را روی bridge1 روشن کنید.', '/interface bridge set bridge1 vlan-filtering=yes', 'bridge set .*bridge1.*vlan-filtering=yes', 'bridge حالا VLANها را جدا می‌کند.'),
    st('پورت ether2 را access برای VLAN 10 کنید (pvid=10).', '/interface bridge port set [find interface=ether2] pvid=10', 'bridge port set .*interface=ether2.*pvid=10', 'ether2 فقط VLAN 10 را می‌بیند.', { nodes: ['pc1'], links: [['pc1', 'sw']] }),
    st('ether3 را access برای VLAN 20 کنید (pvid=20).', '/interface bridge port set [find interface=ether3] pvid=20', 'bridge port set .*interface=ether3.*pvid=20', 'ether3 فقط VLAN 20 را می‌بیند.', { nodes: ['pc2'], links: [['pc2', 'sw']] }),
    st('ether4 را trunk کنید: tagged برای VLAN 10 و 20.', '/interface bridge vlan add bridge=bridge1 vlan-ids=10 tagged=ether4 untagged=ether2', 'bridge vlan add .*bridge=bridge1.*vlan-ids=10.*tagged=ether4.*untagged=ether2', 'ترافیک VLAN 10 با تگ از ether4 می‌رود.', { nodes: ['r'], links: [['sw', 'r']] }),
    st('VLAN 20 را هم روی trunk اضافه کنید.', '/interface bridge vlan add bridge=bridge1 vlan-ids=20 tagged=ether4 untagged=ether3', 'bridge vlan add .*bridge=bridge1.*vlan-ids=20.*tagged=ether4.*untagged=ether3', 'هر دو VLAN روی trunk هستند.', W0, [w('vlan add .*vlan-ids=20.*untagged=ether2', 'ether2 متعلق به VLAN 10 است؛ untagged این VLAN باید ether3 باشد.')]),
    st('جدول VLAN bridge را ببینید.', '/interface bridge vlan print', 'bridge vlan print', 'VLANها درست چیده شدند. 🌉')
  ] },

{ order: 132, slug: 'mangle-connection-mark', icon: '🏷️', title: 'Mangle: علامت‌گذاری اتصال', story: 'می‌خواهید ترافیک VoIP را جدا کنید. اول اتصال را با connection-mark علامت می‌زنید و بعد بسته‌ها را با packet-mark.',
  nodes: [N('ph', 'تلفن VoIP', 'phone', 80, 150), N('r', 'روتر', 'router', 310, 150), N('isp', 'اینترنت', 'cloud', 545, 150)],
  links: [['ph', 'r'], ['r', 'isp']], start: { nodes: ['r'], links: [] },
  steps: [
    st('در chain=prerouting اتصال‌های UDP پورت 5060 را با connection-mark به نام voip-conn علامت بزنید.', '/ip firewall mangle add chain=prerouting action=mark-connection new-connection-mark=voip-conn protocol=udp dst-port=5060', 'ip firewall mangle add .*chain=prerouting.*action=mark-connection.*new-connection-mark=voip-conn.*protocol=udp.*dst-port=5060', 'اتصال‌های VoIP علامت خوردند.', { nodes: ['ph'], links: [['ph', 'r']] }),
    st('بسته‌های همان اتصال را با packet-mark به نام voip-pkt علامت بزنید.', '/ip firewall mangle add chain=prerouting action=mark-packet new-packet-mark=voip-pkt connection-mark=voip-conn passthrough=yes', 'ip firewall mangle add .*chain=prerouting.*action=mark-packet.*new-packet-mark=voip-pkt.*connection-mark=voip-conn', 'بسته‌ها هم علامت خوردند؛ Queue Tree از این علامت استفاده می‌کند.', { nodes: ['isp'], links: [['r', 'isp']] }),
    st('قوانین Mangle را ببینید.', '/ip firewall mangle print', 'ip firewall mangle print', 'علامت‌گذاری آماده است. 🏷️')
  ] },

{ order: 133, slug: 'queue-simple-limit', icon: '🚦', title: 'Simple Queue: محدودیت هر کاربر', story: 'سه کاربر داریم؛ برای هر کدام یک صف با سقف سرعت می‌سازید تا یکی کل پهنای‌باند را نخورد.',
  nodes: [N('pc1', 'کاربر ۱', 'pc', 70, 80), N('pc2', 'کاربر ۲', 'pc', 70, 240), N('r', 'روتر', 'router', 330, 160), N('isp', 'اینترنت', 'cloud', 550, 160)],
  links: [['pc1', 'r'], ['pc2', 'r'], ['r', 'isp']], start: { nodes: ['r'], links: [] },
  steps: [
    st('برای 192.168.10.50 یک صف با سقف 5M/10M بسازید.', '/queue simple add name=q-user1 target=192.168.10.50/32 max-limit=5M/10M', 'queue simple add .*name=q-user1.*target=192\\.168\\.10\\.50/32.*max-limit=5M/10M', 'کاربر ۱ سقف سرعت دارد.', { nodes: ['pc1'], links: [['pc1', 'r']] }),
    st('برای 192.168.10.51 صف دیگری با سقف 3M/6M بسازید.', '/queue simple add name=q-user2 target=192.168.10.51/32 max-limit=3M/6M', 'queue simple add .*name=q-user2.*target=192\\.168\\.10\\.51/32.*max-limit=3M/6M', 'کاربر ۲ هم محدود شد.', { nodes: ['pc2'], links: [['pc2', 'r']] }),
    st('صف‌ها را ببینید.', '/queue simple print', 'queue simple print', 'سرعت‌ها منصفانه شد. 🚦')
  ] },

{ order: 134, slug: 'netwatch-host', icon: '👁️', title: 'Netwatch: مراقب سرور باش', story: 'می‌خواهید اگر سرور داخلی خوابید، روتر خبر بدهد و یک قانون را عوض کند.',
  nodes: [N('r', 'روتر', 'router', 300, 150), N('srv', 'سرور داخلی', 'server', 540, 150)],
  links: [['r', 'srv']], start: { nodes: ['r'], links: [] },
  steps: [
    st('برای 192.168.10.20 یک Netwatch بسازید که هر 10 ثانیه ping کند.', '/tool netwatch add host=192.168.10.20 interval=10s', 'tool netwatch add .*host=192\\.168\\.10\\.20.*interval=10s', 'Netwatch شروع به تست کرد.', { nodes: ['srv'], links: [['r', 'srv']] }),
    st('Netwatch را ببینید و وضعیت up/down را چک کنید.', '/tool netwatch print', 'tool netwatch print', 'سرور بالا است. 👁️')
  ] },

{ order: 135, slug: 'firewall-icmp', icon: '🛡️', title: 'فایروال: اجازه‌ی Ping فقط از LAN', story: 'روتر به Ping از اینترنت جواب نمی‌دهد. اول Ping از LAN را مجاز می‌کنید، بعد از WAN را می‌بندید.',
  nodes: [N('pc', 'کاربر LAN', 'pc', 80, 150), N('r', 'روتر', 'router', 310, 150), N('isp', 'اینترنت', 'cloud', 545, 150)],
  links: [['pc', 'r'], ['r', 'isp']], start: { nodes: ['pc', 'r'], links: [['pc', 'r']] },
  steps: [
    st('Ping از LAN (ether2) را در chain=input مجاز کنید.', '/ip firewall filter add chain=input in-interface=ether2 protocol=icmp action=accept', 'ip firewall filter add .*chain=input.*in-interface=ether2.*protocol=icmp.*action=accept', 'کاربران داخلی می‌توانند روتر را ping کنند.', W0, [w('chain=input .*in-interface=ether1.*protocol=icmp.*action=accept', 'این قانون Ping از اینترنت را باز می‌کند؛ برای LAN باید in-interface=ether2 باشد.')]),
    st('Ping از اینترنت (ether1) را ببندید.', '/ip firewall filter add chain=input in-interface=ether1 protocol=icmp action=drop', 'ip firewall filter add .*chain=input.*in-interface=ether1.*protocol=icmp.*action=drop', 'از بیرون کسی جواب Ping نمی‌گیرد.', { nodes: ['isp'], links: [['r', 'isp']] }),
    st('قوانین را ببینید.', '/ip firewall filter print', 'ip firewall filter print', 'فایروال آماده است. 🛡️')
  ] }
];
