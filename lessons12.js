// مسیر MTCRE (مسیریابی حرفه‌ای در RouterOS 7). نحو را با مستند نسخه‌ی خودتان تطبیق دهید.
const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 42, slug: 'routing-fundamentals', title: 'اصول جدول مسیریابی: انتخاب مسیر و مسیر بازگشتی', level: 'MTCRE · بخش ۱',
  summary: 'روتر بین چند مسیر چطور انتخاب می‌کند (prefix، distance) و مسیر بازگشتی (Recursive) یعنی چه.',
  scene: { nodes: [rt('a', 'R1', 90, 150), rt('b', 'R2', 320, 60), rt('c', 'R3', 320, 240), net('n', 'شبکه‌ی مقصد', 560, 150)], links: [['a', 'b'], ['a', 'c'], ['b', 'n'], ['c', 'n']] },
  steps: [
    { title: 'ترتیب انتخاب مسیر', text: 'روتر ابتدا طولانی‌ترین prefix منطبق با مقصد را انتخاب می‌کند (مثلاً /24 بر /16 ارجحیت دارد). اگر چند مسیر با prefix یکسان باشند، مسیری که distance کمتر دارد (اعتبار بیشتر) برنده است؛ مسیر با distance بیشتر فقط وقتی فعال می‌شود که مسیر بهتر از دسترس خارج شود.', say: 'اول دقیق‌ترین prefix، بعد کمترین distance.', cmd: '/ip route add dst-address=10.20.0.0/16 gateway=10.0.0.2 distance=1\n/ip route add dst-address=10.20.0.0/16 gateway=10.0.1.2 distance=10\n/ip route print where dst-address=10.20.0.0/16', hop: ['a', 'b', 'n'] },
    { title: 'مسیر بازگشتی (Recursive)', text: 'gateway یک مسیر لازم نیست مستقیماً به روتر متصل باشد؛ می‌تواند آدرسی باشد که خودش با مسیر دیگری حل می‌شود (مثلاً Loopback روتر مقابل). به این روش recursive می‌گویند: اگر مسیر Loopback عوض شود، همه‌ی مسیرهایی که از آن gateway استفاده می‌کنند خودکار دنبالش می‌روند.', say: 'gateway را با یک مسیر دیگر پیدا می‌کنم.', cmd: '/ip route add dst-address=10.255.255.1/32 gateway=10.0.0.2\n/ip route add dst-address=172.16.0.0/16 gateway=10.255.255.1', hop: ['a', 'b', 'n'] },
    { title: 'تشخیص خرابی', text: 'مسیر ایستا فقط وقتی غیرفعال می‌شود که gateway ديگر در جدول قابل‌حل نباشد؛ اگر روتر بعدی خراب شود ولی لینک سالم بماند، مسیر فعال می‌ماند. با check-gateway=ping روتر مرتب gateway را Ping می‌کند و در صورت قطع شدن مسیر را غیرفعال می‌کند تا مسیر یدک (distance بیشتر) فعال شود.', say: 'اگر جواب نداد، مسیر یدک!', cmd: '/ip route set [find dst-address=172.16.0.0/16] check-gateway=ping\n/ip route add dst-address=172.16.0.0/16 gateway=10.0.1.2 distance=10', hop: ['a', 'c', 'n'] }
  ],
  quiz: [{ q: 'اگر دو مسیر با prefix یکسان داشته باشیم، کدام فعال می‌شود؟', options: ['مسیر با distance کمتر', 'مسیر با distance بیشتر', 'هر دو همزمان'], answer: 0, why: 'distance کمتر یعنی اعتبار بیشتر؛ مسیر دیگر فقط یدک است.' }, { q: "تفاوت Distance-Vector و Link-State چیست؟", options: ["Distance-Vector همسایه‌ها را می‌شناسد، Link-State کل توپولوژی را", "هیچ تفاوتی ندارند", "Link-State فقط برای IPv6 است"], answer: 0, why: "OSPF link-state و RIP distance-vector است." }] },

