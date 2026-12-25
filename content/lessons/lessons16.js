const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });
module.exports = [
{ order: 65, slug: 'switching-advanced', title: 'سوئیچینگ پیشرفته: Bonding و MSTP', level: 'MTCRE · بخش ۶',
  summary: 'تجمیع لینک با LACP، تقسیم VLANها بین چند درخت STP با MSTP. (RouterOS 7)',
  scene: { nodes: [rt('a', 'R1', 100, 150), rt('b', 'SW', 340, 150), pc('c', 'سرور', 570, 150)], links: [['a', 'b'], ['b', 'c']] },
  steps: [
    { title: 'Bonding و LACP', text: 'Bonding چند لینک فیزیکی را یک اینترفیس منطقی می‌کند تا پهنای‌باند بیشتر و تحمل خرابی داشته باشید. با mode=802.3ad (LACP) با سوئیچ مذاکره می‌شود. transmit-hash-policy تعیین می‌کند هر جریان ترافیک از کدام لینک عضو برود؛ یک جریان واحد از یک لینک می‌رود پس سرعت یک اتصال بیشتر از یک لینک نمی‌شود.', say: 'دو لینک، یک پیوند منطقی.', cmd: '/interface bonding add name=bond1 slaves=ether1,ether2 mode=802.3ad transmit-hash-policy=layer-2-and-3 lacp-rate=30secs\n/interface bridge port add bridge=bridge1 interface=bond1', hop: ['a', 'b'] },
    { title: 'MSTP', text: 'در RSTP همه‌ی VLANها یک درخت STP مشترک دارند و لینک‌های یدک بی‌استفاده می‌مانند. با MSTP VLANها در چند نمونه (MSTI) گروه‌بندی می‌شوند و هر نمونه Root و درخت خودش را دارد تا بار بین لینک‌ها تقسیم شود. سوئیچ‌ها فقط وقتی در یک Region هستند که region-name، region-revision و نگاشت VLAN یکسان داشته باشند.', say: 'هر گروه VLAN، یک درخت.', cmd: '/interface bridge set bridge1 protocol-mode=mstp region-name=lab region-revision=1\n/interface bridge msti add bridge=bridge1 identifier=1 vlan-mapped=10,20 priority=0x1000', hop: ['b', 'c'] },
    { title: 'بررسی', text: 'پس از ساخت، وضعیت بُندینگ و نمونه‌های MSTP را ببینید. یادتان باشد هر تغییر در Region یا نگاشت باید روی همه‌ی سوئیچ‌های Region یکسان اعمال شود وگرنه دو سوئیچ در دو Region جدا قرار می‌گیرند.', say: 'همه‌ی سوئیچ‌ها یک‌جور.', cmd: '/interface bonding print\n/interface bridge msti print', hop: ['a', 'b', 'c'] }
  ],
  quiz: [{ q: 'در MSTP چه چیزی باعث می‌شود چند سوئیچ در یک Region قرار بگیرند؟', options: ['رمز یکسان', 'نام Region و revision و نگاشت VLAN یکسان', 'سرعت یکسان لینک'], answer: 1, why: 'اگر یکی از این‌ها فرق کند، سوئیچ در Region جدا حساب می‌شود.' }, { q: "Bridge در RouterOS چه کاری انجام می‌دهد؟", options: ["سوییچینگ لایه ۲ بین اینترفیس‌ها", "مسیریابی لایه ۳", "رمزنگاری"], answer: 0, why: "می‌تواند VLAN-aware هم باشد." }] },

{ order: 66, slug: 'ccna-l3-switching', title: 'CDP، LLDP و مسیریابی با SVI', level: 'CCNA · بخش ۱۲',
  summary: 'کشف همسایه‌ها و مسیریابی بین VLANها روی سوئیچ لایه ۳.',
  scene: { nodes: [pc('a', 'VLAN 10', 80, 60), pc('b', 'VLAN 20', 80, 240), rt('s', 'سوئیچ L3', 330, 150), rt('r', 'روتر', 560, 150)], links: [['a', 's'], ['b', 's'], ['s', 'r']] },
  steps: [
    { title: 'CDP و LLDP', text: 'CDP پروتکل اختصاصی Cisco و LLDP استاندارد باز (IEEE 802.1AB) برای کشف همسایه‌های مستقیم است؛ نام، مدل، پورت و آدرس همسایه را نشان می‌دهند. برای نقشه‌ی شبکه عالی‌اند ولی اطلاعات دستگاه را فاش می‌کنند، پس روی پورت‌های بیرونی یا ناامن خاموششان کنید.', say: 'مفید برای مدیر، مفید برای مهاجم.', cmd: 'cdp run\nlldp run\ninterface gigabitEthernet0/24\nno cdp enable\nshow cdp neighbors\nshow lldp neighbors', hop: ['s', 'r'] },
    { title: 'SVI و ip routing', text: 'سوئیچ لایه ۳ می‌تواند خودش بین VLANها مسیریابی کند. برای هر VLAN یک SVI (interface vlan) با آدرس Gateway آن VLAN بسازید و مسیریابی را با ip routing روشن کنید. بدون ip routing سوئیچ فقط لایه ۲ رفتار می‌کند.', say: 'SVI = Gateway هر VLAN.', cmd: 'ip routing\ninterface vlan 10\nip address 192.168.10.1 255.255.255.0\nno shutdown', hop: ['a', 's', 'b'] },
    { title: 'بررسی جدول', text: 'پس از ساخت SVIها، show ip route شبکه‌های Connected (C) هر VLAN را نشان می‌دهد. SVI فقط وقتی up است که آن VLAN وجود داشته باشد و حداقل یک پورت فعال در آن باشد.', say: 'بدون VLAN یا پورت فعال، SVI بالا نمی‌آید.', cmd: 'show ip route\nshow ip interface brief', hop: ['s'] }
  ],
  quiz: [{ q: 'برای مسیریابی بین VLANها روی سوئیچ لایه ۳ چه لازم است؟', options: ['فقط یک Trunk', 'دستور ip routing و یک SVI برای هر VLAN', 'فقط DHCP'], answer: 1, why: 'SVI نقش Gateway هر VLAN را بازی می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["CDP، LLDP و مسیریابی با SVI", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «CDP، LLDP و مسیریابی با SVI» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 67, slug: 'ccna-switch-security', title: 'امنیت لایه ۲: DHCP Snooping', level: 'CCNA · بخش ۱۳',
  summary: 'جلوگیری از سرور DHCP جعلی روی سوئیچ Cisco.',
  scene: { nodes: [pc('u', 'کاربر', 80, 150), rt('s', 'سوئیچ', 320, 150), pc('d', 'سرور DHCP اصلی', 570, 60), pc('x', 'سرور DHCP جعلی', 570, 240)], links: [['u', 's'], ['s', 'd'], ['s', 'x']] },
  steps: [
    { title: 'مشکل سرور DHCP جعلی', text: 'اگر کسی در شبکه سرور DHCP راه بیندازد، Gateway یا DNS مخرب به کاربران می‌دهد (حمله‌ی man-in-the-middle). DHCP Snooping روی سوئیچ تعیین می‌کند پاسخ DHCP فقط از پورت‌های مورد اعتماد (trusted) پذیرفته شود.', say: 'پاسخ DHCP فقط از پورت مجاز.', cmd: 'ip dhcp snooping\nip dhcp snooping vlan 10', hop: ['x', 's', 'u'] },
    { title: 'Trusted و محدودیت نرخ', text: 'پورتی که به سرور DHCP اصلی (یا به بالادست) وصل است را trust کنید. روی پورت‌های کاربر محدودیت نرخ درخواست DHCP بگذارید تا حمله‌ی خسته‌سازی (DHCP starvation) کند نشود. پورت‌های کاربر به‌صورت پیش‌فرض untrusted هستند.', say: 'فقط یک پورت trusted.', cmd: 'interface gigabitEthernet0/1\nip dhcp snooping trust\nexit\ninterface fastEthernet0/5\nip dhcp snooping limit rate 10', hop: ['s', 'd'] },
    { title: 'بررسی', text: 'show ip dhcp snooping وضعیت، VLANهای فعال و پورت‌های trusted را نشان می‌دهد. جدول Binding هم که با snooping ساخته می‌شود پایه‌ی قابلیت‌های دیگری مثل DAI و IP Source Guard است.', say: 'جدول Binding پایه‌ی امنیت‌های بعدی.', cmd: 'show ip dhcp snooping', hop: ['s'] }
  ],
  quiz: [{ q: 'پورت متصل به سرور DHCP اصلی در DHCP Snooping چه تنظیمی می‌گیرد؟', options: ['ip dhcp snooping trust', 'shutdown', 'switchport mode trunk'], answer: 0, why: 'پاسخ DHCP فقط از پورت trusted پذیرفته می‌شود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["DHCP Snooping", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «DHCP Snooping» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 68, slug: 'ccna-management', title: 'مدیریت: SNMP و محدود کردن دسترسی VTY', level: 'CCNA · بخش ۱۴',
  summary: 'نظارت با SNMP و اجازه‌ی مدیریت فقط از شبکه‌ی مجاز.',
  scene: { nodes: [pc('n', 'سرور نظارت', 80, 150), rt('r', 'روتر', 330, 150), pc('m', 'مدیر', 570, 150)], links: [['n', 'r'], ['r', 'm']] },
  steps: [
    { title: 'SNMP', text: 'SNMP به سیستم نظارت اجازه می‌دهد آمار دستگاه را بخواند. community مثل یک رمز است: RO فقط خواندن و RW خواندن و نوشتن. از community پیش‌فرض (public) و از RW بپرهیزید. SNMPv3 احراز هویت و رمزنگاری هم دارد و از v2c امن‌تر است.', say: 'RO، نه RW.', cmd: 'snmp-server community MONITOR-RO RO\nsnmp-server location HQ\nsnmp-server contact admin@example.com\nsnmp-server host 192.168.10.50 version 2c MONITOR-RO', hop: ['n', 'r'] },
    { title: 'محدود کردن VTY با access-class', text: 'خطوط VTY ورودی‌های مدیریتی (SSH/Telnet) هستند. برای اعمال ACL روی آن‌ها از access-class استفاده می‌شود (نه ip access-group که برای اینترفیس است). به این ترتیب مدیریت فقط از شبکه‌ی مجاز ممکن است.', say: 'access-class برای VTY.', cmd: 'access-list 5 permit 192.168.10.0 0.0.0.255\nline vty 0 4\naccess-class 5 in', hop: ['m', 'r'] },
    { title: 'سطح لاگ', text: 'لاگ‌ها سطح (Severity) از 0 (Emergency) تا 7 (Debug) دارند؛ عدد کمتر یعنی جدی‌تر. با logging trap سطح ارسال به سرور Syslog را مشخص کنید تا سرور از لاگ‌های کم‌اهمیت پر نشود.', say: 'عدد کمتر، جدی‌تر.', cmd: 'logging trap warnings\nshow snmp', hop: ['r', 'n'] }
  ],
  quiz: [{ q: 'برای اعمال ACL روی خطوط VTY از کدام دستور استفاده می‌شود؟', options: ['ip access-group', 'access-class', 'ip nat inside'], answer: 1, why: 'ip access-group برای اینترفیس‌هاست.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["SNMP و محدود کردن دسترسی VTY", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «SNMP و محدود کردن دسترسی VTY» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 69, slug: 'ccna-vlsm-troubleshoot', title: 'طراحی VLSM و روش عیب‌یابی', level: 'CCNA · بخش ۱۵',
  summary: 'تقسیم بهینه‌ی یک شبکه با ماسک‌های متفاوت و عیب‌یابی لایه‌به‌لایه با ping و traceroute.',
  scene: { nodes: [pc('a', 'LAN-A (۵۰)', 70, 60), pc('b', 'LAN-B (۲۵)', 70, 240), rt('r', 'R1', 320, 150), net('w', 'WAN', 570, 150)], links: [['a', 'r'], ['b', 'r'], ['r', 'w']] },
  steps: [
    { title: 'VLSM', text: 'با VLSM به هر زیرشبکه ماسک مناسب خودش را می‌دهیم تا آدرس هدر نرود. قاعده: اول بزرگ‌ترین زیرشبکه را آدرس‌دهی کنید. مثال از 192.168.1.0/24: ۵۰ میزبان ← /26 (62 میزبان)، ۲۵ میزبان ← /27 (30)، ۱۰ میزبان ← /28 (14) و لینک نقطه‌به‌نقطه ← /30 (2). این‌ها هم‌پوشانی ندارند: 0-63 و 64-95 و 96-111 و 112-115.', say: 'اول بزرگ‌ترین، بعد بقیه.', cmd: 'ip address 192.168.1.1 255.255.255.192\nip address 192.168.1.65 255.255.255.224\nip address 192.168.1.97 255.255.255.240\nip address 192.168.1.113 255.255.255.252', hop: ['a', 'r'] },
    { title: 'روش عیب‌یابی', text: 'از پایین به بالا بروید: اول لایه ۱ (کابل و وضعیت اینترفیس با show ip interface brief)، بعد لایه ۲ (VLAN و ARP)، بعد لایه ۳ (آدرس، Gateway و مسیر) و در آخر لایه‌های بالاتر. ping وجود مسیر رفت و برگشت را می‌سنجد.', say: 'از کابل شروع کن، نه از نرم‌افزار.', cmd: 'show ip interface brief\nping 192.168.20.10', hop: ['r', 'w'] },
    { title: 'traceroute و جدول مسیر', text: 'traceroute هر هاپ مسیر را نشان می‌دهد و محل قطع شدن را مشخص می‌کند. اگر بسته در روتر خودتان می‌ایستد معمولاً مسیر کم است؛ با show ip route بررسی و مسیر را اضافه کنید. یادتان باشد برگشت هم باید مسیر داشته باشد.', say: 'بسته کجا می‌ایستد؟', cmd: 'traceroute 192.168.20.10\nshow ip route', hop: ['r', 'w'] }
  ],
  quiz: [{ q: 'در VLSM آدرس‌دهی را از کدام زیرشبکه شروع می‌کنیم؟', options: ['کوچک‌ترین زیرشبکه', 'بزرگ‌ترین زیرشبکه (بیشترین میزبان)', 'هر ترتیبی'], answer: 1, why: 'تا هم‌پوشانی ندارد و آدرس هدر نرود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["طراحی VLSM و روش عیب‌یابی", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «طراحی VLSM و روش عیب‌یابی» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 70, slug: 'ccna-wireless-qos', title: 'مفاهیم Wi-Fi و QoS (مفهومی)', level: 'CCNA · بخش ۱۶',
  summary: 'معماری شبکه‌ی بی‌سیم سازمانی و مفاهیم اولیه‌ی کیفیت سرویس. (بدون ماموریت عملی: این بخش‌ها در آزمون بیشتر مفهومی‌اند)',
  scene: { nodes: [pc('c', 'کلاینت', 80, 150), rt('a', 'AP', 310, 150), rt('w', 'WLC', 540, 150)], links: [['c', 'a'], ['a', 'w']] },
  steps: [
    { title: 'باندها و کانال‌ها', text: 'Wi-Fi در باند 2.4GHz و 5GHz (و 6GHz) کار می‌کند. 2.4GHz بُرد بیشتر ولی کانال‌های کمتر و شلوغ‌تری دارد (فقط 1 و 6 و 11 بدون هم‌پوشانی)؛ 5GHz سریع‌تر و کم‌تداخل‌تر ولی بُرد کمتری دارد. SSID نام شبکه و BSSID آدرس MAC رادیوی AP است. امنیت امروزی WPA2/WPA3 است.', say: '2.4 بُرد، 5 سرعت.', cmd: '', hop: ['c', 'a'] },
    { title: 'معماری AP', text: 'در معماری Autonomous هر AP جداگانه تنظیم می‌شود. در معماری Lightweight (سازمانی) APها از طریق یک کنترلر مرکزی WLC (Wireless LAN Controller) و تونل CAPWAP مدیریت می‌شوند و سیاست‌ها یک‌جا اعمال می‌شود. در Cloud-based AP مدیریت از یک سرویس ابری انجام می‌شود.', say: 'WLC مغز مرکزی APهاست.', cmd: '', hop: ['a', 'w'] },
    { title: 'مفاهیم QoS', text: 'QoS برای ترافیک حساس (مثل صدا) اولویت می‌دهد. مراحل: طبقه‌بندی (Classification) و علامت‌گذاری (Marking مثلاً با DSCP در هدر IP)، صف‌بندی (Queuing) و کنترل نرخ. Policing ترافیک اضافه را دور می‌ریزد ولی Shaping آن را صف می‌کند و با تأخیر می‌فرستد.', say: 'صدا باید اول برود.', cmd: '', hop: ['c', 'a', 'w'] }
  ],
  quiz: [{ q: 'تفاوت Policing و Shaping در QoS چیست؟', options: ['Policing ترافیک اضافه را دور می‌ریزد و Shaping آن را صف می‌کند و به تأخیر می‌اندازد', 'هیچ تفاوتی ندارند', 'Shaping ترافیک اضافه را دور می‌ریزد'], answer: 0, why: 'Shaping تأخیر اضافه می‌کند ولی بسته را حفظ می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["مفاهیم Wi-Fi و QoS (مفهومی)", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «مفاهیم Wi-Fi و QoS (مفهومی)» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] }
];
