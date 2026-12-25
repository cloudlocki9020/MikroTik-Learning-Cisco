const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 101, slug: 'wifi-access-list', icon: '🛂', title: 'Wi-Fi: فقط دستگاه‌های مجاز (Access List)', story: 'فقط دو گوشی مشخص باید به Wi-Fi شرکت وصل شوند. آن‌ها را با MAC در Access List بگذارید و اتصال دستگاه‌های دیگر را با default-authentication=no ببندید. (توجه: MAC قابل جعل است؛ این لایه‌ی کمکی است و جای رمز WPA2 را نمی‌گیرد. بسته‌ی wireless کلاسیک)',
  nodes: [N('ok', 'گوشی مجاز', 'phone', 80, 70), N('bad', 'گوشی غیرمجاز', 'phone', 80, 260), N('ap', 'AP', 'router', 300, 165), N('net', 'اینترنت', 'cloud', 525, 165)],
  links: [['ok', 'ap'], ['bad', 'ap'], ['ap', 'net']], threat: [['bad', 'ap']], bad: [['bad', 'ap']],
  start: { nodes: ['bad', 'ap', 'net'], links: [['bad', 'ap'], ['ap', 'net']] },
  steps: [
    { goal: 'گوشی مجاز اول با MAC برابر AA:BB:CC:00:00:10 را روی wlan1 با authentication=yes در Access List بگذارید.', hint: '/interface wireless access-list add mac-address=AA:BB:CC:00:00:10 interface=wlan1 authentication=yes', expect: 'access-list add (?=.*mac-address=AA:BB:CC:00:00:10)(?=.*interface=wlan1)(?=.*authentication=yes)', wrong: [{ re: 'authentication=no', msg: 'برای مجاز کردن دستگاه باید authentication=yes باشد.' }], say: 'گوشی اول مجاز شد.', win: { nodes: ['ok'], links: [['ok', 'ap']] } },
    { goal: 'گوشی مجاز دوم (AA:BB:CC:00:00:11) را هم اضافه کنید.', hint: '/interface wireless access-list add mac-address=AA:BB:CC:00:00:11 interface=wlan1 authentication=yes', expect: 'access-list add (?=.*mac-address=AA:BB:CC:00:00:11)(?=.*interface=wlan1)(?=.*authentication=yes)', say: 'گوشی دوم هم مجاز شد.', win: { nodes: [], links: [] } },
    { goal: 'حالا دستگاه‌هایی که در Access List نیستند را ببندید: default-authentication=no روی wlan1.', hint: '/interface wireless set wlan1 default-authentication=no', expect: 'wireless set (?=.*wlan1)(?=.*default-authentication=no)', wrong: [{ re: 'default-authentication=yes', msg: 'با yes هر دستگاهی که در لیست نیست هم وصل می‌شود؛ برای بستن باید no باشد.' }], say: 'گوشی غیرمجاز دیگر وصل نمی‌شود. 🛂', win: { nodes: [], links: [], off: { nodes: [], links: [['bad', 'ap']] } } },
    { goal: 'کلاینت‌های متصل را ببینید.', hint: '/interface wireless registration-table print', expect: 'registration-table print', say: 'فقط دو گوشی مجاز دیده می‌شوند.', win: { nodes: [], links: [] } }
  ] },
{ order: 102, slug: 'port-scan', icon: '🔭', title: 'تشخیص اسکن پورت (PSD) و مسدودسازی', story: 'مهاجم قبل از حمله، پورت‌های روتر را اسکن می‌کند. با شرط psd آن‌ها را تشخیص دهید، به‌مدت ۲ هفته در یک Address List بگذارید و آن لیست را Drop کنید.',
  nodes: [N('att', 'اسکنر پورت', 'cloud', 80, 165), N('r', 'روتر', 'router', 295, 165), N('srv', 'سرور', 'server', 520, 165)],
  links: [['att', 'r'], ['r', 'srv']], threat: [['att', 'r']], bad: [['att', 'r']],
  start: { nodes: ['att', 'r', 'srv'], links: [['att', 'r'], ['r', 'srv']] },
  steps: [
    { goal: 'در chain=input اسکن TCP را با psd=21,3s,3,1 تشخیص دهید و آدرس مبدأ را 2w در لیست port-scanners بگذارید.', hint: '/ip firewall filter add chain=input protocol=tcp psd=21,3s,3,1 action=add-src-to-address-list address-list=port-scanners address-list-timeout=2w', expect: 'filter add (?=.*chain=input)(?=.*protocol=tcp)(?=.*psd=21,3s,3,1)(?=.*action=add-src-to-address-list)(?=.*address-list=port-scanners)(?=.*address-list-timeout=2w)', wrong: [{ re: 'action=drop', msg: 'اول مبدأ را به لیست اضافه کنید (add-src-to-address-list)؛ مسدودسازی در قانون بعدی می‌آید.' }], say: 'هر آدرسی که اسکن کند خودکار وارد لیست می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'آدرس‌های لیست port-scanners را در chain=input Drop کنید.', hint: '/ip firewall filter add chain=input src-address-list=port-scanners action=drop', expect: 'filter add (?=.*chain=input)(?=.*src-address-list=port-scanners)(?=.*action=drop)', say: 'اسکنر دیگر هیچ پورتی را نمی‌بیند. 🔭', win: { nodes: [], links: [], off: { nodes: [], links: [['att', 'r']] } } },
    { goal: 'اعضای لیست port-scanners را ببینید.', hint: '/ip firewall address-list print where list=port-scanners', expect: 'address-list print (?=.*list=port-scanners)', say: 'آدرس اسکنر با زمان انقضا (۲ هفته) دیده می‌شود.', win: { nodes: [], links: [] } }
  ] },
{ order: 103, slug: 'dns-redirect', icon: '🧲', title: 'اجبار کاربران به DNS روتر (Redirect)', story: 'بعضی کاربران DNS دستی (مثل 8.8.8.8) تنظیم می‌کنند و از فیلتر DNS شما رد می‌شوند. با NAT از نوع redirect همه‌ی درخواست‌های DNS شبکه‌ی داخلی را به خود روتر برگردانید.',
  nodes: [N('pc', 'کاربر با DNS دستی', 'pc', 80, 165), N('r', 'روتر', 'router', 295, 165), N('ext', 'DNS عمومی', 'cloud', 520, 165)],
  links: [['pc', 'r'], ['r', 'ext']], threat: [['r', 'ext']], bad: [['r', 'ext']],
  start: { nodes: ['pc', 'r', 'ext'], links: [['pc', 'r'], ['r', 'ext']] },
  steps: [
    { goal: 'DNS خود روتر را روی 1.1.1.1 بگذارید و درخواست کاربران را بپذیرد.', hint: '/ip dns set servers=1.1.1.1 allow-remote-requests=yes', expect: 'dns set (?=.*servers=1\\.1\\.1\\.1)(?=.*allow-remote-requests=yes)', wrong: [{ re: 'dns set(?!.*allow-remote-requests)', msg: 'برای اینکه روتر به کاربران DNS بدهد allow-remote-requests=yes لازم است.' }], say: 'روتر حالا سرور DNS کاربران می‌تواند باشد.', win: { nodes: [], links: [] } },
    { goal: 'درخواست UDP پورت 53 از لیست LAN را به خود روتر redirect کنید (to-ports=53).', hint: '/ip firewall nat add chain=dstnat protocol=udp dst-port=53 in-interface-list=LAN action=redirect to-ports=53', expect: 'nat add (?=.*chain=dstnat)(?=.*protocol=udp)(?=.*dst-port=53)(?=.*in-interface-list=LAN)(?=.*action=redirect)(?=.*to-ports=53)', wrong: [{ re: 'action=dst-nat', msg: 'redirect درخواست را به خود روتر برمی‌گرداند؛ dst-nat به آدرس مقصد دیگری نیاز دارد.' }, { re: 'chain=srcnat', msg: 'تغییر مقصد در chain=dstnat انجام می‌شود.' }], say: 'DNS روی UDP به روتر برمی‌گردد.', win: { nodes: [], links: [], off: { nodes: [], links: [['r', 'ext']] } } },
    { goal: 'همین کار را برای TCP پورت 53 هم انجام دهید.', hint: '/ip firewall nat add chain=dstnat protocol=tcp dst-port=53 in-interface-list=LAN action=redirect to-ports=53', expect: 'nat add (?=.*chain=dstnat)(?=.*protocol=tcp)(?=.*dst-port=53)(?=.*in-interface-list=LAN)(?=.*action=redirect)(?=.*to-ports=53)', wrong: [{ re: 'protocol=udp', msg: 'این‌جا قانون TCP را می‌نویسیم.' }], say: 'DNS روی TCP (پاسخ‌های بزرگ) هم برگشت داده شد. 🧲', win: { nodes: [], links: [] } },
    { goal: 'قوانین NAT را ببینید.', hint: '/ip firewall nat print', expect: 'nat print', say: 'شمارنده‌ی هر دو قانون با درخواست‌های DNS بالا می‌رود.', win: { nodes: [], links: [] } }
  ] },
{ order: 104, slug: 'packet-sniffer', icon: '🔬', title: 'ضبط بسته با Packet Sniffer', story: 'می‌خواهید ببینید چه بسته‌های ICMP از اینترفیس ether1 رد می‌شوند. Sniffer را با فیلتر تنظیم کنید، ضبط را شروع و متوقف کنید و فایل pcap را بیابید تا با Wireshark باز کنید.',
  nodes: [N('r', 'روتر', 'router', 300, 165), N('f', 'فایل pcap', 'server', 520, 165), N('pc', 'مدیر (Wireshark)', 'pc', 80, 165)],
  links: [['pc', 'r'], ['r', 'f']], bad: [['r', 'f']],
  start: { nodes: ['pc', 'r', 'f'], links: [['pc', 'r']] },
  steps: [
    { goal: 'فیلتر ضبط: filter-interface=ether1، filter-ip-protocol=icmp، file-name=cap.pcap و file-limit=1000KiB.', hint: '/tool sniffer set filter-interface=ether1 filter-ip-protocol=icmp file-name=cap.pcap file-limit=1000KiB', expect: 'sniffer set (?=.*filter-interface=ether1)(?=.*filter-ip-protocol=icmp)(?=.*file-name=cap\\.pcap)(?=.*file-limit=1000KiB)', wrong: [{ re: 'sniffer set(?!.*filter-)', msg: 'بدون فیلتر همه‌ی ترافیک ضبط می‌شود و فایل سریع پر می‌شود؛ filter-interface و filter-ip-protocol را بدهید.' }], say: 'فیلتر ضبط آماده شد.', win: { nodes: [], links: [] } },
    { goal: 'ضبط را شروع کنید.', hint: '/tool sniffer start', expect: 'sniffer start', say: 'ضبط شروع شد.', win: { nodes: [], links: [] } },
    { goal: 'بعد از چند Ping، ضبط را متوقف کنید.', hint: '/tool sniffer stop', expect: 'sniffer stop', say: 'ضبط متوقف شد و فایل ساخته شد.', win: { nodes: [], links: [['r', 'f']] } },
    { goal: 'فایل‌های روتر را ببینید تا cap.pcap را پیدا کنید.', hint: '/file print', expect: 'file print', say: 'cap.pcap را دانلود و با Wireshark باز کنید. 🔬', win: { nodes: [], links: [] } }
  ] },
{ order: 105, slug: 'snmp-setup', icon: '📈', title: 'نظارت با SNMP (امن)', story: 'سیستم نظارت شما (192.168.88.10) باید آمار روتر را با SNMP بخواند. SNMP را روشن کنید، community پیش‌فرض public را به نام دیگری و فقط‌خواندنی تبدیل و فقط به همان سرور محدود کنید و در فایروال فقط از همان سرور بپذیرید.',
  nodes: [N('nms', 'سرور نظارت', 'server', 80, 165), N('r', 'روتر', 'router', 300, 165), N('att', 'ناشناس', 'cloud', 520, 165)],
  links: [['nms', 'r'], ['att', 'r']], threat: [['att', 'r']], bad: [['nms', 'r']],
  start: { nodes: ['nms', 'r', 'att'], links: [['att', 'r']] },
  steps: [
    { goal: 'SNMP را فعال کنید: contact=admin@example.com و location=HQ.', hint: '/snmp set enabled=yes contact=admin@example.com location=HQ', expect: 'snmp set (?=.*enabled=yes)(?=.*contact=admin@example\\.com)(?=.*location=HQ)', say: 'SNMP روشن شد؛ ولی community پیش‌فرض public هنوز باز است.', win: { nodes: [], links: [] } },
    { goal: 'community پیش‌فرض را به name=monitor، فقط برای addresses=192.168.88.10/32، با read-access=yes و write-access=no تغییر دهید.', hint: '/snmp community set [find default=yes] name=monitor addresses=192.168.88.10/32 read-access=yes write-access=no', expect: 'community set (?=.*name=monitor)(?=.*addresses=192\\.168\\.88\\.10/32)(?=.*read-access=yes)(?=.*write-access=no)', wrong: [{ re: 'write-access=yes', msg: 'نظارت فقط باید بخواند؛ write-access=no.' }, { re: 'name=public', msg: 'public نام پیش‌فرض و حدس‌پذیر است؛ نام دیگری بگذارید.' }, { re: 'community set(?!.*addresses)', msg: 'community را به آدرس سرور نظارت محدود کنید: addresses=...' }], say: 'فقط سرور نظارت می‌تواند بخواند.', win: { nodes: [], links: [['nms', 'r']] } },
    { goal: 'در فایروال UDP پورت 161 را فقط از 192.168.88.10 بپذیرید.', hint: '/ip firewall filter add chain=input protocol=udp dst-port=161 src-address=192.168.88.10 action=accept', expect: 'filter add (?=.*chain=input)(?=.*protocol=udp)(?=.*dst-port=161)(?=.*src-address=192\\.168\\.88\\.10(?!\\d))(?=.*action=accept)', wrong: [{ re: 'protocol=tcp', msg: 'SNMP روی UDP پورت 161 است.' }], say: 'SNMP فقط از سرور نظارت پذیرفته می‌شود. 📈', win: { nodes: [], links: [], off: { nodes: [], links: [['att', 'r']] } } },
    { goal: 'تنظیمات SNMP را ببینید.', hint: '/snmp print', expect: 'snmp print', say: 'enabled و contact و location دیده می‌شود.', win: { nodes: [], links: [] } }
  ] },
{ order: 106, slug: 'graphing', icon: '📉', title: 'نمودار مصرف با Graphing', story: 'می‌خواهید نمودار ترافیک ether1 و مصرف CPU و حافظه را بدون نرم‌افزار جانبی ببینید. Graphing را فقط برای شبکه‌ی مدیریتی فعال و روی دیسک ذخیره کنید.',
  nodes: [N('adm', 'مدیر', 'pc', 80, 165), N('r', 'روتر', 'router', 300, 165), N('g', 'نمودارها', 'server', 520, 165)],
  links: [['adm', 'r'], ['r', 'g']], bad: [['r', 'g']],
  start: { nodes: ['adm', 'r', 'g'], links: [['adm', 'r']] },
  steps: [
    { goal: 'نمودار اینترفیس ether1: allow-address=192.168.88.0/24 و store-on-disk=yes.', hint: '/tool graphing interface add interface=ether1 allow-address=192.168.88.0/24 store-on-disk=yes', expect: 'graphing interface add (?=.*interface=ether1)(?=.*allow-address=192\\.168\\.88\\.0/24)(?=.*store-on-disk=yes)', wrong: [{ re: 'allow-address=0\\.0\\.0\\.0/0', msg: 'allow-address=0.0.0.0/0 نمودار را برای کل اینترنت باز می‌کند؛ فقط شبکه‌ی مدیریت.' }], say: 'نمودار ترافیک ether1 ساخته شد.', win: { nodes: [], links: [['r', 'g']] } },
    { goal: 'نمودار منابع (CPU، حافظه، دیسک) را با همان محدودیت و store-on-disk=yes بسازید.', hint: '/tool graphing resource add allow-address=192.168.88.0/24 store-on-disk=yes', expect: 'graphing resource add (?=.*allow-address=192\\.168\\.88\\.0/24)(?=.*store-on-disk=yes)', say: 'نمودار منابع هم ساخته شد.', win: { nodes: [], links: [] } },
    { goal: 'سرویس www (که نمودارها را نشان می‌دهد) را به 192.168.88.0/24 محدود کنید.', hint: '/ip service set www address=192.168.88.0/24', expect: 'ip service set www (?=.*address=192\\.168\\.88\\.0/24)', say: 'نمودارها فقط از شبکه‌ی داخلی در آدرس /graphs دیده می‌شوند. 📉', win: { nodes: [], links: [] } },
    { goal: 'نمودارهای اینترفیس را فهرست کنید.', hint: '/tool graphing interface print', expect: 'graphing interface print', say: 'هر نمودار با اینترفیس و آدرس مجاز دیده می‌شود.', win: { nodes: [], links: [] } }
  ] },
{ order: 107, slug: 'eoip-bridge', icon: '🧵', title: 'EoIP: یک LAN واحد بین دو شعبه', story: 'دو شعبه باید در یک شبکه‌ی لایه ۲ باشند (مثلاً یک زیرشبکه). با EoIP فریم‌های اترنت را روی لینک IP حمل کنید و تونل را با پورت LAN در یک Bridge بگذارید. (EoIP رمزنگاری ندارد.)',
  nodes: [N('la', 'LAN شعبه A', 'pc', 60, 165), N('ra', 'R-A', 'router', 210, 165), N('net', 'اینترنت', 'cloud', 365, 165), N('rb', 'R-B', 'router', 510, 165), N('lb', 'LAN شعبه B', 'pc', 600, 60)],
  links: [['la', 'ra'], ['ra', 'net'], ['net', 'rb'], ['rb', 'lb'], ['ra', 'rb']], bad: [['ra', 'rb']], labels: [{ link: ['ra', 'rb'], text: 'EoIP tunnel-id=10' }],
  start: { nodes: ['la', 'ra', 'net', 'rb', 'lb'], links: [['la', 'ra'], ['ra', 'net'], ['net', 'rb'], ['rb', 'lb']] },
  steps: [
    { goal: 'روی R-A تونل EoIP بسازید: name=eoip-b، remote-address=198.51.100.2، tunnel-id=10.', hint: '/interface eoip add name=eoip-b remote-address=198.51.100.2 tunnel-id=10', expect: 'eoip add (?=.*name=eoip-b)(?=.*remote-address=198\\.51\\.100\\.2(?!\\d))(?=.*tunnel-id=10(?!\\d))', wrong: [{ re: 'eoip add(?!.*tunnel-id)', msg: 'tunnel-id باید دو سر تونل یکسان باشد؛ بدون آن همتا شناخته نمی‌شود.' }], say: 'اینترفیس EoIP ساخته شد.', win: { nodes: [], links: [] } },
    { goal: 'یک Bridge به نام bridge-l2 بسازید.', hint: '/interface bridge add name=bridge-l2', expect: 'bridge add (?=.*name=bridge-l2)', say: 'Bridge برای یکی کردن LAN و تونل.', win: { nodes: [], links: [] } },
    { goal: 'تونل eoip-b را عضو bridge-l2 کنید.', hint: '/interface bridge port add bridge=bridge-l2 interface=eoip-b', expect: 'bridge port add (?=.*bridge=bridge-l2)(?=.*interface=eoip-b)', say: 'تونل وارد Bridge شد.', win: { nodes: [], links: [] } },
    { goal: 'پورت LAN یعنی ether2 را هم عضو bridge-l2 کنید.', hint: '/interface bridge port add bridge=bridge-l2 interface=ether2', expect: 'bridge port add (?=.*bridge=bridge-l2)(?=.*interface=ether2)', wrong: [{ re: 'interface=ether1', msg: 'ether1 سمت اینترنت است؛ پورت LAN را (ether2) عضو Bridge کنید.' }], say: 'دو LAN حالا یک شبکه‌ی لایه ۲ هستند. 🧵', win: { nodes: [], links: [['ra', 'rb']] } },
    { goal: 'وضعیت EoIP را ببینید.', hint: '/interface eoip print', expect: 'eoip print', say: 'علامت R یعنی تونل running است.', win: { nodes: [], links: [] } }
  ] },
{ order: 108, slug: 'gre-tunnel', icon: '🚇', title: 'GRE: تونل لایه ۳ بین دو شعبه', story: 'GRE یک تونل IP-in-IP ساده با قابلیت حمل پروتکل‌های مسیریابی است ولی رمزنگاری ندارد؛ با ipsec-secret آن را رمزنگاری کنید. تونل بسازید، به دو سر آدرس بدهید و مسیر شبکه‌ی شعبه‌ی B را از تونل بگذرانید.',
  nodes: [N('la', 'LAN-A', 'pc', 60, 165), N('ra', 'R-A', 'router', 210, 165), N('net', 'اینترنت', 'cloud', 365, 165), N('rb', 'R-B', 'router', 510, 165), N('lb', 'LAN-B', 'pc', 600, 60)],
  links: [['la', 'ra'], ['ra', 'net'], ['net', 'rb'], ['rb', 'lb'], ['ra', 'rb']], bad: [['ra', 'rb'], ['rb', 'lb']],
  start: { nodes: ['la', 'ra', 'net', 'rb', 'lb'], links: [['la', 'ra'], ['ra', 'net'], ['net', 'rb']] },
  steps: [
    { goal: 'تونل GRE: name=gre-b، local-address=203.0.113.2، remote-address=198.51.100.2 و ipsec-secret برای رمزنگاری.', hint: '/interface gre add name=gre-b local-address=203.0.113.2 remote-address=198.51.100.2 ipsec-secret=CHANGE-ME', expect: 'gre add (?=.*name=gre-b)(?=.*local-address=203\\.0\\.113\\.2(?!\\d))(?=.*remote-address=198\\.51\\.100\\.2(?!\\d))(?=.*ipsec-secret=\\S+)', wrong: [{ re: 'gre add(?!.*ipsec-secret)', msg: 'GRE به‌تنهایی رمزنگاری ندارد و محتوا خوانا می‌رود؛ ipsec-secret را اضافه کنید.' }, { re: 'gre add(?!.*local-address)', msg: 'آدرس عمومی خودتان را با local-address بدهید.' }], say: 'تونل GRE رمزنگاری‌شده ساخته شد.', win: { nodes: [], links: [['ra', 'rb']] } },
    { goal: 'به gre-b آدرس 10.9.9.1/30 بدهید.', hint: '/ip address add address=10.9.9.1/30 interface=gre-b', expect: 'ip address add (?=.*address=10\\.9\\.9\\.1/30)(?=.*interface=gre-b)', say: 'سر تونل آدرس گرفت.', win: { nodes: [], links: [] } },
    { goal: 'مسیر 192.168.20.0/24 را از طریق gateway=10.9.9.2 (سر دیگر تونل) بسازید.', hint: '/ip route add dst-address=192.168.20.0/24 gateway=10.9.9.2', expect: 'route add (?=.*dst-address=192\\.168\\.20\\.0/24)(?=.*gateway=10\\.9\\.9\\.2(?!\\d))', wrong: [{ re: 'gateway=10\\.9\\.9\\.1(?!\\d)', msg: 'gateway سر دیگر تونل است (10.9.9.2)، نه آدرس خود شما.' }], say: 'ترافیک LAN-B از تونل می‌گذرد. 🚇', win: { nodes: [], links: [['rb', 'lb']] } },
    { goal: 'اینترفیس‌های GRE را ببینید.', hint: '/interface gre print', expect: 'gre print', say: 'وضعیت running و آدرس‌های دو سر دیده می‌شود.', win: { nodes: [], links: [] } }
  ] },
{ order: 109, slug: 'l2tp-client', icon: '📲', title: 'اتصال به VPN با L2TP Client', story: 'روتر شعبه باید با L2TP/IPsec به سرور دفتر (203.0.113.5) وصل شود، مسیر شبکه‌ی دفتر را از تونل بگذراند و NAT روی تونل بگذارد.',
  nodes: [N('lan', 'شعبه', 'pc', 70, 165), N('r', 'روتر شعبه', 'router', 240, 165), N('net', 'اینترنت', 'cloud', 400, 165), N('hq', 'سرور VPN دفتر', 'server', 560, 165)],
  links: [['lan', 'r'], ['r', 'net'], ['net', 'hq'], ['r', 'hq']], bad: [['r', 'hq']], labels: [{ link: ['r', 'hq'], text: 'L2TP/IPsec' }],
  start: { nodes: ['lan', 'r', 'net', 'hq'], links: [['lan', 'r'], ['r', 'net'], ['net', 'hq']] },
  steps: [
    { goal: 'L2TP Client: name=l2tp-out1، connect-to=203.0.113.5، user=vpn1، use-ipsec=yes و ipsec-secret.', hint: '/interface l2tp-client add name=l2tp-out1 connect-to=203.0.113.5 user=vpn1 password=CHANGE-ME use-ipsec=yes ipsec-secret=CHANGE-ME disabled=no', expect: 'l2tp-client add (?=.*name=l2tp-out1)(?=.*connect-to=203\\.0\\.113\\.5(?!\\d))(?=.*user=\\S+)(?=.*use-ipsec=yes)(?=.*ipsec-secret=\\S+)', wrong: [{ re: 'use-ipsec=no', msg: 'L2TP به‌تنهایی رمزنگاری ندارد؛ use-ipsec=yes.' }, { re: 'l2tp-client add(?!.*connect-to)', msg: 'آدرس سرور را با connect-to بدهید.' }], say: 'اتصال به سرور VPN برقرار شد.', win: { nodes: [], links: [['r', 'hq']] } },
    { goal: 'مسیر شبکه‌ی دفتر (192.168.10.0/24) را از طریق gateway=l2tp-out1 بسازید.', hint: '/ip route add dst-address=192.168.10.0/24 gateway=l2tp-out1', expect: 'route add (?=.*dst-address=192\\.168\\.10\\.0/24)(?=.*gateway=l2tp-out1)', say: 'ترافیک دفتر از تونل می‌رود.', win: { nodes: [], links: [] } },
    { goal: 'روی تونل Masquerade بسازید (out-interface=l2tp-out1).', hint: '/ip firewall nat add chain=srcnat out-interface=l2tp-out1 action=masquerade', expect: 'nat add (?=.*chain=srcnat)(?=.*out-interface=l2tp-out1)(?=.*action=masquerade)', wrong: [{ re: 'out-interface=ether1', msg: 'خروج به سمت دفتر از اینترفیس تونل (l2tp-out1) است.' }], say: 'کاربران شعبه با آدرس تونل به دفتر می‌رسند. 📲', win: { nodes: [], links: [] } },
    { goal: 'وضعیت L2TP Client را ببینید.', hint: '/interface l2tp-client print', expect: 'l2tp-client print', say: 'علامت R یعنی متصل است.', win: { nodes: [], links: [] } }
  ] },
{ order: 110, slug: 'hotspot-radius', icon: '🛰️', title: 'Hotspot با احراز هویت RADIUS', story: 'به‌جای ساختن کاربر روی خود روتر، حساب‌ها روی یک سرور RADIUS مرکزی (192.168.88.20) نگهداری می‌شوند. روتر را به RADIUS وصل و Hotspot را برای استفاده از آن تنظیم کنید.',
  nodes: [N('g', 'مهمان', 'phone', 80, 165), N('r', 'روتر Hotspot', 'router', 300, 165), N('rad', 'سرور RADIUS', 'server', 520, 165)],
  links: [['g', 'r'], ['r', 'rad']], bad: [['r', 'rad']],
  start: { nodes: ['g', 'r', 'rad'], links: [['g', 'r']] },
  steps: [
    { goal: 'سرور RADIUS: service=hotspot، address=192.168.88.20 و secret.', hint: '/radius add service=hotspot address=192.168.88.20 secret=CHANGE-ME', expect: 'radius add (?=.*service=hotspot)(?=.*address=192\\.168\\.88\\.20(?!\\d))(?=.*secret=\\S+)', wrong: [{ re: 'service=(?!hotspot)', msg: 'این RADIUS برای Hotspot است: service=hotspot.' }, { re: 'radius add(?!.*secret)', msg: 'رمز مشترک (secret) با سرور RADIUS لازم است.' }], say: 'روتر سرور RADIUS را می‌شناسد.', win: { nodes: [], links: [['r', 'rad']] } },
    { goal: 'در پروفایل hsprof1 استفاده از RADIUS را روشن کنید.', hint: '/ip hotspot profile set hsprof1 use-radius=yes', expect: 'hotspot profile set (?=.*hsprof1)(?=.*use-radius=yes)', wrong: [{ re: 'use-radius=no', msg: 'برای احراز هویت با RADIUS باید use-radius=yes باشد.' }], say: 'کاربران حالا از روی RADIUS تأیید می‌شوند. 🛰️', win: { nodes: [], links: [] } },
    { goal: 'سرورهای RADIUS را ببینید.', hint: '/radius print', expect: 'radius print', say: 'سرور با service=hotspot دیده می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'پروفایل‌های Hotspot را ببینید.', hint: '/ip hotspot profile print', expect: 'hotspot profile print', say: 'ستون use-radius برای hsprof1 برابر yes است.', win: { nodes: ['g'], links: [['g', 'r']] } }
  ] },
{ order: 111, slug: 'upnp', icon: '🔌', title: 'UPnP: باز کردن خودکار پورت (با احتیاط)', story: 'بازی‌ها و برنامه‌های داخلی می‌خواهند خودشان پورت باز کنند. UPnP این کار را خودکار می‌کند ولی اگر برنامه‌ی مخرب در شبکه باشد بدون اطلاع شما پورت‌ها را به اینترنت باز می‌کند. با تعیین دقیق اینترفیس‌های external و internal فعالش کنید.',
  nodes: [N('app', 'برنامه‌ی داخلی', 'pc', 80, 165), N('r', 'روتر', 'router', 300, 165), N('net', 'اینترنت', 'cloud', 520, 165)],
  links: [['app', 'r'], ['r', 'net']], bad: [],
  start: { nodes: ['app', 'r', 'net'], links: [['app', 'r'], ['r', 'net']] },
  steps: [
    { goal: 'UPnP را فعال کنید.', hint: '/ip upnp set enabled=yes', expect: 'upnp set (?=.*enabled=yes)', say: 'سرویس UPnP روشن شد؛ ولی هنوز اینترفیس‌ها مشخص نیستند.', win: { nodes: [], links: [] } },
    { goal: 'ether1 (سمت اینترنت) را به‌عنوان external تعریف کنید.', hint: '/ip upnp interfaces add interface=ether1 type=external', expect: 'upnp interfaces add (?=.*interface=ether1)(?=.*type=external)', wrong: [{ re: 'type=internal', msg: 'ether1 سمت اینترنت است و باید external باشد.' }], say: 'پورت‌ها روی این اینترفیس باز می‌شوند.', win: { nodes: [], links: [] } },
    { goal: 'bridge (شبکه‌ی داخلی) را internal تعریف کنید.', hint: '/ip upnp interfaces add interface=bridge type=internal', expect: 'upnp interfaces add (?=.*interface=bridge)(?=.*type=internal)', wrong: [{ re: 'type=external', msg: 'شبکه‌ی داخلی باید internal باشد؛ external برای اینترنت است.' }], say: 'درخواست‌ها فقط از شبکه‌ی داخلی پذیرفته می‌شوند. 🔌', win: { nodes: [], links: [] } },
    { goal: 'نگاشت‌هایی که UPnP ساخته را ببینید (و بررسی کنید ناخواسته نباشد).', hint: '/ip upnp print', expect: 'upnp print', say: 'اگر نگاشت ناشناس دیدید، UPnP را غیرفعال کنید و پورت‌ها را دستی باز کنید.', win: { nodes: [], links: [] } }
  ] },
{ order: 112, slug: 'ip-cloud', icon: '☁️', title: 'DDNS با IP Cloud', story: 'ISP هر چند روز آدرس عمومی شما را عوض می‌کند. با IP Cloud یک نام ثابت می‌گیرید تا همیشه بتوانید به روتر دسترسی داشته باشید، ولی Winbox را فقط به آدرس‌های مدیر باز کنید.',
  nodes: [N('adm', 'مدیر در سفر', 'pc', 80, 165), N('cloud', 'سرویس DDNS', 'cloud', 300, 60), N('r', 'روتر', 'router', 520, 165)],
  links: [['adm', 'r'], ['r', 'cloud']], bad: [['r', 'cloud']],
  start: { nodes: ['adm', 'cloud', 'r'], links: [] },
  steps: [
    { goal: 'DDNS را در IP Cloud فعال کنید.', hint: '/ip cloud set ddns-enabled=yes', expect: 'ip cloud set (?=.*ddns-enabled=yes)', say: 'روتر آدرس عمومی خود را به سرویس MikroTik گزارش می‌دهد.', win: { nodes: [], links: [['r', 'cloud']] } },
    { goal: 'وضعیت IP Cloud را ببینید.', hint: '/ip cloud print', expect: 'ip cloud print', say: 'dns-name (مثلاً xxxx.sn.mynetname.net) و آدرس عمومی دیده می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'Address List به نام admins را با آدرس 198.51.100.77 بسازید.', hint: '/ip firewall address-list add list=admins address=198.51.100.77', expect: 'address-list add (?=.*list=admins)(?=.*address=198\\.51\\.100\\.77(?!\\d))', say: 'آدرس مدیر ثبت شد.', win: { nodes: [], links: [] } },
    { goal: 'Winbox (TCP 8291) را فقط برای لیست admins در chain=input مجاز کنید.', hint: '/ip firewall filter add chain=input protocol=tcp dst-port=8291 src-address-list=admins action=accept', expect: 'filter add (?=.*chain=input)(?=.*protocol=tcp)(?=.*dst-port=8291)(?=.*src-address-list=admins)(?=.*action=accept)', wrong: [{ re: 'filter add(?!.*src-address-list)', msg: 'بدون محدودیت مبدأ، Winbox برای کل اینترنت باز می‌شود؛ src-address-list=admins.' }], say: 'مدیر با نام ثابت و از آدرس مجاز به روتر می‌رسد. ☁️', win: { nodes: [], links: [['adm', 'r']] } }
  ] },
{ order: 113, slug: 'script-cleanup', icon: '📜', title: 'اولین اسکریپت: پاک‌سازی خودکار لیست موقت', story: 'در Address List به نام temp آدرس‌های موقت جمع می‌شوند. اسکریپتی بنویسید که همه‌ی آن‌ها را پاک کند، یک بار اجرایش کنید و هر ساعت با Scheduler خودکارش کنید.',
  nodes: [N('s', 'اسکریپت', 'server', 80, 165), N('r', 'روتر', 'router', 300, 165), N('t', 'زمان‌بند', 'cloud', 520, 165)],
  links: [['s', 'r'], ['r', 't']], bad: [['s', 'r'], ['r', 't']],
  start: { nodes: ['s', 'r', 't'], links: [] },
  steps: [
    { goal: 'چند آدرس موقت در لیست temp بگذارید: 198.51.100.7.', hint: '/ip firewall address-list add list=temp address=198.51.100.7', expect: 'address-list add (?=.*list=temp)(?=.*address=198\\.51\\.100\\.7(?!\\d))', say: 'لیست موقت پر شد.', win: { nodes: [], links: [] } },
    { goal: 'اسکریپت clear-temp را بسازید که همه‌ی موارد لیست temp را حذف کند.', hint: '/system script add name=clear-temp source="/ip firewall address-list remove [find list=temp]"', expect: 'script add (?=.*name=clear-temp)(?=.*source=)(?=.*address-list remove)(?=.*list=temp)', wrong: [{ re: 'script add(?!.*source)', msg: 'متن اسکریپت را با source="..." بدهید.' }, { re: 'address-list print', msg: 'print فقط نمایش می‌دهد؛ برای پاک کردن remove لازم است.' }], say: 'اسکریپت ذخیره شد.', win: { nodes: [], links: [['s', 'r']] } },
    { goal: 'اسکریپت را یک بار اجرا کنید.', hint: '/system script run clear-temp', expect: '^/?system script run (?:number=)?clear-temp$', say: 'همه‌ی موارد لیست temp پاک شد.', win: { nodes: [], links: [] } },
    { goal: 'Scheduler به نام hourly-clean بسازید: interval=1h و on-event=clear-temp.', hint: '/system scheduler add name=hourly-clean interval=1h on-event=clear-temp', expect: 'scheduler add (?=.*name=hourly-clean)(?=.*interval=1h)(?=.*on-event=clear-temp)', wrong: [{ re: 'interval=1d', msg: 'این‌جا هر ساعت لازم است: interval=1h.' }], say: 'هر ساعت خودکار پاک‌سازی می‌شود. 📜', win: { nodes: [], links: [['r', 't']] } },
    { goal: 'اسکریپت‌های روتر را ببینید.', hint: '/system script print', expect: 'script print', say: 'تعداد اجراها (run-count) و آخرین اجرا دیده می‌شود.', win: { nodes: [], links: [] } }
  ] },
{ order: 114, slug: 'hide-discovery', icon: '🙈', title: 'پنهان کردن روتر از شبکه‌ی بیرونی (Discovery)', story: 'پروتکل‌های کشف همسایه (MNDP/CDP/LLDP) و MAC-Server روی همه‌ی اینترفیس‌ها اطلاعات روتر (نام، نسخه، MAC) را پخش می‌کنند. آن‌ها را فقط به شبکه‌ی داخلی (لیست LAN) محدود کنید.',
  nodes: [N('att', 'شبکه‌ی بیرونی', 'cloud', 80, 165), N('r', 'روتر', 'router', 300, 165), N('adm', 'مدیر داخلی', 'pc', 520, 165)],
  links: [['att', 'r'], ['r', 'adm']], threat: [['att', 'r']], bad: [['att', 'r']],
  start: { nodes: ['att', 'r', 'adm'], links: [['att', 'r'], ['r', 'adm']] },
  steps: [
    { goal: 'کشف همسایه را فقط روی لیست LAN فعال کنید.', hint: '/ip neighbor discovery-settings set discover-interface-list=LAN', expect: 'discovery-settings set (?=.*discover-interface-list=LAN)', wrong: [{ re: 'discover-interface-list=all', msg: 'all یعنی روی همه‌ی اینترفیس‌ها از جمله سمت اینترنت؛ LAN بنویسید.' }], say: 'روتر روی اینترنت خودش را معرفی نمی‌کند.', win: { nodes: [], links: [] } },
    { goal: 'MAC-Server (Telnet روی لایه ۲) را فقط به LAN محدود کنید.', hint: '/tool mac-server set allowed-interface-list=LAN', expect: 'mac-server set (?=.*allowed-interface-list=LAN)', say: 'MAC-Telnet فقط از داخل.', win: { nodes: [], links: [] } },
    { goal: 'MAC-Winbox را هم فقط به LAN محدود کنید.', hint: '/tool mac-server mac-winbox set allowed-interface-list=LAN', expect: 'mac-winbox set (?=.*allowed-interface-list=LAN)', say: 'MAC-Winbox هم فقط از داخل. 🙈', win: { nodes: [], links: [], off: { nodes: [], links: [['att', 'r']] } } },
    { goal: 'همسایه‌های دیده‌شده را فهرست کنید.', hint: '/ip neighbor print', expect: 'ip neighbor print', say: 'فقط دستگاه‌های شبکه‌ی داخلی دیده می‌شوند.', win: { nodes: [], links: [] } }
  ] }
];
