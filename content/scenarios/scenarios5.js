const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 10, slug: 'vlan', icon: '🧩', title: 'VLAN: جدا کردن شبکه‌ها', story: 'فروش، مهمان‌ها و دوربین‌ها روی یک سوئیچ‌اند. آن‌ها را با VLAN از هم جدا کنید تا مهمان‌ها به شبکه‌ی فروش دسترسی نداشته باشند.',
  nodes: [N('r', 'روتر', 'router', 100, 165), N('sw', 'سوئیچ', 'switch', 300, 165), N('s', 'فروش', 'pc', 530, 60), N('g', 'مهمان', 'phone', 530, 170), N('cam', 'دوربین', 'cam', 530, 270)],
  links: [['r', 'sw'], ['sw', 's'], ['sw', 'g'], ['sw', 'cam']], labels: [{ link: ['sw', 's'], text: 'VLAN 10' }, { link: ['sw', 'g'], text: 'VLAN 20' }, { link: ['sw', 'cam'], text: 'VLAN 10' }],
  bad: [], start: { nodes: ['r'], links: [] },
  steps: [
    { goal: 'Bridge با نام bridge1 و vlan-filtering فعال بسازید.', hint: '/interface bridge add name=bridge1 vlan-filtering=yes', expect: 'bridge (add|set) .*vlan-filtering=yes', wrong: [{ re: 'bridge (add|set)(?!.*vlan-filtering)', msg: 'گزینه‌ی vlan-filtering=yes را فراموش نکنید.' }], say: 'سوئیچ مجازی آماده است.', win: { nodes: ['sw'], links: [['r', 'sw']] } },
    { goal: 'اینترفیس vlan10 با vlan-id=10 روی bridge1 بسازید.', hint: '/interface vlan add name=vlan10 vlan-id=10 interface=bridge1', expect: '(?=.*interface=bridge1)(?:vlan add .*vlan-id=10)', wrong: [{ re: 'vlan add(?!.*vlan-id)', msg: 'vlan-id لازم است؛ همان شماره‌ی VLAN.' }], say: 'شبکه‌ی فروش ساخته شد.', win: { nodes: ['s'], links: [['sw', 's']] } },
    { goal: 'اینترفیس vlan20 با vlan-id=20 برای مهمان‌ها بسازید.', hint: '/interface vlan add name=vlan20 vlan-id=20 interface=bridge1', expect: '(?=.*interface=\\S+)(?:vlan add .*vlan-id=20)', say: 'شبکه‌ی مهمان هم ساخته شد.', win: { nodes: ['g'], links: [['sw', 'g']] } },
    { goal: 'به vlan10 آدرس 10.10.10.1/24 بدهید.', hint: '/ip address add address=10.10.10.1/24 interface=vlan10', expect: 'ip address add .*10\\.10\\.10\\.1/24 .*vlan10', say: 'دوربین‌ها هم به شبکه‌ی فروش پیوستند.', win: { nodes: ['cam'], links: [['sw', 'cam']] } },
    { goal: 'ترافیک از vlan20 به vlan10 را Drop کنید.', hint: '/ip firewall filter add chain=forward in-interface=vlan20 out-interface=vlan10 action=drop', expect: 'filter add .*chain=forward .*in-interface=vlan20 .*out-interface=vlan10 .*action=drop', say: 'مهمان‌ها دیگر به فروش دسترسی ندارند. 🧩', win: { nodes: [], links: [] } }
  ] },
{ order: 11, slug: 'port-forward', icon: '🌐', title: 'Port Forward: وب‌سرور داخلی', story: 'وب‌سرور شرکت داخل شبکه است. اجازه دهید کاربران اینترنت از طریق پورت ۸۰ روتر به آن برسند.',
  nodes: [N('isp', 'کاربر اینترنت', 'cloud', 85, 165), N('r', 'روتر', 'router', 300, 165), N('srv', 'وب‌سرور', 'server', 525, 165)],
  links: [['isp', 'r'], ['r', 'srv']], labels: [{ link: ['r', 'srv'], text: '192.168.88.10:80' }, { link: ['isp', 'r'], text: 'TCP 80' }],
  bad: [], start: { nodes: ['isp', 'r'], links: [['isp', 'r']] },
  steps: [
    { goal: 'به شبکه‌ی داخلی آدرس 192.168.88.1/24 بدهید.', hint: '/ip address add address=192.168.88.1/24 interface=bridge', expect: '(?=.*interface=\\S+)(?:ip address add .*192\\.168\\.88\\.1/24)', say: 'سرور حالا در شبکه‌ی داخلی دیده می‌شود.', win: { nodes: ['srv'], links: [['r', 'srv']] } },
    { goal: 'قانون dst-nat: پورت 80 از ether1 به 192.168.88.10 هدایت شود.', hint: '/ip firewall nat add chain=dstnat protocol=tcp dst-port=80 in-interface=ether1 action=dst-nat to-addresses=192.168.88.10 to-ports=80', expect: '(?=.*protocol=\\S+)(?=.*dst-port=80)(?=.*in-interface=ether1)(?:nat add .*chain=dstnat .*action=dst-nat .*to-addresses=192\\.168\\.88\\.10)', wrong: [{ re: 'chain=srcnat', msg: 'ورودی از اینترنت با chain=dstnat نوشته می‌شود، نه srcnat.' }, { re: 'to-addresses=(?!192\\.168\\.88\\.10)', msg: 'to-addresses باید IP سرور داخلی یعنی 192.168.88.10 باشد.' }], say: 'درخواست‌های پورت ۸۰ به سرور می‌رسند.', win: { nodes: [], links: [] } },
    { goal: 'در chain=forward ترافیک dstnat را مجاز کنید.', hint: '/ip firewall filter add chain=forward connection-nat-state=dstnat action=accept', expect: 'filter add .*chain=forward .*connection-nat-state=dstnat', wrong: [{ re: 'chain=input', msg: 'ترافیک عبوری به سرور داخلی در chain=forward است.' }], say: 'فایروال راه را باز کرد.', win: { nodes: [], links: [] } },
    { goal: 'قوانین NAT را ببینید و فعال بودن قانون را بررسی کنید.', hint: '/ip firewall nat print', expect: 'nat print', say: 'شمارنده‌ی قانون بالا می‌رود: سایت از اینترنت باز می‌شود. 🌐', win: { nodes: [], links: [] } }
  ] },
{ order: 12, slug: 'secure-router', icon: '🔒', title: 'ایمن‌سازی روتر در برابر مهاجم', story: 'یک مهاجم در اینترنت مدام به روتر شما حمله می‌کند. با چند تنظیم ساده راه او را ببندید.',
  nodes: [N('att', 'مهاجم', 'cloud', 85, 165), N('r', 'روتر', 'router', 300, 165), N('adm', 'مدیر شبکه', 'pc', 525, 165)],
  links: [['att', 'r'], ['r', 'adm']], threat: [['att', 'r']], bad: [['att', 'r']], labels: [{ link: ['r', 'adm'], text: '192.168.88.0/24' }],
  start: { nodes: ['att', 'r', 'adm'], links: [['att', 'r'], ['r', 'adm']] },
  steps: [
    { goal: 'برای admin یک رمز قوی بگذارید (نه 1234 و نه admin).', hint: '/user set admin password=MyS3cure!Pass', expect: 'user set .*password=(?!1234|admin|123456)', wrong: [{ re: 'password=(1234|admin|123456)', msg: 'این رمز ضعیف است و در اولین حدس شکسته می‌شود!' }], say: 'قفل اول: رمز قوی.', win: { nodes: [], links: [] } },
    { goal: 'سرویس‌های ناامن telnet و ftp را غیرفعال کنید.', hint: '/ip service disable telnet,ftp', expect: 'ip service disable .*telnet', say: 'قفل دوم: سرویس‌های رمزنشده بسته شد.', win: { nodes: [], links: [] } },
    { goal: 'Winbox را فقط به شبکه‌ی 192.168.88.0/24 محدود کنید.', hint: '/ip service set winbox address=192.168.88.0/24', expect: 'ip service set winbox .*address=192\\.168\\.88\\.0/24', say: 'قفل سوم: مدیریت فقط از داخل.', win: { nodes: [], links: [] } },
    { goal: 'کشف همسایه (Neighbor Discovery) را خاموش کنید.', hint: '/ip neighbor discovery-settings set discover-interface-list=none', expect: 'discovery-settings set .*discover-interface-list=none', say: 'روتر دیگر خودش را اعلام نمی‌کند.', win: { nodes: [], links: [] } },
    { goal: 'ورودی روتر از ether1 را Drop کنید.', hint: '/ip firewall filter add chain=input in-interface=ether1 action=drop', expect: 'filter add .*chain=input .*in-interface=ether1 .*action=drop', say: 'مهاجم بیرون ماند. 🛡️', win: { nodes: [], links: [], off: { nodes: [], links: [['att', 'r']] } } }
  ] },
{ order: 13, slug: 'family-dns', icon: '👨‍👩‍👧', title: 'کنترل خانواده با DNS', story: 'می‌خواهید سایت‌های نامناسب برای تبلت بچه‌ها باز نشود و سرعتش هم محدود باشد.',
  nodes: [N('kid', 'تبلت بچه', 'phone', 85, 75), N('dad', 'لپ‌تاپ پدر', 'pc', 85, 255), N('r', 'روتر', 'router', 300, 165), N('dns', 'DNS ایمن', 'cloud', 525, 165)],
  links: [['kid', 'r'], ['dad', 'r'], ['r', 'dns']], labels: [{ link: ['r', 'dns'], text: 'DNS 1.1.1.3' }],
  bad: [], start: { nodes: ['r', 'dad', 'dns'], links: [['dad', 'r']] },
  steps: [
    { goal: 'روتر را DNS Server کنید و DNS ایمن 1.1.1.3 را بگذارید.', hint: '/ip dns set allow-remote-requests=yes servers=1.1.1.3', expect: 'ip dns set .*allow-remote-requests=yes', say: 'روتر حالا سؤال‌های DNS را مدیریت می‌کند.', win: { nodes: [], links: [['r', 'dns']] } },
    { goal: 'سایت badsite.com را با رکورد ایستا به 127.0.0.1 بفرستید.', hint: '/ip dns static add name=badsite.com address=127.0.0.1', expect: 'dns static add .*name=\\S+ .*address=(127\\.0\\.0\\.1|0\\.0\\.0\\.0)', say: 'آن سایت دیگر پیدا نمی‌شود.', win: { nodes: [], links: [] } },
    { goal: 'DNSهای دلخواه را به DNS روتر Redirect کنید (UDP 53).', hint: '/ip firewall nat add chain=dstnat protocol=udp dst-port=53 action=redirect to-ports=53', expect: '(?=.*protocol=\\S+)(?:nat add .*chain=dstnat .*dst-port=53 .*action=redirect)', wrong: [{ re: 'action=masquerade', msg: 'برای هدایت DNS باید action=redirect باشد.' }], say: 'تبلت به شبکه وصل شد و مجبور است از DNS ما استفاده کند.', win: { nodes: ['kid'], links: [['kid', 'r']] } },
    { goal: 'سرعت تبلت (192.168.88.50) را با Queue روی 3M/6M محدود کنید.', hint: '/queue simple add name=kid target=192.168.88.50/32 max-limit=3M/6M', expect: 'queue simple add .*target=192\\.168\\.88\\.50', say: 'هم امن شد، هم سرعتش معقول. 👨‍👩‍👧', win: { nodes: [], links: [] } }
  ] }
];