{ order: 43, slug: 'policy-routing-rules', title: 'Policy Routing با Routing Rule', level: 'MTCRE · بخش ۲',
  summary: 'تعیین مسیر بر اساس آدرس مبدأ، بدون Mangle: جدول‌های مسیریابی جدا و Routing Rule. (RouterOS 7)',
  scene: { nodes: [pc('v', 'PC مدیر', 80, 70), pc('u', 'کاربران', 80, 240), rt('r', 'روتر', 320, 150), net('a', 'ISP-A', 570, 70), net('b', 'ISP-B', 570, 240)], links: [['v', 'r'], ['u', 'r'], ['r', 'a'], ['r', 'b']] },
  steps: [
    { title: 'جدول مسیریابی جدا', text: 'در RouterOS 7 می‌توان چند جدول مسیریابی (با fib) ساخت و در هر کدام مسیر پیش‌فرض متفاوتی گذاشت. جدول اصلی main است.', say: 'هر جدول، دنیای مسیریابی خودش.', cmd: '/routing table add name=vip-table fib\n/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 routing-table=vip-table', hop: ['r', 'b'] },
    { title: 'Routing Rule', text: 'Routing Rule مشخص می‌کند بسته‌ای که شرط مشخصی دارد (مثل آدرس مبدأ) از کدام جدول عبور کند. با action=lookup-only-in-table فقط همان جدول بررسی می‌شود و اگر مسیری پیدا نشد، بسته به main نمی‌رود. با action=lookup اگر مسیری پیدا نشد سراغ جدول بعدی می‌رود.', say: 'این آدرس فقط از جدول ویژه‌ی خودش!', cmd: '/routing rule add src-address=192.168.88.50/32 action=lookup-only-in-table table=vip-table', hop: ['v', 'r', 'b'] },
    { title: 'مزیت نسبت به Mangle', text: 'برای تصمیم‌های ساده بر اساس مبدأ یا مقصد، Routing Rule ساده‌تر و سریع‌تر از Mangle است و CPU کمتری می‌گیرد. برای شرط‌های پیچیده‌تر (پورت، پروتکل، اتصال) هنوز به Mangle نیاز دارید.', say: 'ساده‌تر از Mangle، وقتی کافی است.', cmd: '/routing rule print', hop: ['u', 'r', 'a'] }
  ],
  quiz: [{ q: 'تفاوت action=lookup-only-in-table با lookup چیست؟', options: ['هیچ تفاوتی ندارند', 'در lookup-only-in-table اگر در جدول مسیر پیدا نشد به جدول بعدی نمی‌رود', 'lookup-only-in-table ترافیک را Drop می‌کند'], answer: 1, why: 'lookup عادی در صورت نبودن مسیر سراغ جدول بعدی می‌رود.' }, { q: "Policy Routing بر اساس چه چیزی مسیر را انتخاب می‌کند؟", options: ["قوانین (مثل منبع یا mark)", "فقط Destination", "فقط Interface"], answer: 0, why: "در /ip route rule تعریف می‌شود." }] },

