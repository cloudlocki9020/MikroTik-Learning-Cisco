// مسیر CCNP (سطح حرفه‌ای Cisco): OSPF پیشرفته، EIGRP، HSRP، BGP و کنترل مسیر
const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });
module.exports = [
{ order: 58, slug: 'ccnp-ospf-advanced', title: 'OSPF پیشرفته: DR/BDR، Cost و Stub', level: 'CCNP · بخش ۱',
  summary: 'انتخاب DR، تنظیم Cost و کاهش بار با Area نوع Stub.',
  scene: { nodes: [rt('a', 'R1 (DR)', 100, 150), rt('s', 'سگمنت', 330, 150), rt('b', 'R2', 560, 60), rt('c', 'R3', 560, 240)], links: [['a', 's'], ['s', 'b'], ['s', 'c']] },
  steps: [
    { title: 'DR و BDR', text: 'در شبکه‌های Broadcast/Multi-access همه‌ی روترها با هم همسایه‌ی کامل (Full) نمی‌شوند؛ فقط با DR و BDR. DR با بالاترین OSPF priority (پیش‌فرض 1) و در تساوی بالاترین Router ID انتخاب می‌شود. priority صفر یعنی روتر هرگز DR نمی‌شود. DR غیرپیش‌دستانه است: روتری که بعداً با priority بالاتر بیاید DR فعلی را جایگزین نمی‌کند.', say: 'DR یکی است؛ بقیه DROTHER.', cmd: 'interface gigabitEthernet0/0\nip ospf priority 100', hop: ['a', 's', 'b'] },
    { title: 'Cost و مبنای پهنای‌باند', text: 'cost هر لینک = پهنای‌باند مرجع ÷ پهنای‌باند لینک. مرجع پیش‌فرض 100Mbps است، پس لینک‌های 100M و 1G و 10G همگی cost برابر 1 می‌گیرند. با auto-cost reference-bandwidth مبنای بزرگ‌تری (مثلاً 10000) بگذارید (روی همه‌ی روترها یکسان) یا cost را دستی بدهید.', say: 'مبنا را بزرگ کن تا لینک‌های سریع‌تر متمایز شوند.', cmd: 'interface gigabitEthernet0/0\nip ospf cost 10\nrouter ospf 1\nauto-cost reference-bandwidth 10000', hop: ['a', 's', 'c'] },
    { title: 'Stub Area', text: 'در Area نوع Stub، LSAهای نوع 5 (External) وارد نمی‌شوند و به‌جایشان یک مسیر پیش‌فرض داده می‌شود؛ جدول مسیر شعبه‌ها کوچک می‌ماند. دستور area x stub باید روی همه‌ی روترهای آن Area یکسان باشد. Area 0 هرگز Stub نمی‌شود.', say: 'کوچک‌تر، سریع‌تر.', cmd: 'router ospf 1\narea 1 stub\nend\nshow ip ospf interface brief', hop: ['b', 's', 'a'] }
  ],
  quiz: [{ q: 'در یک سگمنت Broadcast، DR چگونه انتخاب می‌شود؟', options: ['کمترین cost', 'بالاترین OSPF priority و در تساوی بالاترین Router ID', 'کمترین MAC'], answer: 1, why: 'priority صفر یعنی روتر هرگز DR نمی‌شود.' }] },

{ order: 59, slug: 'ccnp-eigrp', title: 'EIGRP: Successor و Feasible Successor', level: 'CCNP · بخش ۲',
  summary: 'پروتکل Advanced Distance-Vector سیسکو: همسایگی، metric و همگرایی سریع.',
  scene: { nodes: [pc('l', 'LAN-A', 70, 150), rt('a', 'R1', 240, 150), rt('b', 'R2', 430, 150), pc('m', 'LAN-B', 570, 150)], links: [['l', 'a'], ['a', 'b'], ['b', 'm']] },
  steps: [
    { title: 'شروع EIGRP', text: 'EIGRP با شماره‌ی AS (فرایند) کار می‌کند و دو روتر فقط وقتی همسایه می‌شوند که AS یکسان باشد. دستور network مثل OSPF با wildcard mask نوشته می‌شود. AD داخلی EIGRP برابر 90 است. با passive-interface اینترفیس کاربران را بی‌صدا کنید.', say: 'AS باید یکی باشد.', cmd: 'router eigrp 100\nnetwork 10.0.12.0 0.0.0.3\nnetwork 192.168.10.0 0.0.0.255\nno auto-summary\npassive-interface gigabitEthernet0/0', hop: ['l', 'a', 'b', 'm'] },
    { title: 'Metric', text: 'EIGRP به‌صورت پیش‌فرض فقط پهنای‌باند (کمترین در مسیر) و تأخیر (جمع تأخیرها) را در metric می‌گیرد. Reliability و Load پیش‌فرض خاموش‌اند. Successor مسیر با کمترین metric است.', say: 'پهنای‌باند و تأخیر.', cmd: 'show ip eigrp neighbors', hop: ['a', 'b'] },
    { title: 'Feasible Successor', text: 'اگر مسیر یدکی شرط Feasibility را داشته باشد (Reported Distance آن از Feasible Distance مسیر Successor کمتر باشد) Feasible Successor است و با خرابی Successor بی‌درنگ و بدون محاسبه‌ی مجدد (DUAL) جایگزین می‌شود؛ به همین دلیل EIGRP همگرایی بسیار سریعی دارد.', say: 'یدک آماده، بدون محاسبه‌ی دوباره.', cmd: 'show ip eigrp topology', hop: ['b', 'a'] }
  ],
  quiz: [{ q: 'Feasible Successor چیست؟', options: ['مسیر اصلی (Successor)', 'مسیر یدکی که شرط Feasibility را دارد و فوراً جایگزین می‌شود', 'همسایه‌ی جدید'], answer: 1, why: 'چون بدون حلقه است، بدون محاسبه‌ی مجدد استفاده می‌شود.' }] },

{ order: 60, slug: 'ccnp-hsrp', title: 'FHRP و HSRP', level: 'CCNP · بخش ۳',
  summary: 'Gateway مجازی مشترک بین دو روتر برای حذف نقطه‌ی شکست واحد.',
  scene: { nodes: [pc('u', 'کاربران', 80, 150), rt('a', 'R1 (Active)', 320, 60), rt('b', 'R2 (Standby)', 320, 240), net('i', 'اینترنت', 570, 150)], links: [['u', 'a'], ['u', 'b'], ['a', 'i'], ['b', 'i']] },
  steps: [
    { title: 'مشکل Gateway واحد', text: 'اگر کاربران یک Gateway داشته باشند و آن روتر خراب شود، شبکه قطع می‌شود. FHRP (First Hop Redundancy Protocol) مثل HSRP دو روتر را با یک آدرس و MAC مجازی مشترک می‌کند و کاربران همین آدرس مجازی را Gateway می‌گذارند.', say: 'یک Gateway مجازی، دو روتر واقعی.', cmd: '', hop: ['u', 'a', 'i'] },
    { title: 'تنظیم HSRP', text: 'روی هر روتر استقرار آدرس واقعی خودش و آدرس مجازی مشترک با standby x ip. روتر با priority بالاتر (پیش‌فرض 100) Active می‌شود. preempt اجازه می‌دهد روتر با priority بالاتر پس از تعمیر دوباره Active شود.', say: 'priority بالاتر = Active.', cmd: 'interface gigabitEthernet0/0\nip address 192.168.10.2 255.255.255.0\nstandby 1 ip 192.168.10.1\nstandby 1 priority 110\nstandby 1 preempt', hop: ['a'] },
    { title: 'بررسی و خرابی', text: 'با show standby brief حالت هر روتر (Active/Standby) دیده می‌شود. اگر Active پیام Hello نفرستد، Standby بعد از Hold Time Active می‌شود و آدرس مجازی را برمی‌دارد.', say: 'Hello قطع شد؟ جابه‌جایی!', cmd: 'show standby brief', hop: ['b', 'u'] }
  ],
  quiz: [{ q: 'preempt در HSRP چه می‌کند؟', options: ['HSRP را خاموش می‌کند', 'اجازه می‌دهد روتر با priority بالاتر پس از برگشت دوباره Active شود', 'priority را صفر می‌کند'], answer: 1, why: 'بدون preempt، Active فعلی تا خرابی‌اش Active می‌ماند.' }] },

{ order: 61, slug: 'ccnp-bgp', title: 'BGP در Cisco IOS', level: 'CCNP · بخش ۴',
  summary: 'همسایگی eBGP و iBGP، اعلام prefix و خواندن جدول BGP.',
  scene: { nodes: [rt('a', 'R1 (AS 65001)', 110, 150), net('i', 'ISP (AS 65002)', 360, 150), net('n', 'اینترنت', 580, 150)], links: [['a', 'i'], ['i', 'n']] },
  steps: [
    { title: 'همسایگی دستی روی TCP', text: 'BGP همسایه‌ها را دستی تعریف می‌کند و با TCP پورت 179 به هم وصل می‌شود. اگر ASN همسایه با ASN خودتان متفاوت باشد eBGP است (AD برابر 20) و اگر برابر باشد iBGP (AD برابر 200).', say: 'neighbor + remote-as.', cmd: 'router bgp 65001\nneighbor 203.0.113.1 remote-as 65002', hop: ['a', 'i'] },
    { title: 'اعلام prefix', text: 'دستور network فقط prefixی را اعلام می‌کند که دقیقاً با همین طول در جدول مسیریابی موجود باشد؛ برای شبکه‌ی خودتان معمولاً یک مسیر Null0 می‌سازند. ماسک با کلمه‌ی mask و به‌صورت ماسک شبکه (نه wildcard) نوشته می‌شود.', say: 'prefix باید در جدول باشد.', cmd: 'ip route 192.0.2.0 255.255.255.0 Null0\nrouter bgp 65001\nnetwork 192.0.2.0 mask 255.255.255.0', hop: ['a'] },
    { title: 'بررسی', text: 'show ip bgp summary وضعیت همسایه‌ها را نشان می‌دهد: اگر در ستون State/PfxRcd عدد ببینید همسایگی Established است؛ اگر Idle یا Active ببینید همسایگی برقرار نشده است (آدرس یا ASN یا مسیر TCP را بررسی کنید).', say: 'عدد یعنی Established، Active/Idle یعنی مشکل.', cmd: 'show ip bgp summary\nshow ip bgp', hop: ['i', 'n'] }
  ],
  quiz: [{ q: 'AD پیش‌فرض eBGP چند است؟', options: ['200', '20', '110'], answer: 1, why: 'eBGP برابر 20 و iBGP برابر 200 است.' }] },

{ order: 62, slug: 'ccnp-route-control', title: 'کنترل مسیر: Prefix-list، Route-map و Redistribute', level: 'CCNP · بخش ۵',
  summary: 'وارد کردن مسیرها از یک منبع به منبع دیگر با فیلتر و تغییر ویژگی‌ها.',
  scene: { nodes: [net('e', 'مسیرهای ایستا', 80, 150), rt('a', 'R1 (ASBR)', 330, 150), rt('b', 'R2 (OSPF)', 570, 150)], links: [['e', 'a'], ['a', 'b']] },
  steps: [
    { title: 'Prefix-list', text: 'Prefix-list فهرستی از prefixها (با محدوده‌ی طول prefix با ge و le) است و برای فیلتر مسیر از ACL دقیق‌تر و خواناتر است. هر خط seq دارد و مثل ACL یک deny ضمنی در انتها هست.', say: 'دقیق‌تر از ACL برای مسیرها.', cmd: 'ip prefix-list ALLOW-STATIC seq 5 permit 172.16.0.0/16', hop: ['e', 'a'] },
    { title: 'Route-map', text: 'Route-map از چند بند (sequence) ساخته می‌شود که با match شرط‌ها را می‌سنجد و با set ویژگی‌ها (مثل metric) را تغییر می‌دهد. مسیری که با هیچ بند permit نخورد رد می‌شود (deny ضمنی).', say: 'اگر match شد، set کن.', cmd: 'route-map STATIC-TO-OSPF permit 10\nmatch ip address prefix-list ALLOW-STATIC\nset metric 50', hop: ['a'] },
    { title: 'Redistribute', text: 'redistribute مسیرهای یک منبع (static، connected، eigrp و ...) را وارد پروتکل دیگر می‌کند. برای OSPF کلمه‌ی subnets لازم است وگرنه فقط شبکه‌های classful می‌روند. همیشه با route-map فیلتر کنید تا مسیرهای ناخواسته پخش نشوند.', say: 'همیشه فیلتر کن.', cmd: 'router ospf 1\nredistribute static subnets route-map STATIC-TO-OSPF\nend\nshow route-map', hop: ['a', 'b'] }
  ],
  quiz: [{ q: 'در redistribute static برای OSPF، کلمه‌ی subnets چه می‌کند؟', options: ['NAT می‌سازد', 'شبکه‌های غیر classful (زیرشبکه‌ها) را هم وارد می‌کند', 'فقط classful را وارد می‌کند'], answer: 1, why: 'بدون subnets فقط شبکه‌های classful وارد می‌شوند.' }] },

// ===== افزوده‌های تکمیلی CCNP =====
{ order: 130, slug: 'ccnp-vrf', title: 'VRF: چند جدول مسیر مستقل روی یک روتر', level: 'CCNP · بخش ۶',
  summary: 'جدا کردن کامل مسیریابی مشتریان یا بخش‌ها روی یک دستگاه با VRF.',
  scene: { nodes: [rt('r', 'PE (VRF)', 300, 150), net('a', 'مشتری A', 80, 80), net('b', 'مشتری B', 80, 240), net('c', 'MPLS Core', 550, 150)], links: [['a', 'r'], ['b', 'r'], ['r', 'c']] },
  steps: [
    { title: 'ساخت VRF', text: 'VRF (Virtual Routing and Forwarding) جدول مسیر جداگانه‌ای می‌سازد؛ دو مشتری می‌توانند آدرس یکسان داشته باشند و هیچ‌وقت هم را نبینند. با ip vrf ساخته می‌شود و با rd (Route Distinguisher) شناسه‌ی منحصربه‌فرد می‌گیرد.', say: 'دو مشتری، دو جدول، یک روتر.', cmd: 'ip vrf CUST-A\nrd 65001:10', hop: ['r'] },
    { title: 'اینترفیس در VRF', text: 'اینترفیس مشتری را با ip vrf forwarding به VRF می‌چسبانید؛ توجه کنید آدرس اینترفیس پاک می‌شود و باید دوباره بدهید. برای مسیر پیش‌فرض داخل VRF از ip route vrf استفاده کنید.', say: 'این پورت مال مشتری A است.', cmd: 'interface gigabitEthernet0/0\nip vrf forwarding CUST-A\nip address 10.10.0.1 255.255.255.0', hop: ['a', 'r'] },
    { title: 'بررسی', text: 'با show ip vrf و show ip route vrf CUST-A جدول مستقل را ببینید. برای ارتباط بین VRFها باید Route Leakage با rd/route-target انجام دهید (در MPLS L3VPN).', say: 'هر VRF دنیای خودش.', cmd: 'end\nshow ip vrf\nshow ip route vrf CUST-A', hop: ['r', 'c'] }
  ],
  quiz: [{ q: 'RD در VRF چه نقشی دارد؟', options: ['رمزنگاری', 'شناسه‌ی منحصربه‌فرد برای تمایز مسیرها در BGP', 'تعیین پهنای‌باند'], answer: 1, why: 'RD پیشوند مسیر در MP-BGP است تا مسیرهای VRFهای مختلف قاطی نشوند.' }] },

{ order: 131, slug: 'ccnp-bfd', title: 'BFD و Fast Convergence', level: 'CCNP · بخش ۷',
  summary: 'کشف سریع خرابی لینک با BFD و همکاری با OSPF/EIGRP.',
  scene: { nodes: [rt('a', 'R1', 120, 150), rt('b', 'R2', 380, 150), net('n', 'LAN', 560, 150)], links: [['a', 'b'], ['b', 'n']] },
  steps: [
    { title: 'چرا BFD', text: 'زمان کشف خرابی OSPF با Hello 10 ثانیه و Dead 40 ثانیه طول می‌کشد؛ برای شبکه‌های حساس زیاد است. BFD یک پروتکل سبک است که هر دو سر را با فاصله‌ی میلی‌ثانیه تست می‌کند و در صورت قطع، سریع به OSPF/EIGRP خبر می‌دهد.', say: 'خرابی را در چند میلی‌ثانیه می‌فهمم.', cmd: 'interface gigabitEthernet0/0\nbfd interval 300 min_rx 300 multiplier 3', hop: ['a', 'b'] },
    { title: 'فعال کردن برای OSPF', text: 'با ip ospf bfd روی اینترفیس یا bfd all-interfaces در فرایند OSPF، BFD را به همسایگی وصل می‌کنید.', say: 'BFD را به OSPF وصل کن.', cmd: 'interface gigabitEthernet0/0\nip ospf bfd', hop: ['a', 'b'] },
    { title: 'بررسی', text: 'با show bfd neighbors وضعیت همسایه‌های BFD را ببینید. حواستان باشد تایمرهای خیلی تند روی لینک‌های شلوغ می‌توانند فلپ کاذب بسازند.', say: 'همسایه‌ی BFD باید Up باشد.', cmd: 'end\nshow bfd neighbors', hop: ['b'] }
  ],
  quiz: [{ q: 'کار اصلی BFD چیست؟', options: ['کشف سریع خرابی لینک و خبر دادن به پروتکل مسیریابی', 'رمزنگاری مسیرها', 'ساخت تونل'], answer: 0, why: 'BFD یک مکانیزم سریع تشخیص خرابی است، نه پروتکل مسیریابی.' }] },

{ order: 132, slug: 'ccnp-mpls', title: 'مبانی MPLS و L3VPN', level: 'CCNP · بخش ۸',
  summary: 'برچسب‌ها، LDP و جدول forwarding برچسبی.',
  scene: { nodes: [net('a', 'CE-A', 70, 150), rt('p', 'PE-A', 250, 150), rt('q', 'P', 400, 150), rt('r', 'PE-B', 550, 150)], links: [['a', 'p'], ['p', 'q'], ['q', 'r']] },
  steps: [
    { title: 'برچسب', text: 'MPLS به‌جای نگاه کردن به آدرس IP در هر روتر، یک برچسب کوتاه به بسته می‌چسباند و روترها فقط برچسب را عوض می‌کنند (Label Swapping). این کار forwarding را سریع و مسیرها را مستقل از آدرس مقصد می‌کند.', say: 'برچسب را عوض کن، به IP کار نداشته باش.', cmd: 'mpls label protocol ldp', hop: ['p', 'q', 'r'] },
    { title: 'LDP', text: 'LDP برچسب‌ها را بین روترها توزیع می‌کند. روی اینترفیس‌های هسته mpls ip را روشن کنید و با show mpls ldp neighbor همسایه‌ها را ببینید.', say: 'برچسب‌ها را با هم رد و بدل کنید.', cmd: 'interface gigabitEthernet0/0\nmpls ip', hop: ['p', 'q'] },
    { title: 'بررسی جدول', text: 'با show mpls forwarding-table جدول برچسب‌ها (برچسب ورودی، خروجی و next-hop) را ببینید. در L3VPN برچسب دوم برای VRF مشتری استفاده می‌شود.', say: 'دو برچسب: یکی برای مسیر، یکی برای مشتری.', cmd: 'end\nshow mpls forwarding-table', hop: ['q', 'r'] }
  ],
  quiz: [{ q: 'در MPLS، روتر هسته بر اساس چه چیزی بسته را هدایت می‌کند؟', options: ['آدرس IP مقصد', 'برچسب (Label)', 'آدرس MAC'], answer: 1, why: 'Forwarding در MPLS با جابجایی برچسب انجام می‌شود.' }] }
];
