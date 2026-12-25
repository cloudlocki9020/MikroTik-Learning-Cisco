// ===== افزوده‌های تازه‌ی MTCRE =====
const R = (id, label, x, y, type) => ({ id, label, x, y, type: type || 'router' });
const P = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const CL = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 153, slug: 'mtcre-ecmp-failover', title: 'MTCRE: مسیر جایگزین و ECMP در جدول مسیریابی', level: 'MTCRE · بخش ۷',
  summary: 'ساخت مسیر پشتیبان با check-gateway، توزیع بار با ECMP و تفاوت آن با PCC.',
  scene: { nodes: [R('r', 'روتر', 300, 150), CL('i1', 'ISP-1', 520, 80), CL('i2', 'ISP-2', 520, 240), P('l', 'LAN', 90, 150)],
    links: [['l', 'r'], ['r', 'i1'], ['r', 'i2']] },
  steps: [
    { title: 'چرا مسیر پشتیبان', text: 'یک روتر مرزی با دو لینک، اگر فقط یک مسیر پیش‌فرض داشته باشد با قطع شدن لینک، اینترنت قطع می‌شود. راه اول: دو مسیر پیش‌فرض با distance متفاوت و check-gateway=ping. روتر هر چند ثانیه گیت‌وی را ping می‌کند و اگر جواب نیامد مسیر را غیرفعال می‌کند تا مسیر دوم (با distance بیشتر) فعال شود.', say: 'مسیر پشتیبان، هر چند ثانیه بررسی می‌شود.', cmd: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 check-gateway=ping\n/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=2 check-gateway=ping', hop: ['r', 'i1'] },
    { title: 'ECMP و توزیع بار', text: 'اگر هر دو مسیر پیش‌فرض distance یکسان داشته باشند، RouterOS هر دو را فعال نگه می‌دارد و ترافیک را بر اساس src-address به دو مسیر پخش می‌کند (ECMP). این ساده‌تر از PCC است ولی کنترل کمتری دارد: اتصال‌های یک آدرس روی یک مسیر می‌مانند.', say: 'دو مسیر هم‌وزن، پخش خودکار.', cmd: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 check-gateway=ping\n/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=1 check-gateway=ping\n/ip route print', hop: ['r', 'i2'] },
    { title: 'بررسی', text: 'با /ip route print ببینید هر مسیر چه وضعیتی دارد: A یعنی Active، S یعنی Static. اگر مسیری غیرفعال (X) است یعنی check-gateway جواب نگرفته. با /ping و /tool traceroute می‌توانید ببینید ترافیک واقعاً از کدام لینک بیرون می‌رود.', say: 'کدام مسیر Active است؟', cmd: '/ip route print\n/tool traceroute 8.8.8.8 count=2', hop: ['l', 'r'] }
  ],
  quiz: [{ q: 'check-gateway=ping در یک مسیر چه می‌کند؟', options: ['گیت‌وی را با ping بررسی می‌کند و در صورت قطعی مسیر را غیرفعال می‌کند', 'ترافیک را از دو مسیر پخش می‌کند', 'مسیر را امن می‌کند'], answer: 0, why: 'همین باعث failover خودکار می‌شود.' }, { q: "ECMP چه کاری انجام می‌دهد؟", options: ["تقسیم ترافیک بین چند مسیر هم‌ارز", "رمزنگاری", "فیلتر کردن"], answer: 0, why: "چند مسیر با هزینه‌ی برابر." }] },

{ order: 154, slug: 'mtcre-vrf-basics', title: 'MTCRE: VRF و جداسازی جدول مسیریابی', level: 'MTCRE · بخش ۸',
  summary: 'ساخت VRF، جداسازی جدول مسیریابی برای مشتریان یا DMZ و نکته‌ی NAT در VRF.',
  scene: { nodes: [P('c1', 'مشتری A', 80, 70), P('c2', 'مشتری B', 80, 240), R('r', 'روتر', 320, 150), CL('w', 'اینترنت', 560, 150)],
    links: [['c1', 'r'], ['c2', 'r'], ['r', 'w']] },
  steps: [
    { title: 'VRF چیست', text: 'VRF (Virtual Routing and Forwarding) چند جدول مسیریابی جدا روی یک روتر می‌سازد. با آن می‌توانید دو مشتری یا دو شبکه‌ی هم‌آدرس را روی یک روتر جدا نگه دارید؛ هر VRF جدول مسیر، ARP و همسایه‌های OSPF خودش را دارد.', say: 'یک روتر، چند جدول مسیر.', cmd: '/ip vrf add name=custA interfaces=ether3\n/ip vrf add name=custB interfaces=ether4\n/ip vrf print', hop: ['r', 'c1'] },
    { title: 'مسیر داخل VRF', text: 'برای هر VRF باید مسیرها را با routing-mark همان VRF تعریف کنید. در RouterOS ۷ وقتی اینترفیس را به VRF می‌دهید، ARP و مسیرهای آن اینترفیس در جدول همان VRF نوشته می‌شوند. مسیر پیش‌فرض داخل VRF جدا از مسیر اصلی است.', say: 'مسیر پیش‌فرض هر VRF جدا.', cmd: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.30.1 routing-mark=custA\n/ip route add dst-address=0.0.0.0/0 gateway=192.168.40.1 routing-mark=custB', hop: ['r', 'c2'] },
    { title: 'NAT در VRF', text: 'نکته‌ی مهم: masquerade برای ترافیک VRF باید out-interface را مشخص کند تا فقط ترافیک همان VRF ترجمه شود. برای انتشار مسیرهای VRF به بیرون هم باید در BGP/OSPF از redistribute با VRF مربوط استفاده کرد.', say: 'NAT هر VRF جدا.', cmd: '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade\n/ip route print detail', hop: ['r', 'w'] }
  ],
  quiz: [{ q: 'VRF چه چیزی را جدا می‌کند؟', options: ['جدول مسیریابی و ARP را', 'فقط پهنای باند را', 'فقط کاربران Hotspot را'], answer: 0, why: 'هر VRF جدول مسیر مستقل خودش را دارد.' }, { q: "VRF چه چیزی می‌سازد؟", options: ["جدول مسیر مستقل روی یک روتر", "چند VLAN روی یک پورت", "چند SSID"], answer: 0, why: "برای جداسازی و multi-tenancy." }] },

{ order: 155, slug: 'mtcre-bgp-filter', title: 'MTCRE: فیلترکردن مسیرهای BGP با Filter و Prefix-list', level: 'MTCRE · بخش ۹',
  summary: 'جلوگیری از اعلام مسیرهای اشتباه با filter زنجیره‌ای و prefix-list، و بررسی وضعیت peer.',
  scene: { nodes: [R('a', 'AS 65001', 120, 150), R('b', 'AS 65002', 380, 150), CL('w', 'اینترنت', 600, 150)],
    links: [['a', 'b'], ['b', 'w']] },
  steps: [
    { title: 'چرا فیلتر', text: 'BGP بدون فیلتر خطرناک است: یک اشتباه در اعلام مسیر می‌تواند کل اینترنت را خراب کند. باید هم در out (چه چیزی اعلام می‌کنیم) و هم در in (چه چیزی می‌پذیریم) فیلتر داشته باشیم. حداقل کار: فقط prefixهای خودمان و مشتری‌هایمان را اعلام کنیم.', say: 'هر چه داری اعلام نکن.', cmd: '/routing filter add chain=cust-out prefix=203.0.113.0/24 action=accept\n/routing filter add chain=cust-out action=discard', hop: ['a', 'b'] },
    { title: 'Prefix-list', text: 'prefix-list برای بررسی دقیق‌تر طول prefix است: مثلاً فقط /24 و کوچک‌تر از آن را قبول کن یا از مسیرهای پیش‌فرض جلوگیری کن. با prefix-length-range می‌توانید محدوده‌ی طول را تعیین کنید و با blackhole یا reject مسیرهای نامعتبر را دور بریزید.', say: 'طول prefix را هم چک کن.', cmd: '/routing filter add chain=cust-in prefix=203.0.113.0/24 prefix-length=24 action=accept\n/routing filter add chain=cust-in prefix=0.0.0.0/0 prefix-length-range=0-32 action=discard\n/routing filter print', hop: ['b', 'w'] },
    { title: 'بررسی peer', text: 'با /routing bgp session print وضعیت هر peer را ببینید: Established یعنی همسایگی برقرار است. با /routing bgp advertisements print ببینید چه مسیرهایی به هر peer اعلام شده و با /routing route print تعداد مسیرهای دریافتی را بررسی کنید.', say: 'Established است؟', cmd: '/routing bgp session print\n/routing bgp advertisements print', hop: ['a'] }
  ],
  quiz: [{ q: 'قانون پایانی action=discard در یک زنجیره‌ی filter چه نقشی دارد؟', options: ['هر مسیری که از قانون‌های قبلی رد نشده را دور می‌ریزد', 'همه‌ی مسیرها را قبول می‌کند', 'همسایگی BGP را قطع می‌کند'], answer: 0, why: 'به این «deny by default» می‌گویند.' }, { q: "برای فیلتر کردن مسیرهای BGP از چه ابزاری استفاده می‌شود؟", options: ["Filter و Community", "Queue", "Mangle"], answer: 0, why: "در RouterOS 7 با routing filters." }] },

{ order: 156, slug: 'mtcre-ospf-authentication', title: 'MTCRE: امن‌سازی OSPF و همسایگی پایدار', level: 'MTCRE · بخش ۱۰',
  summary: 'احراز هویت OSPF، تنظیم timers و بررسی همسایگی برای پایداری شبکه.',
  scene: { nodes: [R('a', 'R1', 120, 150), R('b', 'R2', 380, 150), P('l', 'LAN', 600, 150)],
    links: [['a', 'b'], ['b', 'l']] },
  steps: [
    { title: 'احراز هویت', text: 'بدون احراز هویت، هر روتری که روی لینک قرار بگیرد می‌تواند همسایه شود و مسیر جعلی اعلام کند. در RouterOS ۷ احراز هویت OSPF با پروفایل امنیتی (authentication=md5 و key) در interface-template یا در instance تنظیم می‌شود.', say: 'هر کسی نباید همسایه شود.', cmd: '/routing ospf interface-template add area=backbone networks=10.0.0.0/30 authentication=md5 authentication-key=OSPFKEY', hop: ['a', 'b'] },
    { title: 'Timers و نوع شبکه', text: 'Hello و Dead interval باید دو طرف یکی باشد وگرنه همسایگی برقرار نمی‌شود. روی لینک‌های LAN که همسایه نداریم interface-template را passive بگذارید تا بسته‌ی OSPF فرستاده نشود.', say: 'دو طرف باید یکی باشند.', cmd: '/routing ospf interface-template add area=backbone networks=192.168.50.0/24 passive\n/routing ospf interface print', hop: ['b', 'l'] },
    { title: 'بررسی همسایگی', text: 'با /routing ospf neighbor print وضعیت همسایه‌ها را ببینید: Full یعنی همسایگی کامل. اگر Stuck in Exstart بمانید معمولاً MTU دو طرف متفاوت است؛ اگر Init بمانید مشکل احراز هویت یا یک‌طرفه بودن multicast وجود دارد.', say: 'Full یا نه؟', cmd: '/routing ospf neighbor print\n/routing ospf route print', hop: ['a', 'b'] }
  ],
  quiz: [{ q: 'اگر یک طرف OSPF احراز هویت داشته باشد و طرف دیگر نداشته باشد چه می‌شود؟', options: ['همسایگی برقرار نمی‌شود', 'همسایگی برقرار می‌شود ولی مسیر رد و بدل نمی‌شود', 'مشکلی پیش نمی‌آید'], answer: 0, why: 'بسته‌های Hello طرف بدون احراز هویت پذیرفته نمی‌شوند.' }, { q: "احراز هویت OSPF چه فایده‌ای دارد؟", options: ["جلوگیری از همسایه‌ی جعلی", "افزایش سرعت", "کاهش تأخیر"], answer: 0, why: "همسایه باید رمز درست را داشته باشد." }] }
];