{ order: 44, slug: 'ospf-multiarea', title: 'OSPF چندناحیه‌ای: ABR، Stub و Passive', level: 'MTCRE · بخش ۳',
  summary: 'تقسیم شبکه‌ی بزرگ به Areaها، نقش ABR و کاهش بار با Stub. (RouterOS 7)',
  scene: { nodes: [rt('a', 'R0 (Area 0)', 90, 150), rt('b', 'R1 (ABR)', 300, 150), rt('c', 'R2 (Area 1)', 510, 150), pc('l', 'LAN', 570, 60)], links: [['a', 'b'], ['b', 'c'], ['c', 'l']] },
  steps: [
    { title: 'چرا Area؟', text: 'در شبکه‌ی بزرگ، اگر همه‌ی روترها در یک Area باشند هر تغییر کوچک به همه‌ی روترها اطلاع داده می‌شود و پایگاه داده‌ی OSPF بزرگ می‌شود. با Area بندی، تغییرات داخل هر Area محدود می‌ماند. همه‌ی Areaها باید به Area 0 (Backbone) وصل باشند.', say: 'تغییرات محلی، محلی می‌مانند.', cmd: '', hop: ['a', 'b', 'c'] },
    { title: 'ABR و Stub', text: 'روتری که اینترفیس‌هایش در دو Area است ABR (Area Border Router) نام دارد و خلاصه‌ی مسیرها را بین Areaها رد و بدل می‌کند. در Area از نوع Stub مسیرهای خارجی (External) وارد نمی‌شوند و به‌جای آن‌ها یک مسیر پیش‌فرض داده می‌شود؛ مناسب شعبه‌های کوچک.', say: 'من مرز دو Area هستم.', cmd: '/routing ospf area add name=area1 area-id=0.0.0.1 instance=ospf1 type=stub\n/routing ospf interface-template add area=backbone networks=10.0.1.0/30\n/routing ospf interface-template add area=area1 networks=10.0.2.0/30', hop: ['b'] },
    { title: 'Passive و بررسی', text: 'شبکه‌ی کاربران را در Area مربوط اعلام کنید ولی passive بگذارید تا روی آن Hello فرستاده نشود. بعد همسایه‌ها و مسیرها را بررسی کنید.', say: 'LAN را اعلام کن، ولی Hello نفرست.', cmd: '/routing ospf interface-template add area=area1 networks=192.168.30.0/24 passive\n/routing ospf neighbor print', hop: ['c', 'l'] }
  ],
  quiz: [{ q: 'ABR در OSPF چه روتری است؟', options: ['روتری که به اینترنت وصل است', 'روتری که اینترفیس‌هایش در بیش از یک Area است', 'روتر Master در VRRP'], answer: 1, why: 'ABR مرز بین Areaها را می‌سازد.' }, { q: "ناحیه‌ی Area 0 چه نقشی دارد؟", options: ["ستون فقرات OSPF", "ناحیه‌ی اختیاری", "ناحیه‌ی خارجی"], answer: 0, why: "همه‌ی ناحیه‌ها باید به آن وصل شوند." }] },

{ order: 45, slug: 'ospf-redistribute', title: 'توزیع مسیر (Redistribute) در OSPF', level: 'MTCRE · بخش ۴',
  summary: 'وارد کردن مسیرهای ایستا و مستقیم به OSPF و نقش ASBR. (فیلتر مسیرها را از مستند نسخه‌ی خود بخوانید)',
  scene: { nodes: [rt('a', 'R1', 90, 150), rt('b', 'R2 (ASBR)', 320, 150), net('x', 'شبکه‌ی خارجی', 560, 150)], links: [['a', 'b'], ['b', 'x']] },
  steps: [
    { title: 'مسیرهایی که OSPF نمی‌شناسد', text: 'OSPF فقط شبکه‌هایی را اعلام می‌کند که برایشان interface-template نوشته شده. مسیرهای ایستا یا شبکه‌های پشت یک پروتکل دیگر را باید با redistribute وارد OSPF کرد. روتری که مسیر خارجی وارد OSPF می‌کند ASBR (Autonomous System Boundary Router) نام دارد.', say: 'من پل بین دنیای بیرون و OSPF هستم.', cmd: '/ip route add dst-address=172.16.0.0/16 gateway=10.9.9.1', hop: ['b', 'x'] },
    { title: 'Redistribute', text: 'در Instance مشخص کنید چه منابعی وارد OSPF شوند (connected، static، bgp و ...). مسیرهای وارد‌شده در OSPF به‌صورت External دیده می‌شوند و هزینه‌ی آن‌ها با مسیرهای داخلی فرق دارد.', say: 'هر چه static دارم را به همه بگو.', cmd: '/routing ospf instance set ospf1 redistribute=connected,static', hop: ['b', 'a'] },
    { title: 'احتیاط', text: 'redistribute بدون فیلتر ممکن است مسیرهای ناخواسته (یا کل جدول) را وارد OSPF کند و شبکه را ناپایدار کند. در محیط واقعی حتماً با فیلتر مسیر (طبق مستند RouterOS 7) فقط شبکه‌های لازم را وارد کنید.', say: 'بدون فیلتر، مسیرهای ناخواسته هم پخش می‌شوند.', cmd: '/routing ospf neighbor print\n/ip route print where dst-address=172.16.0.0/16', hop: ['a', 'b'] }
  ],
  quiz: [{ q: 'روتری که مسیرهای خارجی را وارد OSPF می‌کند چه نام دارد؟', options: ['ABR', 'ASBR', 'DR'], answer: 1, why: 'ASBR مرز بین OSPF و منبع خارجی مسیر است.' }, { q: "Redistribute چه کاری می‌کند؟", options: ["انتقال مسیرها بین پروتکل‌ها", "رمزنگاری", "فیلتر کردن"], answer: 0, why: "مثلاً از Static به OSPF." }] },

