// ماموریت‌های تازه‌ی MTCRE: مسیر جایگزین، VRF، فیلتر BGP و امنیت OSPF
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const W0 = { nodes: [], links: [] };
const st = (goal, hint, expect, say, win = W0, wrong) => ({ goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });

module.exports = [
{ order: 185, slug: 'mtcre-failover-routes', icon: '🛣️', title: 'MTCRE: مسیر پشتیبان با check-gateway', story: 'دو لینک اینترنت دارید و لینک اول نباید تک‌نقطه‌ی شکست باشد. مسیر پیش‌فرض دوم را با distance بیشتر و بررسی گیت‌وی بسازید.',
  nodes: [N('l', 'LAN', 'pc', 90, 150), N('r', 'روتر مرزی', 'router', 330, 150), N('i1', 'ISP-1', 'cloud', 560, 80), N('i2', 'ISP-2', 'cloud', 560, 240)],
  links: [['l', 'r'], ['r', 'i1'], ['r', 'i2']], start: { nodes: ['l', 'r'], links: [['l', 'r']] },
  steps: [
    st('مسیر پیش‌فرض اصلی از 192.168.1.1 با distance=1 و check-gateway=ping بسازید.', '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 check-gateway=ping', 'ip route add .*dst-address=0\\.0\\.0\\.0/0.*gateway=192\\.168\\.1\\.1.*distance=1.*check-gateway=ping', 'مسیر اصلی با بررسی سلامت گیت‌وی ثبت شد.', W0, [w('distance=2', 'مسیر اصلی باید distance=1 باشد.')]),
    st('مسیر پشتیبان از 192.168.2.1 با distance=2 و check-gateway=ping بسازید.', '/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=2 check-gateway=ping', 'ip route add .*dst-address=0\\.0\\.0\\.0/0.*gateway=192\\.168\\.2\\.1.*distance=2.*check-gateway=ping', 'مسیر پشتیبان آماده است.', { nodes: ['i1'], links: [['r', 'i1']] }),
    st('جدول مسیرها را ببینید تا وضعیت Active بودن را چک کنید.', '/ip route print', 'ip route print', 'مسیر با distance کمتر فعال است و دومی در حالت پشتیبان می‌ماند. 🛣️'),
    st('مسیرها را با detail ببینید و گیت‌وی فعال هر مسیر را ببینید.', '/ip route print detail', 'ip route print detail', 'اگر لینک اول قطع شود، مسیر دوم خودکار فعال می‌شود.', { nodes: ['i2'], links: [['r', 'i2']] })
  ] },

{ order: 186, slug: 'mtcre-ecmp-two-links', icon: '⚖️', title: 'MTCRE: توزیع بار با ECMP', story: 'هر دو لینک باید هم‌زمان کار کنند. با دو مسیر هم‌وزن، روتر ترافیک را بر اساس آدرس مبدأ پخش می‌کند.',
  nodes: [N('l', 'LAN', 'pc', 90, 150), N('r', 'روتر مرزی', 'router', 330, 150), N('i1', 'ISP-1', 'cloud', 560, 80), N('i2', 'ISP-2', 'cloud', 560, 240)],
  links: [['l', 'r'], ['r', 'i1'], ['r', 'i2']], start: { nodes: ['l', 'r'], links: [['l', 'r']] },
  steps: [
    st('مسیر اول را با distance=1 و check-gateway=ping بسازید.', '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 check-gateway=ping', 'ip route add .*gateway=192\\.168\\.1\\.1.*distance=1.*check-gateway=ping', 'مسیر اول ثبت شد.'),
    st('مسیر دوم را هم با همان distance=1 و check-gateway=ping بسازید.', '/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=1 check-gateway=ping', 'ip route add .*gateway=192\\.168\\.2\\.1.*distance=1.*check-gateway=ping', 'حالا دو مسیر هم‌وزن دارید (ECMP).', { nodes: ['i1', 'i2'], links: [['r', 'i1'], ['r', 'i2']] }, [w('distance=2', 'برای ECMP هر دو مسیر باید distance یکسان داشته باشند.')]),
    st('مسیرها را ببینید و علامت Active هر دو را چک کنید.', '/ip route print', 'ip route print', 'هر دو مسیر A هستند؛ یعنی ترافیک پخش می‌شود. ⚖️'),
    st('با traceroute به 8.8.8.8 مسیر خروج را ببینید.', '/tool traceroute 8.8.8.8 count=2', 'tool traceroute 8\\.8\\.8\\.8', 'بسته‌ها از یکی از دو لینک بیرون می‌روند.')
  ] },

{ order: 187, slug: 'mtcre-vrf-customers', icon: '🗂️', title: 'MTCRE: جداسازی دو مشتری با VRF', story: 'دو مشتری روی یک روتر باید شبکه‌ی هم‌آدرس داشته باشند و هیچ ترافیکی بینشان نرود. با VRF دو جدول مسیر جدا می‌سازید.',
  nodes: [N('c1', 'مشتری A', 'pc', 80, 70), N('c2', 'مشتری B', 'pc', 80, 240), N('r', 'روتر', 'router', 330, 150), N('w', 'اینترنت', 'cloud', 560, 150)],
  links: [['c1', 'r'], ['c2', 'r'], ['r', 'w']], start: { nodes: ['r'], links: [] },
  steps: [
    st('VRF اول را با نام custA و اینترفیس ether3 بسازید.', '/ip vrf add name=custA interfaces=ether3', 'ip vrf add .*name=custA.*interfaces=ether3', 'جدول مسیر مشتری A ساخته شد.', W0, [w('name=custB', 'این VRF باید custA باشد.')]),
    st('VRF دوم را با نام custB و اینترفیس ether4 بسازید.', '/ip vrf add name=custB interfaces=ether4', 'ip vrf add .*name=custB.*interfaces=ether4', 'مشتری B هم جدول جدا گرفت.', { nodes: ['c1'], links: [['c1', 'r']] }),
    st('برای custA مسیر پیش‌فرض با routing-mark=custA بسازید: gateway=192.168.30.1', '/ip route add dst-address=0.0.0.0/0 gateway=192.168.30.1 routing-mark=custA', 'ip route add .*dst-address=0\\.0\\.0\\.0/0.*gateway=192\\.168\\.30\\.1.*routing-mark=custA', 'مسیر پیش‌فرض custA ثبت شد.'),
    st('برای custB مسیر پیش‌فرض با routing-mark=custB بسازید: gateway=192.168.40.1', '/ip route add dst-address=0.0.0.0/0 gateway=192.168.40.1 routing-mark=custB', 'ip route add .*gateway=192\\.168\\.40\\.1.*routing-mark=custB', 'مسیر پیش‌فرض custB هم ثبت شد.', { nodes: ['c2'], links: [['c2', 'r']] }),
    st('فهرست VRFها را ببینید تا جداسازی را تأیید کنید.', '/ip vrf print', 'ip vrf print', 'دو مشتری روی یک روتر، ولی دو دنیای جدا. 🗂️', { nodes: ['w'], links: [['r', 'w']] })
  ] },

{ order: 188, slug: 'mtcre-bgp-prefix-filter', icon: '🚧', title: 'MTCRE: فیلتر اعلام مسیرهای BGP', story: 'باید فقط شبکه‌ی خودتان به همسایه‌ی BGP اعلام شود، نه همه‌ی مسیرهای جدول. زنجیره‌ی فیلتر با accept و discard می‌سازید.',
  nodes: [N('a', 'AS 65001', 'router', 120, 150), N('b', 'AS 65002', 'router', 380, 150), N('w', 'اینترنت', 'cloud', 600, 150)],
  links: [['a', 'b'], ['b', 'w']], start: { nodes: ['a', 'b'], links: [['a', 'b']] },
  steps: [
    st('قانون اول زنجیره‌ی cust-out: prefix=203.0.113.0/24 را قبول کن.', '/routing filter add chain=cust-out prefix=203.0.113.0/24 action=accept', 'routing filter add .*chain=cust-out.*prefix=203\\.0\\.113\\.0/24.*action=accept', 'شبکه‌ی خودمان قبول شد.'),
    st('قانون پایانی زنجیره: هر چیز دیگری را دور بریز.', '/routing filter add chain=cust-out action=discard', 'routing filter add .*chain=cust-out.*action=discard', 'بقیه‌ی مسیرها اعلام نمی‌شوند.'),
    st('در زنجیره‌ی cust-in فقط همان prefix را قبول کن.', '/routing filter add chain=cust-in prefix=203.0.113.0/24 prefix-length=24 action=accept', 'routing filter add .*chain=cust-in.*prefix=203\\.0\\.113\\.0/24.*prefix-length=24.*action=accept', 'طول prefix هم بررسی می‌شود.', W0, [w('chain=cust-out', 'این قانون باید در زنجیره‌ی ورودی cust-in باشد.')]),
    st('در cust-in مسیر پیش‌فرض را دور بریز.', '/routing filter add chain=cust-in prefix=0.0.0.0/0 action=discard', 'routing filter add .*chain=cust-in.*prefix=0\\.0\\.0\\.0/0.*action=discard', 'اعلام پیش‌فرض از همسایه پذیرفته نمی‌شود.'),
    st('وضعیت نشست BGP را ببینید.', '/routing bgp session print', 'routing bgp session print', 'نشست Established است و فیلترها فعال. 🚧', { nodes: ['w'], links: [['b', 'w']] })
  ] },

{ order: 189, slug: 'mtcre-ospf-auth', icon: '🔑', title: 'MTCRE: احراز هویت OSPF', story: 'هر کسی نباید بتواند همسایه‌ی OSPF شود. روی interface-template احراز هویت MD5 تنظیم می‌کنید.',
  nodes: [N('a', 'R1', 'router', 120, 150), N('b', 'R2', 'router', 380, 150), N('l', 'LAN', 'pc', 600, 150)],
  links: [['a', 'b'], ['b', 'l']], start: { nodes: ['a', 'b'], links: [['a', 'b']] },
  steps: [
    st('روی interface-template ناحیه‌ی backbone احراز هویت MD5 با کلید OSPFKEY بگذارید.', '/routing ospf interface-template add area=backbone networks=10.0.0.0/30 authentication=md5 authentication-key=OSPFKEY', 'routing ospf interface-template add .*area=backbone.*networks=10\\.0\\.0\\.0/30.*authentication=md5.*authentication-key=OSPFKEY', 'بسته‌های OSPF حالا امضا دارند.', W0, [w('authentication-key=(?!OSPFKEY)', 'کلید باید OSPFKEY باشد.')]),
    st('شبکه‌ی LAN را در template با passive اعلام کنید.', '/routing ospf interface-template add area=backbone networks=192.168.50.0/24 passive', 'routing ospf interface-template add (?=[^]*area=backbone)(?=[^]*networks=192\.168\.50\.0/24)(?=[^]*passive)', 'روی LAN دیگر Hello فرستاده نمی‌شود.', { nodes: ['l'], links: [['b', 'l']] }),
    st('همسایه‌های OSPF را ببینید و وضعیت Full را چک کنید.', '/routing ospf neighbor print', 'routing ospf neighbor print', 'همسایگی برقرار است و کسی بدون کلید نمی‌تواند وارد شود. 🔑'),
    st('مسیرهای OSPF را ببینید.', '/routing ospf route print', 'routing ospf route print', 'مسیرهای OSPF با احراز هویت سالم هستند.')
  ] }
];
