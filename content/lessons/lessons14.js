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
  quiz: [{ q: 'در یک سگمنت Broadcast، DR چگونه انتخاب می‌شود؟', options: ['کمترین cost', 'بالاترین OSPF priority و در تساوی بالاترین Router ID', 'کمترین MAC'], answer: 1, why: 'priority صفر یعنی روتر هرگز DR نمی‌شود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["DR/BDR، Cost و Stub", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «DR/BDR، Cost و Stub» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 59, slug: 'ccnp-eigrp', title: 'EIGRP: Successor و Feasible Successor', level: 'CCNP · بخش ۲',
  summary: 'پروتکل Advanced Distance-Vector سیسکو: همسایگی، metric و همگرایی سریع.',
  scene: { nodes: [pc('l', 'LAN-A', 70, 150), rt('a', 'R1', 240, 150), rt('b', 'R2', 430, 150), pc('m', 'LAN-B', 570, 150)], links: [['l', 'a'], ['a', 'b'], ['b', 'm']] },
  steps: [
    { title: 'شروع EIGRP', text: 'EIGRP با شماره‌ی AS (فرایند) کار می‌کند و دو روتر فقط وقتی همسایه می‌شوند که AS یکسان باشد. دستور network مثل OSPF با wildcard mask نوشته می‌شود. AD داخلی EIGRP برابر 90 است. با passive-interface اینترفیس کاربران را بی‌صدا کنید.', say: 'AS باید یکی باشد.', cmd: 'router eigrp 100\nnetwork 10.0.12.0 0.0.0.3\nnetwork 192.168.10.0 0.0.0.255\nno auto-summary\npassive-interface gigabitEthernet0/0', hop: ['l', 'a', 'b', 'm'] },
    { title: 'Metric', text: 'EIGRP به‌صورت پیش‌فرض فقط پهنای‌باند (کمترین در مسیر) و تأخیر (جمع تأخیرها) را در metric می‌گیرد. Reliability و Load پیش‌فرض خاموش‌اند. Successor مسیر با کمترین metric است.', say: 'پهنای‌باند و تأخیر.', cmd: 'show ip eigrp neighbors', hop: ['a', 'b'] },
    { title: 'Feasible Successor', text: 'اگر مسیر یدکی شرط Feasibility را داشته باشد (Reported Distance آن از Feasible Distance مسیر Successor کمتر باشد) Feasible Successor است و با خرابی Successor بی‌درنگ و بدون محاسبه‌ی مجدد (DUAL) جایگزین می‌شود؛ به همین دلیل EIGRP همگرایی بسیار سریعی دارد.', say: 'یدک آماده، بدون محاسبه‌ی دوباره.', cmd: 'show ip eigrp topology', hop: ['b', 'a'] }
  ],
  quiz: [{ q: 'Feasible Successor چیست؟', options: ['مسیر اصلی (Successor)', 'مسیر یدکی که شرط Feasibility را دارد و فوراً جایگزین می‌شود', 'همسایه‌ی جدید'], answer: 1, why: 'چون بدون حلقه است، بدون محاسبه‌ی مجدد استفاده می‌شود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Successor و Feasible Successor", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Successor و Feasible Successor» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 60, slug: 'ccnp-hsrp', title: 'FHRP و HSRP', level: 'CCNP · بخش ۳',
  summary: 'Gateway مجازی مشترک بین دو روتر برای حذف نقطه‌ی شکست واحد.',
  scene: { nodes: [pc('u', 'کاربران', 80, 150), rt('a', 'R1 (Active)', 320, 60), rt('b', 'R2 (Standby)', 320, 240), net('i', 'اینترنت', 570, 150)], links: [['u', 'a'], ['u', 'b'], ['a', 'i'], ['b', 'i']] },
  steps: [
    { title: 'مشکل Gateway واحد', text: 'اگر کاربران یک Gateway داشته باشند و آن روتر خراب شود، شبکه قطع می‌شود. FHRP (First Hop Redundancy Protocol) مثل HSRP دو روتر را با یک آدرس و MAC مجازی مشترک می‌کند و کاربران همین آدرس مجازی را Gateway می‌گذارند.', say: 'یک Gateway مجازی، دو روتر واقعی.', cmd: '', hop: ['u', 'a', 'i'] },
    { title: 'تنظیم HSRP', text: 'روی هر روتر استقرار آدرس واقعی خودش و آدرس مجازی مشترک با standby x ip. روتر با priority بالاتر (پیش‌فرض 100) Active می‌شود. preempt اجازه می‌دهد روتر با priority بالاتر پس از تعمیر دوباره Active شود.', say: 'priority بالاتر = Active.', cmd: 'interface gigabitEthernet0/0\nip address 192.168.10.2 255.255.255.0\nstandby 1 ip 192.168.10.1\nstandby 1 priority 110\nstandby 1 preempt', hop: ['a'] },
    { title: 'بررسی و خرابی', text: 'با show standby brief حالت هر روتر (Active/Standby) دیده می‌شود. اگر Active پیام Hello نفرستد، Standby بعد از Hold Time Active می‌شود و آدرس مجازی را برمی‌دارد.', say: 'Hello قطع شد؟ جابه‌جایی!', cmd: 'show standby brief', hop: ['b', 'u'] }
  ],
  quiz: [{ q: 'preempt در HSRP چه می‌کند؟', options: ['HSRP را خاموش می‌کند', 'اجازه می‌دهد روتر با priority بالاتر پس از برگشت دوباره Active شود', 'priority را صفر می‌کند'], answer: 1, why: 'بدون preempt، Active فعلی تا خرابی‌اش Active می‌ماند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["FHRP و HSRP", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «FHRP و HSRP» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 61, slug: 'ccnp-bgp', title: 'BGP در Cisco IOS', level: 'CCNP · بخش ۴',
  summary: 'همسایگی eBGP و iBGP، اعلام prefix و خواندن جدول BGP.',
  scene: { nodes: [rt('a', 'R1 (AS 65001)', 110, 150), net('i', 'ISP (AS 65002)', 360, 150), net('n', 'اینترنت', 580, 150)], links: [['a', 'i'], ['i', 'n']] },
  steps: [
    { title: 'همسایگی دستی روی TCP', text: 'BGP همسایه‌ها را دستی تعریف می‌کند و با TCP پورت 179 به هم وصل می‌شود. اگر ASN همسایه با ASN خودتان متفاوت باشد eBGP است (AD برابر 20) و اگر برابر باشد iBGP (AD برابر 200).', say: 'neighbor + remote-as.', cmd: 'router bgp 65001\nneighbor 203.0.113.1 remote-as 65002', hop: ['a', 'i'] },
    { title: 'اعلام prefix', text: 'دستور network فقط prefixی را اعلام می‌کند که دقیقاً با همین طول در جدول مسیریابی موجود باشد؛ برای شبکه‌ی خودتان معمولاً یک مسیر Null0 می‌سازند. ماسک با کلمه‌ی mask و به‌صورت ماسک شبکه (نه wildcard) نوشته می‌شود.', say: 'prefix باید در جدول باشد.', cmd: 'ip route 192.0.2.0 255.255.255.0 Null0\nrouter bgp 65001\nnetwork 192.0.2.0 mask 255.255.255.0', hop: ['a'] },
    { title: 'بررسی', text: 'show ip bgp summary وضعیت همسایه‌ها را نشان می‌دهد: اگر در ستون State/PfxRcd عدد ببینید همسایگی Established است؛ اگر Idle یا Active ببینید همسایگی برقرار نشده است (آدرس یا ASN یا مسیر TCP را بررسی کنید).', say: 'عدد یعنی Established، Active/Idle یعنی مشکل.', cmd: 'show ip bgp summary\nshow ip bgp', hop: ['i', 'n'] }
  ],
  quiz: [{ q: 'AD پیش‌فرض eBGP چند است؟', options: ['200', '20', '110'], answer: 1, why: 'eBGP برابر 20 و iBGP برابر 200 است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["BGP در Cisco IOS", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «BGP در Cisco IOS» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 62, slug: 'ccnp-route-control', title: 'کنترل مسیر: Prefix-list، Route-map و Redistribute', level: 'CCNP · بخش ۵',
  summary: 'وارد کردن مسیرها از یک منبع به منبع دیگر با فیلتر و تغییر ویژگی‌ها.',
  scene: { nodes: [net('e', 'مسیرهای ایستا', 80, 150), rt('a', 'R1 (ASBR)', 330, 150), rt('b', 'R2 (OSPF)', 570, 150)], links: [['e', 'a'], ['a', 'b']] },
  steps: [
    { title: 'Prefix-list', text: 'Prefix-list فهرستی از prefixها (با محدوده‌ی طول prefix با ge و le) است و برای فیلتر مسیر از ACL دقیق‌تر و خواناتر است. هر خط seq دارد و مثل ACL یک deny ضمنی در انتها هست.', say: 'دقیق‌تر از ACL برای مسیرها.', cmd: 'ip prefix-list ALLOW-STATIC seq 5 permit 172.16.0.0/16', hop: ['e', 'a'] },
    { title: 'Route-map', text: 'Route-map از چند بند (sequence) ساخته می‌شود که با match شرط‌ها را می‌سنجد و با set ویژگی‌ها (مثل metric) را تغییر می‌دهد. مسیری که با هیچ بند permit نخورد رد می‌شود (deny ضمنی).', say: 'اگر match شد، set کن.', cmd: 'route-map STATIC-TO-OSPF permit 10\nmatch ip address prefix-list ALLOW-STATIC\nset metric 50', hop: ['a'] },
    { title: 'Redistribute', text: 'redistribute مسیرهای یک منبع (static، connected، eigrp و ...) را وارد پروتکل دیگر می‌کند. برای OSPF کلمه‌ی subnets لازم است وگرنه فقط شبکه‌های classful می‌روند. همیشه با route-map فیلتر کنید تا مسیرهای ناخواسته پخش نشوند.', say: 'همیشه فیلتر کن.', cmd: 'router ospf 1\nredistribute static subnets route-map STATIC-TO-OSPF\nend\nshow route-map', hop: ['a', 'b'] }
  ],
  quiz: [{ q: 'در redistribute static برای OSPF، کلمه‌ی subnets چه می‌کند؟', options: ['NAT می‌سازد', 'شبکه‌های غیر classful (زیرشبکه‌ها) را هم وارد می‌کند', 'فقط classful را وارد می‌کند'], answer: 1, why: 'بدون subnets فقط شبکه‌های classful وارد می‌شوند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Prefix-list، Route-map و Redistribute", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Prefix-list، Route-map و Redistribute» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

// ===== افزوده‌های تکمیلی CCNP =====
{ order: 130, slug: 'ccnp-vrf', title: 'VRF: چند جدول مسیر مستقل روی یک روتر', level: 'CCNP · بخش ۶',
  summary: 'جدا کردن کامل مسیریابی مشتریان یا بخش‌ها روی یک دستگاه با VRF.',
  scene: { nodes: [rt('r', 'PE (VRF)', 300, 150), net('a', 'مشتری A', 80, 80), net('b', 'مشتری B', 80, 240), net('c', 'MPLS Core', 550, 150)], links: [['a', 'r'], ['b', 'r'], ['r', 'c']] },
  steps: [
    { title: 'ساخت VRF', text: 'VRF (Virtual Routing and Forwarding) جدول مسیر جداگانه‌ای می‌سازد؛ دو مشتری می‌توانند آدرس یکسان داشته باشند و هیچ‌وقت هم را نبینند. با ip vrf ساخته می‌شود و با rd (Route Distinguisher) شناسه‌ی منحصربه‌فرد می‌گیرد.', say: 'دو مشتری، دو جدول، یک روتر.', cmd: 'ip vrf CUST-A\nrd 65001:10', hop: ['r'] },
    { title: 'اینترفیس در VRF', text: 'اینترفیس مشتری را با ip vrf forwarding به VRF می‌چسبانید؛ توجه کنید آدرس اینترفیس پاک می‌شود و باید دوباره بدهید. برای مسیر پیش‌فرض داخل VRF از ip route vrf استفاده کنید.', say: 'این پورت مال مشتری A است.', cmd: 'interface gigabitEthernet0/0\nip vrf forwarding CUST-A\nip address 10.10.0.1 255.255.255.0', hop: ['a', 'r'] },
    { title: 'بررسی', text: 'با show ip vrf و show ip route vrf CUST-A جدول مستقل را ببینید. برای ارتباط بین VRFها باید Route Leakage با rd/route-target انجام دهید (در MPLS L3VPN).', say: 'هر VRF دنیای خودش.', cmd: 'end\nshow ip vrf\nshow ip route vrf CUST-A', hop: ['r', 'c'] }
  ],
  quiz: [{ q: 'RD در VRF چه نقشی دارد؟', options: ['رمزنگاری', 'شناسه‌ی منحصربه‌فرد برای تمایز مسیرها در BGP', 'تعیین پهنای‌باند'], answer: 1, why: 'RD پیشوند مسیر در MP-BGP است تا مسیرهای VRFهای مختلف قاطی نشوند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["چند جدول مسیر مستقل روی یک روتر", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «چند جدول مسیر مستقل روی یک روتر» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 131, slug: 'ccnp-bfd', title: 'BFD و Fast Convergence', level: 'CCNP · بخش ۷',
  summary: 'کشف سریع خرابی لینک با BFD و همکاری با OSPF/EIGRP.',
  scene: { nodes: [rt('a', 'R1', 120, 150), rt('b', 'R2', 380, 150), net('n', 'LAN', 560, 150)], links: [['a', 'b'], ['b', 'n']] },
  steps: [
    { title: 'چرا BFD', text: 'زمان کشف خرابی OSPF با Hello 10 ثانیه و Dead 40 ثانیه طول می‌کشد؛ برای شبکه‌های حساس زیاد است. BFD یک پروتکل سبک است که هر دو سر را با فاصله‌ی میلی‌ثانیه تست می‌کند و در صورت قطع، سریع به OSPF/EIGRP خبر می‌دهد.', say: 'خرابی را در چند میلی‌ثانیه می‌فهمم.', cmd: 'interface gigabitEthernet0/0\nbfd interval 300 min_rx 300 multiplier 3', hop: ['a', 'b'] },
    { title: 'فعال کردن برای OSPF', text: 'با ip ospf bfd روی اینترفیس یا bfd all-interfaces در فرایند OSPF، BFD را به همسایگی وصل می‌کنید.', say: 'BFD را به OSPF وصل کن.', cmd: 'interface gigabitEthernet0/0\nip ospf bfd', hop: ['a', 'b'] },
    { title: 'بررسی', text: 'با show bfd neighbors وضعیت همسایه‌های BFD را ببینید. حواستان باشد تایمرهای خیلی تند روی لینک‌های شلوغ می‌توانند فلپ کاذب بسازند.', say: 'همسایه‌ی BFD باید Up باشد.', cmd: 'end\nshow bfd neighbors', hop: ['b'] }
  ],
  quiz: [{ q: 'کار اصلی BFD چیست؟', options: ['کشف سریع خرابی لینک و خبر دادن به پروتکل مسیریابی', 'رمزنگاری مسیرها', 'ساخت تونل'], answer: 0, why: 'BFD یک مکانیزم سریع تشخیص خرابی است، نه پروتکل مسیریابی.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["BFD و Fast Convergence", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «BFD و Fast Convergence» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 132, slug: 'ccnp-mpls', title: 'مبانی MPLS و L3VPN', level: 'CCNP · بخش ۸',
  summary: 'برچسب‌ها، LDP و جدول forwarding برچسبی.',
  scene: { nodes: [net('a', 'CE-A', 70, 150), rt('p', 'PE-A', 250, 150), rt('q', 'P', 400, 150), rt('r', 'PE-B', 550, 150)], links: [['a', 'p'], ['p', 'q'], ['q', 'r']] },
  steps: [
    { title: 'برچسب', text: 'MPLS به‌جای نگاه کردن به آدرس IP در هر روتر، یک برچسب کوتاه به بسته می‌چسباند و روترها فقط برچسب را عوض می‌کنند (Label Swapping). این کار forwarding را سریع و مسیرها را مستقل از آدرس مقصد می‌کند.', say: 'برچسب را عوض کن، به IP کار نداشته باش.', cmd: 'mpls label protocol ldp', hop: ['p', 'q', 'r'] },
    { title: 'LDP', text: 'LDP برچسب‌ها را بین روترها توزیع می‌کند. روی اینترفیس‌های هسته mpls ip را روشن کنید و با show mpls ldp neighbor همسایه‌ها را ببینید.', say: 'برچسب‌ها را با هم رد و بدل کنید.', cmd: 'interface gigabitEthernet0/0\nmpls ip', hop: ['p', 'q'] },
    { title: 'بررسی جدول', text: 'با show mpls forwarding-table جدول برچسب‌ها (برچسب ورودی، خروجی و next-hop) را ببینید. در L3VPN برچسب دوم برای VRF مشتری استفاده می‌شود.', say: 'دو برچسب: یکی برای مسیر، یکی برای مشتری.', cmd: 'end\nshow mpls forwarding-table', hop: ['q', 'r'] }
  ],
  quiz: [{ q: 'در MPLS، روتر هسته بر اساس چه چیزی بسته را هدایت می‌کند؟', options: ['آدرس IP مقصد', 'برچسب (Label)', 'آدرس MAC'], answer: 1, why: 'Forwarding در MPLS با جابجایی برچسب انجام می‌شود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["مبانی MPLS و L3VPN", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «مبانی MPLS و L3VPN» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] }
,
// ===== افزوده‌های تکمیلی CCNP: DMVPN، VRRP و QoS =====
{ order: 133, slug: 'ccnp-dmvpn', title: 'DMVPN: تونل چندنقطه‌ای با mGRE و NHRP', level: 'CCNP · بخش ۹',
  summary: 'شبکه‌ی تونلی مقیاس‌پذیر بین هاب و شعبه‌ها بدون نیاز به IP ثابت در شعبه.',
  scene: { nodes: [rt('h', 'Hub (R1)', 320, 70), rt('s1', 'Spoke-1', 100, 260), rt('s2', 'Spoke-2', 540, 260), net('i', 'اینترنت', 320, 260)], links: [['s1', 'i'], ['s2', 'i'], ['h', 'i']] },
  steps: [
    { title: 'چرا DMVPN', text: 'اگر بخواهید بین هاب و ۵۰ شعبه تونل GRE بسازید، باید ۵۰ اینترفیس Tunnel و ۵۰ آدرس در هر سر بسازید و شعبه‌ها هم برای ارتباط با هم باید از هاب رد شوند (مسیر دو هاپ). DMVPN با یک اینترفیس mGRE روی هاب، یک تونل مشترک می‌سازد و NHRP به شعبه‌ها یاد می‌دهد آدرس عمومی هم را چطور پیدا کنند؛ ترافیک شعبه به شعبه مستقیم می‌رود.', say: 'یک تونل، همه‌ی شعبه‌ها.', cmd: 'interface tunnel 0\ntunnel mode gre multipoint\nip address 10.10.10.1 255.255.255.0', hop: ['h', 'i', 's1'] },
    { title: 'NHRP روی هاب', text: 'NHRP نگاشت آدرس تونل (داخلی) به آدرس عمومی (NBMA) را نگه می‌دارد. روی هاب باید ip nhrp network-id و ip nhrp map multicast dynamic و ip nhrp authentication تعریف شود؛ هاب نقش سرور NHRP را بازی می‌کند.', say: 'هاب دفترچه‌ی آدرس‌هاست.', cmd: 'ip nhrp network-id 100\nip nhrp authentication DMVPN-KEY\nip nhrp map multicast dynamic\nno ip split-horizon eigrp 100', hop: ['h'] },
    { title: 'شعبه‌ها', text: 'شعبه‌ها با tunnel mode gre multipoint (یا point-to-point) و همان network-id کار می‌کنند و آدرس عمومی هاب را با ip nhrp map دستی معرفی می‌کنند؛ بقیه‌ی نگاشت‌ها را هاب به آن‌ها می‌دهد. با show dmvpn و show ip nhrp وضعیت تونل و ثبت‌ها را ببینید.', say: 'شعبه فقط هاب را می‌شناسد.', cmd: 'interface tunnel 0\nip nhrp network-id 100\nip nhrp authentication DMVPN-KEY\nip nhrp map 10.10.10.1 203.0.113.5\nip nhrp nhs 10.10.10.1\nend\nshow dmvpn', hop: ['s1', 'h', 's2'] }
  ],
  quiz: [{ q: 'نقش NHRP در DMVPN چیست؟', options: ['رمزنگاری تونل', 'نگاشت آدرس تونل به آدرس عمومی روترها تا شعبه‌ها مسیر مستقیم به هم پیدا کنند', 'جمع‌بندی مسیرهای OSPF'], answer: 1, why: 'NHRP سرور روی هاب است و نگاشت‌ها را به شعبه‌ها می‌دهد.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["تونل چندنقطه‌ای با mGRE و NHRP", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «تونل چندنقطه‌ای با mGRE و NHRP» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 134, slug: 'ccnp-vrrp', title: 'VRRP و مقایسه با HSRP', level: 'CCNP · بخش ۱۰',
  summary: 'استاندارد باز FHRP (RFC 5798) و تفاوت‌هایش با HSRP سیسکو.',
  scene: { nodes: [pc('u', 'کاربران', 80, 150), rt('a', 'R1 (Master)', 320, 60), rt('b', 'R2 (Backup)', 320, 240), net('i', 'اینترنت', 570, 150)], links: [['u', 'a'], ['u', 'b'], ['a', 'i'], ['b', 'i']] },
  steps: [
    { title: 'VRRP چیست', text: 'VRRP هم مثل HSRP یک Gateway مجازی بین دو روتر می‌سازد، ولی استاندارد باز IEEE/RFC است و بین فروشنده‌های مختلف کار می‌کند. در VRRP آدرس مجازی می‌تواند با آدرس واقعی یکی از روترها یکی باشد (Owner)؛ در این حالت آن روتر اولویت ۲۵۵ و همیشه Master است.', say: 'استاندارد، چندفروشنده‌ای.', cmd: 'interface gigabitEthernet0/0\nvrrp 10 ip 192.168.40.1', hop: ['u', 'a'] },
    { title: 'اولویت و preempt', text: 'روتر با اولویت بالاتر Master می‌شود (پیش‌فرض ۱۰۰). برخلاف HSRP، preempt در VRRP پیش‌فرض روشن است؛ یعنی اگر روتر اولویت‌بالا برگردد دوباره Master می‌شود. برای خاموش کردنش no vrrp 10 preempt.', say: 'Master = اولویت بالاتر.', cmd: 'interface gigabitEthernet0/0\nvrrp 10 priority 120\nvrrp 10 preempt', hop: ['a'] },
    { title: 'بررسی', text: 'با show vrrp brief حالت روترها (Master/Backup) و با show vrrp همه‌ی جزئیات (آدرس مجازی، اولویت، تایمرها) دیده می‌شود. HSRP از UDP 1985 و MAC 0000.0c07.acxx استفاده می‌کند؛ VRRP از پروتکل IP شماره‌ی 112 و MAC 0000.5e00.01xx.', say: 'نگاه کن Master کیست.', cmd: 'end\nshow vrrp brief', hop: ['a', 'b'] }
  ],
  quiz: [{ q: 'تفاوت مهم VRRP با HSRP در preempt چیست؟', options: ['در VRRP پیش‌فرض روشن است، در HSRP پیش‌فرض خاموش', 'در VRRP هیچ‌وقت نیست', 'هر دو یکی هستند'], answer: 0, why: 'در HSRP باید standby x preempt را دستی بزنید.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["VRRP و مقایسه با HSRP", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «VRRP و مقایسه با HSRP» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 135, slug: 'ccnp-qos', title: 'QoS پیشرفته: Marking، Queuing و Shaping', level: 'CCNP · بخش ۱۱',
  summary: 'دسته‌بندی ترافیک با class-map، اعمال سیاست با policy-map و کنترل نرخ.',
  scene: { nodes: [pc('u', 'کاربران', 70, 150), rt('a', 'R1 (Edge)', 320, 150), net('w', 'WAN', 560, 150)], links: [['u', 'a'], ['a', 'w']] },
  steps: [
    { title: 'چرا QoS', text: 'وقتی لینک WAN پر می‌شود، همه‌ی ترافیک‌ها به یک اندازه آسیب می‌بینند: صدای VoIP قطع و تصویر می‌لرزد. QoS با سه کار کمک می‌کند: علامت‌گذاری (Marking) تا هر بسته را بشناسیم، صف‌بندی (Queuing) تا ترافیک مهم اول برود، و کنترل نرخ (Policing/Shaping) تا ترافیک اضافه از لینک بیرون نریزد.', say: 'اول بشناس، بعد اولویت بده.', cmd: 'class-map match-any VOICE\nmatch protocol udp\nexit', hop: ['u', 'a'] },
    { title: 'Marking و Policy-map', text: 'class-map ترافیک را دسته‌بندی می‌کند و policy-map به هر کلاس یک عمل می‌دهد: set dscp برای علامت‌گذاری، police برای دور ریختن اضافه، shape برای صف کردن. DSCP در هدر IP است (۶ بیت)؛ مقادیر رایج: EF (صدای VoIP)، AF41 (ویدئو)، AF21 (ترافیک سازمانی) و CS0 (بهترین تلاش).', say: 'صدا EF، ویدئو AF41.', cmd: 'policy-map WAN-QOS\nclass VOICE\nset dscp ef\npriority percent 20\nclass class-default\nfair-queue\nexit', hop: ['a', 'w'] },
    { title: 'اعمال و بررسی', text: 'پالیسی را روی اینترفیس با service-policy output اعمال کنید (شکل‌دهی معمولاً در خروجی است). با show policy-map interface آمار هر کلاس (بسته‌های مطابق، drop، تأخیر) را ببینید. اگر بسته‌ها drop می‌شوند، یا لینک پر است یا priority را کم گذاشته‌اید.', say: 'آمار را نگاه کن، نه فقط تنظیمات.', cmd: 'interface gigabitEthernet0/1\nservice-policy output WAN-QOS\nend\nshow policy-map interface gigabitEthernet0/1', hop: ['a', 'w'] }
  ],
  quiz: [{ q: 'تفاوت Policing و Shaping چیست؟', options: ['Policing اضافه را دور می‌ریزد، Shaping آن را در صف نگه می‌دارد و با تأخیر می‌فرستد', 'Shaping اضافه را دور می‌ریزد', 'هیچ تفاوتی ندارند'], answer: 0, why: 'Shaping بسته را حفظ می‌کند ولی تأخیر اضافه می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Marking، Queuing و Shaping", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Marking، Queuing و Shaping» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] }
];