{ order: 46, slug: 'bgp-basics', title: 'مبانی BGP: ASN، eBGP و اعلام Prefix', level: 'MTCRE · بخش ۵',
  summary: 'اتصال به ISP با eBGP و اعلام شبکه‌ی خودتان. نحو BGP در RouterOS 7 بین نسخه‌ها فرق می‌کند؛ با مستند نسخه‌ی خود تطبیق دهید.',
  scene: { nodes: [rt('m', 'روتر شما (AS 65000)', 110, 150), net('i', 'ISP (AS 65001)', 360, 150), net('n', 'اینترنت', 580, 150)], links: [['m', 'i'], ['i', 'n']] },
  steps: [
    { title: 'ASN و eBGP', text: 'BGP پروتکل مسیریابی بین سازمان‌هاست. هر سازمان یک ASN (شماره‌ی سیستم خودمختار) دارد. اتصال BGP بین دو ASN متفاوت eBGP و داخل یک ASN، iBGP نام دارد. BGP روی TCP پورت 179 کار می‌کند و همسایه‌ها را دستی تعریف می‌کنید.', say: 'ASN هویت من در اینترنت است.', cmd: '/routing bgp template set default as=65000', hop: ['m', 'i'] },
    { title: 'اعلام Prefix', text: 'برای اینکه BGP بتواند یک prefix را اعلام کند، آن prefix باید در جدول مسیریابی وجود داشته باشد (مثلاً با یک مسیر blackhole). آدرس‌هایی که می‌خواهید اعلام شوند را در یک Address List بگذارید و آن را در اتصال BGP به‌عنوان خروجی معرفی کنید.', say: 'شبکه‌ی من: 192.0.2.0/24.', cmd: '/ip firewall address-list add list=bgp-nets address=192.0.2.0/24\n/ip route add dst-address=192.0.2.0/24 blackhole', hop: ['m'] },
    { title: 'اتصال به ISP', text: 'اتصال BGP با آدرس و ASN همسایه، نقش eBGP و قالب (template) تعریف می‌شود. بعد وضعیت Session را ببینید: Established یعنی برقرار شده. مسیرهای دریافتی از ISP را در جدول مسیریابی بررسی کنید.', say: 'Established یعنی همسایه‌ها با هم صحبت می‌کنند.', cmd: '/routing bgp connection add name=to-isp remote.address=203.0.113.1 remote.as=65001 local.role=ebgp templates=default output.network=bgp-nets\n/routing bgp session print', hop: ['m', 'i', 'n'] }
  ],
  quiz: [{ q: 'BGP روی کدام پروتکل و پورت کار می‌کند؟', options: ['UDP 179', 'TCP 179', 'TCP 80'], answer: 1, why: 'BGP از TCP پورت 179 استفاده می‌کند.' }, { q: "BGP از چه نوع پروتکلی است؟", options: ["Path-Vector", "Link-State", "Distance-Vector"], answer: 0, why: "با AS-Path مسیر را انتخاب می‌کند." }] }
];
