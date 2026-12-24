const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 18, slug: 'mangle', icon: '🏷️', title: 'Mangle: مسیر دلخواه برای هر ترافیک', story: 'شرکت دو ISP دارد. می‌خواهید ترافیک وب (۸۰ و ۴۴۳) از ISP-A برود و بقیه‌ی ترافیک از ISP-B. برای این کار باید بسته‌ها را علامت‌گذاری (Mangle) کنید. (RouterOS نسخه‌ی ۷)',
  nodes: [N('pc', 'کاربران', 'pc', 80, 165), N('r', 'روتر', 'router', 290, 165), N('a', 'ISP-A', 'cloud', 525, 65), N('b', 'ISP-B', 'cloud', 525, 265)],
  links: [['pc', 'r'], ['r', 'a'], ['r', 'b']], bad: [], labels: [{ link: ['r', 'a'], text: 'وب 80/443' }, { link: ['r', 'b'], text: 'بقیه' }],
  start: { nodes: ['r'], links: [] },
  steps: [
    { goal: 'روی ether1 آدرس 192.168.1.2/24 (ISP-A) بدهید.', hint: '/ip address add address=192.168.1.2/24 interface=ether1', expect: '(?=.*interface=ether1)(?:ip address add .*192\\.168\\.1\\.2/24)', say: 'خط ISP-A وصل شد.', win: { nodes: ['a'], links: [['r', 'a']] } },
    { goal: 'روی ether2 آدرس 192.168.2.2/24 (ISP-B) بدهید.', hint: '/ip address add address=192.168.2.2/24 interface=ether2', expect: '(?=.*interface=ether2)(?:ip address add .*192\\.168\\.2\\.2/24)', say: 'خط ISP-B هم وصل شد.', win: { nodes: ['b'], links: [['r', 'b']] } },
    { goal: 'در نسخه‌ی ۷ ابتدا یک جدول مسیریابی به نام via_a با fib بسازید.', hint: '/routing table add name=via_a fib', expect: '(?=.*\\bfib\\b)(?:routing table add .*name=via_a)', wrong: [{ re: 'routing table add(?!.*fib)', msg: 'برای استفاده در مسیریابی، گزینه‌ی fib را اضافه کنید.' }], say: 'جدول اختصاصی ساخته شد.', win: { nodes: [], links: [] } },
    { goal: 'ترافیک TCP پورت 80 و 443 را با mark-routing و نام via_a علامت بزنید.', hint: '/ip firewall mangle add chain=prerouting protocol=tcp dst-port=80,443 action=mark-routing new-routing-mark=via_a passthrough=no', expect: '(?=.*protocol=\\S+)(?=.*dst-port=80,443)(?:mangle add .*chain=prerouting .*action=mark-routing .*new-routing-mark=via_a)', wrong: [{ re: 'chain=forward', msg: 'علامت‌گذاری مسیر باید قبل از تصمیم مسیریابی باشد: chain=prerouting.' }, { re: 'mangle add(?!.*new-routing-mark)', msg: 'نام علامت را با new-routing-mark بدهید.' }], say: 'ترافیک وب علامت خورد و کاربران به شبکه وصل شدند.', win: { nodes: ['pc'], links: [['pc', 'r']] } },
    { goal: 'مسیر پیش‌فرض ترافیک علامت‌دار را به ISP-A بفرستید (routing-table=via_a).', hint: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 routing-table=via_a', expect: 'route add .*gateway=192\\.168\\.1\\.1 .*routing-table=via_a', wrong: [{ re: 'routing-mark=', msg: 'در RouterOS نسخه‌ی ۷ به‌جای routing-mark از routing-table استفاده می‌شود.' }], say: 'وب از ISP-A می‌رود.', win: { nodes: [], links: [] } },
    { goal: 'مسیر پیش‌فرض عادی را به ISP-B بدهید.', hint: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1', expect: 'route add .*gateway=192\\.168\\.2\\.1', say: 'بقیه‌ی ترافیک از ISP-B می‌رود.', win: { nodes: [], links: [] } },
    { goal: 'برای خروج به هر دو اینترنت Masquerade بسازید.', hint: '/ip firewall nat add chain=srcnat action=masquerade out-interface-list=WAN', expect: '(?=.*out-interface-list=\\S+)(?:nat add .*chain=srcnat .*masquerade)', say: 'هر ترافیکی از مسیر خودش به اینترنت می‌رود. 🏷️', win: { nodes: [], links: [] } }
  ] },
{ order: 19, slug: 'ospf', icon: '🛰️', title: 'OSPF مقدماتی', story: 'سه روتر در یک مثلث به هم وصل‌اند. به‌جای نوشتن مسیر ایستا روی هر کدام، با OSPF بگذارید روترها خودشان همدیگر را پیدا کنند. (RouterOS نسخه‌ی ۷)',
  nodes: [N('a', 'LAN-A', 'pc', 65, 165), N('r1', 'R1', 'router', 215, 165), N('r2', 'R2', 'router', 390, 65), N('r3', 'R3', 'router', 390, 265), N('b', 'LAN-B', 'pc', 565, 65)],
  links: [['a', 'r1'], ['r1', 'r2'], ['r1', 'r3'], ['r2', 'r3'], ['r2', 'b']], bad: [], labels: [{ link: ['r1', 'r2'], text: '10.0.12.0/30' }, { link: ['r1', 'r3'], text: '10.0.13.0/30' }],
  start: { nodes: ['a', 'r1', 'r2', 'r3', 'b'], links: [['a', 'r1'], ['r2', 'b']] },
  steps: [
    { goal: 'روی R1 یک OSPF Instance به نام ospf1 با router-id=1.1.1.1 بسازید.', hint: '/routing ospf instance add name=ospf1 version=2 router-id=1.1.1.1', expect: 'ospf instance add .*router-id=1\\.1\\.1\\.1', wrong: [{ re: 'instance add(?!.*router-id)', msg: 'هر روتر یک router-id یکتا لازم دارد.' }], say: 'R1 حالا با OSPF صحبت می‌کند.', win: { nodes: [], links: [] } },
    { goal: 'Area پشتیبان (backbone) با area-id=0.0.0.0 بسازید.', hint: '/routing ospf area add name=backbone area-id=0.0.0.0 instance=ospf1', expect: 'ospf area add .*area-id=0\\.0\\.0\\.0', say: 'Area صفر، قلب شبکه‌ی OSPF است.', win: { nodes: [], links: [] } },
    { goal: 'لینک R1–R2 (10.0.12.0/30) را در OSPF اعلام کنید.', hint: '/routing ospf interface-template add area=backbone networks=10.0.12.0/30', expect: 'interface-template add (?=.*area=backbone)(?=.*networks=10\\.0\\.12\\.0/30)', wrong: [{ re: 'interface-template add(?!.*area=)', msg: 'مشخص کنید کدام area: area=backbone.' }], say: 'R1 و R2 همدیگر را دیدند.', win: { nodes: [], links: [['r1', 'r2']] } },
    { goal: 'لینک R1–R3 (10.0.13.0/30) را هم اعلام کنید.', hint: '/routing ospf interface-template add area=backbone networks=10.0.13.0/30', expect: 'interface-template add (?=.*area=backbone)(?=.*networks=10\\.0\\.13\\.0/30)', say: 'R3 هم به همسایه‌ها پیوست.', win: { nodes: [], links: [['r1', 'r3']] } },
    { goal: 'شبکه‌ی LAN-A (192.168.10.0/24) را به‌صورت passive اعلام کنید.', hint: '/routing ospf interface-template add area=backbone networks=192.168.10.0/24 passive', expect: 'interface-template add (?=.*area=backbone)(?=.*networks=192\\.168\\.10\\.0/24)(?=.*passive)', say: 'LAN اعلام شد ولی روی آن Hello فرستاده نمی‌شود.', win: { nodes: [], links: [] } },
    { goal: 'همسایه‌های OSPF را ببینید.', hint: '/routing ospf neighbor print', expect: 'ospf neighbor print', say: 'همه‌ی همسایه‌ها Full شدند و مسیرها خودکار ساخته شد. 🛰️', win: { nodes: [], links: [['r2', 'r3']] } }
  ] },
{ order: 20, slug: 'ntp-clock', icon: '🕒', title: 'ساعت درست با NTP', story: 'لاگ‌های روتر ساعت اشتباه دارند و بررسی حوادث را سخت کرده‌اند. ساعت را با NTP همگام کنید.',
  nodes: [N('ntp', 'سرور NTP', 'cloud', 80, 165), N('r', 'روتر', 'router', 300, 165), N('log', 'لاگ‌ها', 'server', 530, 165)],
  links: [['ntp', 'r'], ['r', 'log']], bad: [['ntp', 'r']], labels: [{ link: ['ntp', 'r'], text: 'UDP 123' }],
  start: { nodes: ['ntp', 'r', 'log'], links: [['r', 'log']] },
  steps: [
    { goal: 'منطقه‌ی زمانی را روی Asia/Tehran بگذارید.', hint: '/system clock set time-zone-name=Asia/Tehran', expect: 'system clock set .*time-zone-name=Asia/Tehran', say: 'ساعت محلی درست شد، ولی هنوز دقیق نیست.', win: { nodes: [], links: [] } },
    { goal: 'NTP Client را فعال کنید و سرور pool.ntp.org را بدهید.', hint: '/system ntp client set enabled=yes servers=pool.ntp.org', expect: 'ntp client set .*enabled=yes', wrong: [{ re: 'ntp client set(?!.*enabled)', msg: 'برای روشن شدن، enabled=yes را بنویسید.' }], say: 'روتر شروع به پرسیدن ساعت کرد. 🕒', win: { nodes: [], links: [['ntp', 'r']] } },
    { goal: 'وضعیت NTP Client را ببینید.', hint: '/system ntp client print', expect: 'ntp client print', say: 'وضعیت synchronized است و لاگ‌ها ساعت دقیق دارند.', win: { nodes: [], links: [] } }
  ] }
];
