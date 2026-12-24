// ماموریت‌های Cisco IOS برای مسیر CCNP (سطح حرفه‌ای)
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const ab = (w, min) => w.slice(0, min) + w.slice(min).split('').reduceRight((acc, ch) => `(?:${ch}${acc})?`, '');
const E = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const X = (...p) => '^' + p.join(' ') + '$';
const GI = ab('gigabitethernet', 1), IFC = ab('interface', 3), SH = ab('show', 2), CONF = `${ab('configure', 4)} ${ab('terminal', 1)}`;
const SHUT = ab('shutdown', 4), EXIT = ab('exit', 2), END = '(?:end|exit)';
const gi = n => `${GI}\\s?${E(n)}`;
const W0 = { nodes: [], links: [] };
const st = (prompt, goal, hint, expect, say, win = W0, wrong) => ({ prompt, goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });
const hosts = h => ({ P: h + '#', G: h + '(config)#', I: h + '(config-if)#', R: h + '(config-router)#', RM: h + '(config-route-map)#' });
const R1 = hosts('R1');
module.exports = [
{ order: 96, slug: 'ccnp-ospf-tuning', vendor: 'cisco', icon: '🎛️', title: 'OSPF پیشرفته: DR، Cost و Stub', prompt: 'R1#',
  story: 'سه روتر روی یک سگمنت مشترک هستند. R1 باید DR شود (priority بالا)، هزینه‌ی لینک‌ها بر مبنای پهنای‌باند واقعی محاسبه شود و Area 1 از نوع Stub باشد.',
  nodes: [N('r1', 'R1', 'router', 90, 165), N('sw', 'سگمنت مشترک', 'switch', 290, 165), N('r2', 'R2', 'router', 500, 60), N('r3', 'R3', 'router', 500, 270)],
  links: [['r1', 'sw'], ['r2', 'sw'], ['r3', 'sw']], bad: [], labels: [{ link: ['r1', 'sw'], text: 'DR' }],
  start: { nodes: ['r1', 'sw', 'r2', 'r3'], links: [['r2', 'sw'], ['r3', 'sw']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(R1.G, 'وارد اینترفیس g0/0 شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'اینترفیس سگمنت مشترک.'),
    st(R1.I, 'OSPF priority را 100 بگذارید تا R1 DR شود.', 'ip ospf priority 100', X('ip', ab('ospf', 2), ab('priority', 3), '100'), 'priority بالاتر (پیش‌فرض 1) برای انتخاب DR برتری می‌دهد.', { nodes: [], links: [['r1', 'sw']] }, [w('^ip os\\w* pri\\w* 0$', 'priority صفر یعنی روتر هرگز DR یا BDR نمی‌شود.')]),
    st(R1.I, 'Cost لینک را 10 بگذارید.', 'ip ospf cost 10', X('ip', ab('ospf', 2), ab('cost', 2), '10'), 'مسیر با cost کمتر انتخاب می‌شود.'),
    st(R1.I, 'از حالت اینترفیس خارج شوید.', 'exit', X(EXIT), 'به Global Configuration برگشتیم.'),
    st(R1.G, 'وارد فرایند OSPF شماره‌ی 1 شوید.', 'router ospf 1', X(ab('router', 3), ab('ospf', 2), '1'), 'اعلان (config-router)#.'),
    st(R1.R, 'مبنای محاسبه‌ی cost را روی 10000 مگابیت بگذارید.', 'auto-cost reference-bandwidth 10000', X(ab('auto-cost', 2), ab('reference-bandwidth', 3), '10000'), 'لینک‌های 1G و 10G حالا cost متفاوت دارند.', W0, [w('reference-bandwidth (100|1000)$', 'مبنای پیش‌فرض 100 است؛ برای لینک‌های سریع‌تر عدد بزرگ‌تری مثل 10000 بگذارید (و در همه‌ی روترها یکی باشد).')]),
    st(R1.R, 'Area 1 را از نوع Stub کنید.', 'area 1 stub', X('area', '1', 'stub'), 'LSAهای نوع 5 وارد Area 1 نمی‌شوند. 🎛️', W0, [w('^area 0 stub$', 'Area 0 (Backbone) هرگز Stub نمی‌شود؛ Area 1.')]),
    st(R1.R, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'وضعیت اینترفیس‌های OSPF را ببینید.', 'show ip ospf interface brief', X(SH, 'ip', ab('ospf', 2), ab('interface', 3), ab('brief', 1)), 'cost و State (DR) و تعداد همسایه‌ها دیده می‌شود.'),
    st(R1.P, 'همسایه‌های OSPF را ببینید.', 'show ip ospf neighbor', X(SH, 'ip', ab('ospf', 2), ab('neighbor', 3)), 'R2 و R3 به‌عنوان DROTHER/BDR دیده می‌شوند.')
  ] },
{ order: 97, slug: 'ccnp-eigrp', vendor: 'cisco', icon: '⚡', title: 'EIGRP: همسایگی و جدول توپولوژی', prompt: 'R1#',
  story: 'R1 و R2 را در EIGRP با AS شماره‌ی 100 قرار دهید: لینک و LAN را اعلام کنید، خلاصه‌سازی خودکار را خاموش کنید، LAN را passive کنید و همسایه‌ها و جدول توپولوژی (شامل Successor و Feasible Successor) را ببینید.',
  nodes: [N('la', 'LAN-A', 'pc', 70, 165), N('r1', 'R1', 'router', 240, 165), N('r2', 'R2', 'router', 430, 165), N('lb', 'LAN-B', 'pc', 580, 60)],
  links: [['la', 'r1'], ['r1', 'r2'], ['r2', 'lb']], bad: [['r1', 'r2']],
  start: { nodes: ['la', 'r1', 'r2'], links: [['la', 'r1']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(R1.G, 'فرایند EIGRP با AS شماره‌ی 100 را شروع کنید.', 'router eigrp 100', X(ab('router', 3), ab('eigrp', 2), '100'), 'AS باید در همه‌ی همسایه‌ها یکی باشد.', W0, [w('^router eigrp (?!100$)', 'شماره‌ی AS باید با همسایه‌ها یکی باشد (100)؛ در غیر این صورت همسایگی ساخته نمی‌شود.')]),
    st(R1.R, 'لینک 10.0.12.0 را با wildcard 0.0.0.3 اعلام کنید.', 'network 10.0.12.0 0.0.0.3', X(ab('network', 3), E('10.0.12.0'), E('0.0.0.3')), 'R1 و R2 همسایه می‌شوند.', { nodes: [], links: [['r1', 'r2']] }, [w('^network 10\\.0\\.12\\.0 255\\.', 'در EIGRP هم مثل OSPF از wildcard mask (0.0.0.3) استفاده می‌شود.')]),
    st(R1.R, 'شبکه‌ی 192.168.10.0 را با wildcard 0.0.0.255 اعلام کنید.', 'network 192.168.10.0 0.0.0.255', X(ab('network', 3), E('192.168.10.0'), E('0.0.0.255')), 'LAN هم اعلام شد.'),
    st(R1.R, 'خلاصه‌سازی خودکار را خاموش کنید.', 'no auto-summary', X('no', ab('auto-summary', 3)), 'شبکه‌ها با ماسک دقیق اعلام می‌شوند (در IOS جدید پیش‌فرض خاموش است).'),
    st(R1.R, 'اینترفیس LAN (g0/0) را passive کنید.', 'passive-interface gigabitEthernet0/0', X(ab('passive-interface', 3), gi('0/0')), 'روی LAN، Hello نمی‌رود. ⚡'),
    st(R1.R, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'همسایه‌های EIGRP را ببینید.', 'show ip eigrp neighbors', X(SH, 'ip', ab('eigrp', 2), ab('neighbors', 3)), 'R2 با Hold time و SRTT دیده می‌شود.', { nodes: ['lb'], links: [['r2', 'lb']] }),
    st(R1.P, 'جدول توپولوژی را ببینید.', 'show ip eigrp topology', X(SH, 'ip', ab('eigrp', 2), ab('topology', 3)), 'هر مسیر Successor و (اگر شرط Feasibility برقرار باشد) Feasible Successor دارد.')
  ] },
{ order: 98, slug: 'ccnp-hsrp', vendor: 'cisco', icon: '🛟', title: 'HSRP: Gateway یدکی با Preempt', prompt: 'R1#',
  story: 'کاربران یک Gateway مجازی (192.168.10.1) دارند. R1 با priority بالاتر Active باشد و R2 Standby. preempt را فعال کنید تا R1 بعد از تعمیر دوباره Active شود، و خرابی R1 را شبیه‌سازی کنید.',
  nodes: [N('pc', 'کاربران', 'pc', 80, 165), N('r1', 'R1 (Active)', 'router', 300, 60), N('r2', 'R2 (Standby)', 'router', 300, 270), N('isp', 'اینترنت', 'cloud', 530, 165)],
  links: [['pc', 'r1'], ['pc', 'r2'], ['r1', 'isp'], ['r2', 'isp']], bad: [],
  start: { nodes: ['pc', 'r1', 'r2', 'isp'], links: [['pc', 'r2'], ['r2', 'isp']] },
  steps: [
    st(R1.P, 'روی R1 وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(R1.G, 'وارد اینترفیس g0/0 شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'سمت LAN.'),
    st(R1.I, 'آدرس واقعی 192.168.10.2 با ماسک 255.255.255.0 بدهید.', 'ip address 192.168.10.2 255.255.255.0', X('ip', ab('address', 3), E('192.168.10.2'), E('255.255.255.0')), 'هر روتر آدرس واقعی خودش را دارد.'),
    st(R1.I, 'آدرس مجازی گروه 1 را 192.168.10.1 بگذارید.', 'standby 1 ip 192.168.10.1', X(ab('standby', 5), '1', 'ip', E('192.168.10.1')), 'کلاینت‌ها این آدرس را Gateway می‌گذارند.', { nodes: [], links: [['pc', 'r1'], ['r1', 'isp']] }, [w('^standby 1 ip 192\\.168\\.10\\.2$', 'آدرس مجازی با آدرس واقعی روتر فرق دارد؛ Gateway مجازی .1 است.')]),
    st(R1.I, 'priority را 110 بگذارید (پیش‌فرض 100).', 'standby 1 priority 110', X(ab('standby', 5), '1', ab('priority', 3), '110'), 'R1 با اولویت بیشتر Active می‌شود.', W0, [w('^stand\\w* 1 pri\\w* (?:[0-9]|[1-9][0-9]|100)$', 'برای Active شدن priority باید از پیش‌فرض 100 بیشتر باشد (مثلاً 110).')]),
    st(R1.I, 'preempt را فعال کنید.', 'standby 1 preempt', X(ab('standby', 5), '1', ab('preempt', 3)), 'بعد از تعمیر، R1 دوباره Active می‌شود. 🛟'),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'خلاصه‌ی HSRP را ببینید.', 'show standby brief', X(SH, ab('standby', 5), ab('brief', 1)), 'R1 در حالت Active و R2 در حالت Standby.'),
    st(R1.P, 'خرابی را شبیه‌سازی کنید: وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی خاموش کردن اینترفیس.'),
    st(R1.G, 'وارد اینترفیس g0/0 شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'همان اینترفیس.'),
    st(R1.I, 'اینترفیس را shutdown کنید.', 'shutdown', X(SHUT), 'R1 از دسترس خارج شد و R2 خودکار Active شد؛ کاربران فقط چند ثانیه قطعی دیدند.', { nodes: [], links: [['pc', 'r2'], ['r2', 'isp']], off: { nodes: [], links: [['pc', 'r1'], ['r1', 'isp']] } })
  ] },
{ order: 99, slug: 'ccnp-bgp', vendor: 'cisco', icon: '🌐', title: 'BGP: همسایگی eBGP و اعلام شبکه', prompt: 'R1#',
  story: 'شما AS 65001 هستید و ISP شما AS 65002 با آدرس 203.0.113.1. شبکه‌ی 192.0.2.0/24 را اعلام کنید. چون دستور network فقط مسیری را اعلام می‌کند که در جدول مسیریابی باشد، یک مسیر Null0 برای آن می‌سازیم.',
  nodes: [N('r1', 'R1 (AS 65001)', 'router', 130, 165), N('isp', 'ISP (AS 65002)', 'cloud', 350, 165), N('net', 'اینترنت', 'cloud', 550, 165)],
  links: [['r1', 'isp'], ['isp', 'net']], bad: [['r1', 'isp'], ['isp', 'net']], labels: [{ link: ['r1', 'isp'], text: 'TCP 179' }],
  start: { nodes: ['r1', 'isp', 'net'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(R1.G, 'یک مسیر Null0 برای 192.0.2.0/24 بسازید تا در جدول مسیریابی باشد.', 'ip route 192.0.2.0 255.255.255.0 Null0', X('ip', ab('route', 2), E('192.0.2.0'), E('255.255.255.0'), ab('null0', 3)), 'prefix حالا در جدول وجود دارد و BGP می‌تواند آن را اعلام کند.'),
    st(R1.G, 'فرایند BGP با AS شماره‌ی 65001 را شروع کنید.', 'router bgp 65001', X(ab('router', 3), ab('bgp', 2), '65001'), 'ASN خود شما.', W0, [w('^router bgp 65002$', 'ASN خود شما 65001 است؛ 65002 مال ISP است.')]),
    st(R1.R, 'همسایه‌ی 203.0.113.1 را با remote-as برابر 65002 تعریف کنید.', 'neighbor 203.0.113.1 remote-as 65002', X(ab('neighbor', 3), E('203.0.113.1'), ab('remote-as', 3), '65002'), 'AS مقابل متفاوت است پس eBGP. 🌐', { nodes: [], links: [['r1', 'isp']] }, [w('remote-as 65001$', 'remote-as ASN همسایه است (65002). اگر برابر ASN خودتان بود iBGP می‌شد.')]),
    st(R1.R, 'شبکه‌ی 192.0.2.0 با mask برابر 255.255.255.0 را اعلام کنید.', 'network 192.0.2.0 mask 255.255.255.0', X(ab('network', 3), E('192.0.2.0'), 'mask', E('255.255.255.0')), 'prefix شما در BGP اعلام شد.', W0, [w('mask 0\\.0\\.0\\.255$', 'در BGP کلمه‌ی mask ماسک شبکه می‌گیرد (255.255.255.0)، نه wildcard.')]),
    st(R1.R, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'خلاصه‌ی همسایه‌های BGP را ببینید.', 'show ip bgp summary', X(SH, 'ip', ab('bgp', 2), ab('summary', 3)), 'ستون State/PfxRcd عدد (تعداد prefix دریافتی) می‌دهد یعنی Established است.', { nodes: [], links: [['isp', 'net']] }),
    st(R1.P, 'جدول BGP را ببینید.', 'show ip bgp', X(SH, 'ip', ab('bgp', 2)), 'مسیرهای دریافتی و اعلامی با AS-Path دیده می‌شوند.')
  ] },
{ order: 100, slug: 'ccnp-route-map', vendor: 'cisco', icon: '🧬', title: 'Route-map و Prefix-list برای Redistribute', prompt: 'R1#',
  story: 'R1 چند مسیر ایستا دارد. فقط مسیرهای داخل 172.16.0.0/16 باید با metric برابر 50 وارد OSPF شوند. با Prefix-list و Route-map فیلتر بسازید و در redistribute بگذارید.',
  nodes: [N('r1', 'R1 (ASBR)', 'router', 130, 165), N('r2', 'R2 (OSPF)', 'router', 350, 165), N('ext', 'مسیرهای ایستا', 'cloud', 540, 165)],
  links: [['r1', 'r2'], ['r1', 'ext']], bad: [['r1', 'r2']],
  start: { nodes: ['r1', 'r2', 'ext'], links: [['r1', 'ext']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(R1.G, 'Prefix-list ALLOW-STATIC: شبکه‌ی 172.16.0.0/16 را permit کنید.', 'ip prefix-list ALLOW-STATIC seq 5 permit 172.16.0.0/16', X('ip', ab('prefix-list', 3), 'ALLOW-STATIC', 'seq', '5', ab('permit', 4), E('172.16.0.0/16')), 'Prefix-list دقیقاً مشخص می‌کند کدام prefix مجاز است.', W0, [w('ALLOW-STATIC seq 5 deny', 'برای مجاز کردن باید permit باشد.')]),
    st(R1.G, 'Route-map STATIC-TO-OSPF را با permit 10 بسازید.', 'route-map STATIC-TO-OSPF permit 10', X(ab('route-map', 3), 'STATIC-TO-OSPF', ab('permit', 4), '10'), 'اعلان (config-route-map)#.'),
    st(R1.RM, 'شرط match: آدرس‌ها مطابق Prefix-list ALLOW-STATIC باشند.', 'match ip address prefix-list ALLOW-STATIC', X(ab('match', 3), 'ip', ab('address', 3), 'prefix-list', 'ALLOW-STATIC'), 'فقط مسیرهای 172.16.0.0/16 مطابقت دارند.'),
    st(R1.RM, 'با set metric مقدار metric را 50 کنید.', 'set metric 50', X('set', ab('metric', 3), '50'), 'مسیرهای وارد‌شده metric برابر 50 می‌گیرند.'),
    st(R1.RM, 'از Route-map خارج شوید.', 'exit', X(EXIT), 'به Global Configuration برگشتیم.'),
    st(R1.G, 'وارد فرایند OSPF شماره‌ی 1 شوید.', 'router ospf 1', X(ab('router', 3), ab('ospf', 2), '1'), 'آماده‌ی redistribute.'),
    st(R1.R, 'مسیرهای static را با subnets و Route-map وارد OSPF کنید.', 'redistribute static subnets route-map STATIC-TO-OSPF', X(ab('redistribute', 5), ab('static', 3), ab('subnets', 3), 'route-map', 'STATIC-TO-OSPF'), 'فقط مسیرهای مجاز وارد OSPF می‌شوند. 🧬', { nodes: [], links: [['r1', 'r2']] }, [w('^redistribute static(?: subnets)?$', 'بدون route-map همه‌ی مسیرهای ایستا (حتی ناخواسته) وارد OSPF می‌شوند.'), w('^redistribute static route-map', 'بدون subnets فقط شبکه‌های classful وارد می‌شوند؛ subnets را اضافه کنید.')]),
    st(R1.R, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'Route-mapها را ببینید.', 'show route-map', X(SH, ab('route-map', 3)), 'شرط‌ها، set و شمارنده‌ی تطابق‌ها دیده می‌شود.')
  ] }
];
