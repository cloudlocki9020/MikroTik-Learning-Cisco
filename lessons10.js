const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 32, slug: 'wan-types', title: 'اتصال به ISP: DHCP، PPPoE و IP ثابت', level: 'MTCNA · بخش ۳۲',
  summary: 'سه روش رایج وصل شدن روتر به اینترنت و تنظیم NAT برای هر کدام.',
  scene: { nodes: [pc('p', 'کاربران', 70, 150), rt('r', 'روتر', 320, 150), net('i', 'ISP', 560, 150)], links: [['p', 'r'], ['r', 'i']] },
  steps: [
    { title: 'سه روش اتصال', text: 'ISP یا آدرس را خودکار می‌دهد (DHCP)، یا با نام کاربری و رمز وصل می‌کند (PPPoE)، یا یک آدرس ثابت می‌دهد که دستی تنظیم می‌شود (Static). هر سه در نهایت به یک مسیر پیش‌فرض، DNS و NAT ختم می‌شوند.', say: 'ISP شما کدام روش را می‌دهد؟', cmd: '', hop: ['r', 'i', 'r'] },
    { title: 'DHCP Client و IP ثابت', text: 'با DHCP Client آدرس، gateway و DNS خودکار گرفته می‌شود. با IP ثابت باید آدرس و gateway و DNS را خودتان بدهید و مراقب باشید gateway آدرس سمت ISP است، نه آدرس خود روتر.', say: 'خودکار یا دستی؛ هر دو به مسیر پیش‌فرض می‌رسند.', cmd: '/ip dhcp-client add interface=ether1 disabled=no\n/ip address add address=203.0.113.2/30 interface=ether1\n/ip route add gateway=203.0.113.1\n/ip dns set servers=8.8.8.8 allow-remote-requests=yes', hop: ['i', 'r'] },
    { title: 'PPPoE و MSS', text: 'در PPPoE یک اینترفیس مجازی (مثل pppoe-out1) ساخته می‌شود و NAT باید روی همان باشد، نه روی ether1 که فقط حامل است. چون MTU معمول PPPoE برابر 1492 است، MSS را روی 1452 تنظیم کنید تا بعضی سایت‌ها نیمه‌باز نمانند.', say: 'NAT روی اینترفیس PPPoE، نه فیزیکی!', cmd: '/interface pppoe-client add name=pppoe-out1 interface=ether1 user=user1 password=pass1 add-default-route=yes use-peer-dns=yes disabled=no\n/ip firewall nat add chain=srcnat out-interface=pppoe-out1 action=masquerade', hop: ['p', 'r', 'i'] }
  ],
  quiz: [{ q: 'در اتصال PPPoE، Masquerade باید روی کدام اینترفیس خروجی باشد؟', options: ['ether1 که کابل ISP به آن وصل است', 'pppoe-out1 (اینترفیس PPPoE)', 'bridge داخلی'], answer: 1, why: 'ترافیک واقعی اینترنت از اینترفیس مجازی PPPoE خارج می‌شود.' }] },

{ order: 33, slug: 'access-hardening', title: 'سخت‌سازی دسترسی: کاربران، سرویس‌ها و SSH', level: 'MTCNA · بخش ۳۳',
  summary: 'جلوگیری از حدس رمز و ورود غیرمجاز به روتر با کاربر شخصی، محدود کردن سرویس‌ها و SSH با کلید.',
  scene: { nodes: [net('a', 'اینترنت (مهاجم)', 80, 150), rt('r', 'روتر', 330, 150), pc('m', 'مدیر', 570, 150)], links: [['a', 'r'], ['r', 'm']] },
  steps: [
    { title: 'کاربران و گروه‌ها', text: 'کاربر پیش‌فرض admin قابل حدس است. برای مدیر یک کاربر شخصی بسازید، admin را غیرفعال کنید و برای افراد دیگر گروه‌هایی با دسترسی محدود (مثلاً فقط‌خواندنی) تعریف کنید. قبل از غیرفعال کردن، مطمئن شوید با کاربر جدید وارد می‌شوید.', say: 'اسم admin را همه می‌دانند؛ اسم تو را نه!', cmd: '/user add name=boss group=full password=CHANGE-ME\n/user disable admin', hop: ['a', 'r'] },
    { title: 'سرویس‌های مدیریتی', text: 'سرویس‌هایی که استفاده نمی‌کنید را غیرفعال کنید (telnet، ftp، api) و بقیه را فقط به شبکه‌ی داخلی محدود کنید تا از اینترنت دیده نشوند.', say: 'هر سرویس باز یک در باز است.', cmd: '/ip service disable telnet,ftp\n/ip service set winbox address=192.168.88.0/24\n/ip service set www address=192.168.88.0/24', hop: ['r', 'm'] },
    { title: 'SSH با کلید', text: 'ورود با کلید عمومی و خصوصی امن‌تر از رمز است: کلید خصوصی هرگز از کامپیوتر مدیر بیرون نمی‌رود و حدس زدنی نیست. رمزنگاری قوی را روشن کنید و در صورت نیاز پورت پیش‌فرض را عوض کنید تا اسکنرهای خودکار کمتر بیایند.', say: 'کلید به جای رمز.', cmd: '/user ssh-keys import public-key-file=boss.pub user=boss\n/ip ssh set strong-crypto=yes\n/ip service set ssh port=2222', hop: ['m', 'r'] }
  ],
  quiz: [{ q: 'چرا بعد از ساخت کاربر شخصی، admin پیش‌فرض را غیرفعال می‌کنیم؟', options: ['نام قابل حدس است و هدف اصلی حمله‌ی حدس رمز است', 'چون Winbox را کند می‌کند', 'چون با Safe Mode ناسازگار است'], answer: 0, why: 'مهاجم‌ها اول نام admin را امتحان می‌کنند.' }] },

{ order: 34, slug: 'layer2-security', title: 'امنیت شبکه‌ی داخلی: ARP و DHCP', level: 'پیشرفته · بخش ۳۴',
  summary: 'جلوگیری از جعل ARP و سرور DHCP جعلی داخل شبکه.',
  scene: { nodes: [pc('u', 'کاربر', 80, 150), rt('r', 'روتر', 330, 150), pc('x', 'مهاجم داخلی', 570, 150)], links: [['u', 'r'], ['r', 'x']] },
  steps: [
    { title: 'ARP و جعل آن', text: 'ARP بدون احراز هویت است: هر دستگاه می‌تواند ادعا کند یک IP مال اوست (ARP Poisoning) و ترافیک دیگران را به سمت خودش بکشد. جدول ARP را ببینید تا رکوردهای مشکوک را پیدا کنید.', say: 'هر کس می‌تواند بگوید «من گیت‌وی‌ام!»', cmd: '/ip arp print', hop: ['x', 'r'] },
    { title: 'ARP ایستا و reply-only', text: 'برای دستگاه‌های مهم رکورد ARP ایستا بسازید و روی bridge حالت reply-only بگذارید تا فقط به رکوردهای ثبت‌شده پاسخ دهد. چون این حالت ARP پویا را نمی‌پذیرد، در سرور DHCP حتماً add-arp=yes بگذارید تا برای هر Lease خودکار رکورد ساخته شود و کاربران عادی قطع نشوند.', say: 'اول add-arp، بعد reply-only!', cmd: '/ip arp add address=192.168.88.10 mac-address=AA:BB:CC:DD:EE:10 interface=bridge\n/interface bridge set bridge arp=reply-only\n/ip dhcp-server set dhcp1 add-arp=yes', hop: ['r', 'u'] },
    { title: 'سرور DHCP جعلی', text: 'اگر کسی در شبکه سرور DHCP راه بیندازد، به کاربران gateway اشتباه می‌دهد. با Alert هشدار بگیرید و با DHCP Snooping فقط پورت سرور اصلی را trusted کنید تا پاسخ DHCP از پورت‌های دیگر مسدود شود.', say: 'فقط یک پورت حق دارد DHCP بدهد.', cmd: '/ip dhcp-server alert add interface=bridge valid-server=AA:BB:CC:00:00:01\n/interface bridge set bridge dhcp-snooping=yes\n/interface bridge port set [find interface=ether2] trusted=yes', hop: ['x', 'r'] }
  ],
  quiz: [{ q: 'DHCP Snooping چه کاری می‌کند؟', options: ['سرعت DHCP را بالا می‌برد', 'پاسخ DHCP را فقط از پورت‌های مورد اعتماد (trusted) می‌پذیرد', 'همه‌ی Leaseها را حذف می‌کند'], answer: 1, why: 'پورت‌های غیرمعتمد اجازه‌ی ارسال پاسخ DHCP ندارند.' }] },

{ order: 35, slug: 'firewall-advanced', title: 'فایروال پیشرفته: ترتیب، Anti-DoS و Port Knocking', level: 'پیشرفته · بخش ۳۵',
  summary: 'ساخت یک فایروال ورودی کامل، محدود کردن اتصال و Ping، و پنهان کردن SSH با Port Knocking.',
  scene: { nodes: [net('a', 'اینترنت', 80, 150), rt('r', 'روتر', 330, 150), pc('l', 'LAN', 570, 150)], links: [['a', 'r'], ['r', 'l']] },
  steps: [
    { title: 'ترتیب قانون‌های ورودی', text: 'فایروال از بالا به پایین بررسی می‌شود و اولین تطابق اعمال می‌شود. ترتیب معمول: اتصال‌های برقرارشده مجاز، invalid دور ریخته، Ping و LAN مجاز، و در آخر Drop همه‌ی بقیه (بدون هیچ شرط اینترفیس). با Interface List قانون‌ها به نام اینترفیس وابسته نمی‌شوند.', say: 'ترتیب = امنیت.', cmd: '/ip firewall filter add chain=input connection-state=established,related action=accept\n/ip firewall filter add chain=input connection-state=invalid action=drop\n/ip firewall filter add chain=input in-interface-list=LAN action=accept\n/ip firewall filter add chain=input action=drop', hop: ['a', 'r'] },
    { title: 'Anti-DoS ساده', text: 'با connection-limit آدرس‌هایی که بیش از حد اتصال باز می‌کنند را خودکار در یک Address List با زمان انقضا بگذارید و آن لیست را Drop کنید. با limit تعداد Ping مجاز را هم محدود و مازاد را Drop کنید.', say: 'اتصال بیش از حد؟ یک روز در لیست سیاه.', cmd: '/ip firewall filter add chain=input protocol=tcp connection-limit=100,32 action=add-src-to-address-list address-list=attackers address-list-timeout=1d\n/ip firewall filter add chain=input src-address-list=attackers action=drop\n/ip firewall filter add chain=input protocol=icmp limit=50/5s,2:packet action=accept', hop: ['a', 'r'] },
    { title: 'Port Knocking', text: 'پورت SSH بسته می‌ماند و فقط آدرسی که پورت‌های 7001 و 7002 را به ترتیب بزند وارد لیست knock2 می‌شود و اجازه‌ی SSH می‌گیرد. قانون Accept باید بالاتر از Drop پورت 22 باشد وگرنه خود مدیر هم بسته می‌شود.', say: 'در مخفی: اول دو ضربه.', cmd: '/ip firewall filter add chain=input protocol=tcp dst-port=7001 action=add-src-to-address-list address-list=knock1 address-list-timeout=15s\n/ip firewall filter add chain=input protocol=tcp dst-port=7002 src-address-list=knock1 action=add-src-to-address-list address-list=knock2 address-list-timeout=15s\n/ip firewall filter add chain=input protocol=tcp dst-port=22 src-address-list=knock2 action=accept', hop: ['l', 'r', 'a'] }
  ],
  quiz: [{ q: 'در Port Knocking، قانون Drop برای پورت 22 باید کجا بیاید؟', options: ['قبل از قانون Accept', 'بعد از قانون Accept', 'اصلاً لازم نیست'], answer: 1, why: 'اولین تطابق اعمال می‌شود؛ اگر Drop اول بیاید، Accept هرگز اجرا نمی‌شود.' }] },

{ order: 36, slug: 'logging-scheduler', title: 'لاگ، Syslog و Scheduler', level: 'MTCNA · بخش ۳۶',
  summary: 'ثبت و ارسال لاگ به سرور بیرونی و زمان‌بندی کارهای تکراری مثل بکاپ.',
  scene: { nodes: [rt('r', 'روتر', 150, 150), pc('s', 'سرور Syslog', 400, 70), pc('b', 'بکاپ', 400, 240)], links: [['r', 's'], ['r', 'b']] },
  steps: [
    { title: 'لاگ روتر', text: 'روتر رویدادها را با موضوع‌های مختلف (firewall، system، dhcp و ...) ثبت می‌کند. به‌طور پیش‌فرض لاگ فقط در حافظه است و با ریبوت یا پر شدن از بین می‌رود.', say: 'لاگ در حافظه عمر کوتاه دارد.', cmd: '/log print where topics~"firewall"\n/system logging print', hop: ['r'] },
    { title: 'ارسال به Syslog', text: 'یک Logging Action با target=remote بسازید که لاگ را به سرور (معمولاً UDP پورت 514) بفرستد و موضوع‌های دلخواه را به آن وصل کنید. برای ثبت رویدادهای فایروال هم در خود قانون log=yes و log-prefix بگذارید.', say: 'لاگ مهم را بیرون از روتر نگه دار.', cmd: '/system logging action add name=remote target=remote remote=192.168.88.10 remote-port=514\n/system logging add topics=firewall,info action=remote', hop: ['r', 's'] },
    { title: 'Scheduler', text: 'Scheduler دستوری را در زمان مشخص اجرا می‌کند: start-time ساعت شروع، interval فاصله‌ی تکرار (مثلاً 1d یعنی هر روز) و on-event دستور. ساعت درست روتر (NTP) برای اجرای صحیح لازم است.', say: 'هر شب ساعت ۳ بکاپ.', cmd: '/system scheduler add name=nightly-backup start-time=03:00:00 interval=1d on-event="/system backup save name=nightly"\n/system clock print', hop: ['r', 'b'] }
  ],
  quiz: [{ q: 'در Scheduler مقدار interval=1d چه معنایی دارد؟', options: ['دستور فقط یک بار اجرا می‌شود', 'دستور هر یک روز تکرار می‌شود', 'دستور هر یک ساعت تکرار می‌شود'], answer: 1, why: '1d یعنی یک روز؛ بدون interval فقط یک بار اجرا می‌شود.' }] },

{ order: 37, slug: 'vrrp-basics', title: 'VRRP: Gateway یدکی', level: 'پیشرفته · بخش ۳۷',
  summary: 'حذف نقطه‌ی شکست واحد با دو روتر و یک آدرس Gateway مجازی.',
  scene: { nodes: [pc('u', 'کاربران', 80, 150), rt('a', 'R1 (Master)', 330, 60), rt('b', 'R2 (Backup)', 330, 240), net('i', 'اینترنت', 570, 150)], links: [['u', 'a'], ['u', 'b'], ['a', 'i'], ['b', 'i']] },
  steps: [
    { title: 'مشکل نقطه‌ی شکست', text: 'اگر کاربران یک Gateway دارند و آن روتر خراب شود، کل شبکه قطع می‌شود. VRRP چند روتر را در یک گروه می‌گذارد که یک آدرس مجازی مشترک دارند.', say: 'یک روتر خراب شد؟ مهم نیست!', cmd: '', hop: ['u', 'a', 'i'] },
    { title: 'تنظیم VRRP', text: 'روی هر دو روتر یک اینترفیس VRRP با vrid یکسان بسازید و priority را روی روتر اصلی بیشتر بگذارید. آدرس Gateway مجازی را روی اینترفیس VRRP روتر اصلی بدهید، نه روی خود bridge. کاربران همین آدرس را Gateway می‌کنند.', say: 'اولویت بالاتر = Master.', cmd: '/interface vrrp add name=vrrp1 interface=bridge vrid=10 priority=200\n/ip address add address=192.168.88.1/24 interface=vrrp1', hop: ['a'] },
    { title: 'وقتی Master خراب می‌شود', text: 'Master مرتب پیام VRRP می‌فرستد. اگر پیام‌ها قطع شود، Backup با بیشترین اولویت Master می‌شود و آدرس مجازی را برمی‌دارد؛ کاربران فقط چند ثانیه قطعی می‌بینند. روی R2 همین VRRP را با priority کمتر بسازید.', say: 'R2 جایش را می‌گیرد.', cmd: '/interface vrrp add name=vrrp1 interface=bridge vrid=10 priority=100\n/interface vrrp print', hop: ['b', 'u'] }
  ],
  quiz: [{ q: 'در VRRP کدام روتر Master می‌شود؟', options: ['روتر با priority کمتر', 'روتر با priority بالاتر', 'روتری که اول روشن شده'], answer: 1, why: 'اولویت (priority) بالاتر Master می‌شود.' }] },

{ order: 38, slug: 'nat-advanced', title: 'NAT پیشرفته: Hairpin و یک‌به‌یک', level: 'پیشرفته · بخش ۳۸',
  summary: 'دسترسی داخلی به سرور داخلی با آدرس عمومی و اختصاص یک آدرس عمومی به یک سرور.',
  scene: { nodes: [pc('u', 'کاربر داخلی', 80, 150), rt('r', 'روتر', 330, 150), pc('s', 'سرور', 570, 150)], links: [['u', 'r'], ['r', 's']] },
  steps: [
    { title: 'مشکل Hairpin', text: 'وقتی کاربر داخلی با آدرس عمومی به سرور داخلی می‌رود، سرور جواب را مستقیم برای او می‌فرستد نه از مسیر روتر، و کاربر جوابی از آدرس نامنتظره می‌بیند و اتصال خراب می‌شود. راه‌حل Hairpin NAT است: این ترافیک را روی bridge Masquerade کنید.', say: 'جواب باید از همان راه برگردد.', cmd: '/ip firewall nat add chain=srcnat src-address=192.168.88.0/24 dst-address=192.168.88.10 protocol=tcp dst-port=80 out-interface=bridge action=masquerade', hop: ['u', 'r', 's', 'r', 'u'] },
    { title: 'NAT یک‌به‌یک', text: 'برای اینکه یک آدرس عمومی فقط مال یک سرور باشد، هم ورودی (dst-nat) و هم خروجی (src-nat) را برایش بنویسید. در خروجی از src-nat با to-addresses استفاده کنید، نه Masquerade.', say: 'یک آدرس عمومی، یک سرور.', cmd: '/ip firewall nat add chain=dstnat dst-address=203.0.113.20 action=dst-nat to-addresses=192.168.88.10\n/ip firewall nat add chain=srcnat src-address=192.168.88.10 action=src-nat to-addresses=203.0.113.20', hop: ['u', 'r', 's'] },
    { title: 'ترتیب قانون‌های NAT', text: 'قانون‌های NAT هم از بالا به پایین بررسی می‌شوند. قانون‌های خاص (مثل یک‌به‌یک یا Hairpin) باید بالاتر از Masquerade عمومی باشند وگرنه هرگز اجرا نمی‌شوند.', say: 'خاص‌ترین بالا.', cmd: '/ip firewall nat print', hop: ['r'] }
  ],
  quiz: [{ q: 'Hairpin NAT برای چه مشکلی لازم می‌شود؟', options: ['کندی اینترنت', 'دسترسی کاربر داخلی به سرور داخلی با آدرس عمومی', 'قطع شدن VPN'], answer: 1, why: 'بدون آن جواب سرور از مسیر روتر برنمی‌گردد و اتصال خراب می‌شود.' }] },

{ order: 39, slug: 'pcc-load-balance', title: 'تقسیم بار با PCC', level: 'پیشرفته · بخش ۳۹',
  summary: 'نسبت دادن هر اتصال به یکی از چند ISP با Mangle و جدول‌های مسیریابی جدا.',
  scene: { nodes: [pc('u', 'کاربران', 80, 150), rt('r', 'روتر', 320, 150), net('a', 'ISP-A', 570, 60), net('b', 'ISP-B', 570, 240)], links: [['u', 'r'], ['r', 'a'], ['r', 'b']] },
  steps: [
    { title: 'چرا PCC؟', text: 'PCC (Per Connection Classifier) هر اتصال را (نه هر بسته را) بر اساس آدرس‌ها به یکی از N گروه نسبت می‌دهد، پس هر اتصال تا پایان روی همان ISP می‌ماند و جلسه‌ها خراب نمی‌شوند. برای هر گروه یک جدول مسیریابی جدا می‌سازیم.', say: 'هر اتصال، یک خط.', cmd: '/routing table add name=to-isp1 fib\n/routing table add name=to-isp2 fib', hop: ['u', 'r'] },
    { title: 'علامت‌گذاری اتصال و مسیر', text: 'اتصال‌های جدید ورودی از bridge را با per-connection-classifier=both-addresses:2/0 و 2/1 در دو گروه علامت بزنید (mark-connection)، سپس هر گروه را با mark-routing به جدول خودش بفرستید.', say: 'نصف اتصال‌ها یک‌جا، نصف دیگر جای دیگر.', cmd: '/ip firewall mangle add chain=prerouting in-interface=bridge dst-address-type=!local per-connection-classifier=both-addresses:2/0 action=mark-connection new-connection-mark=isp1-conn passthrough=yes\n/ip firewall mangle add chain=prerouting connection-mark=isp1-conn in-interface=bridge action=mark-routing new-routing-mark=to-isp1 passthrough=no', hop: ['u', 'r', 'a'] },
    { title: 'مسیر هر جدول و NAT', text: 'در هر جدول یک مسیر پیش‌فرض به gateway همان ISP بدهید و برای خروج از هر دو خط Masquerade روی لیست WAN بگذارید. برای قطع شدن یکی از خطوط، ترکیب با check-gateway یا Netwatch لازم است.', say: 'هر جدول gateway خودش را دارد.', cmd: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 routing-table=to-isp1\n/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 routing-table=to-isp2\n/ip firewall nat add chain=srcnat out-interface-list=WAN action=masquerade', hop: ['r', 'b'] }
  ],
  quiz: [{ q: 'PCC هر اتصال را چطور تقسیم می‌کند؟', options: ['هر بسته را به یک خط می‌فرستد', 'هر اتصال را یک‌بار به یکی از گروه‌ها نسبت می‌دهد و تا پایان همان می‌ماند', 'همه را به خط اول می‌فرستد'], answer: 1, why: 'تقسیم اتصال‌به‌اتصال است تا جلسه‌ها خراب نشوند.' }] },

{ order: 40, slug: 'wifi-planning', title: 'برنامه‌ریزی Wi-Fi: کانال و شبکه‌ی مهمان', level: 'MTCNA · بخش ۴۰',
  summary: 'انتخاب کانال بدون تداخل و ساخت یک Wi-Fi مهمان جدا از شبکه‌ی داخلی. (بسته‌ی wireless کلاسیک)',
  scene: { nodes: [pc('a', 'AP همسایه', 80, 150), rt('r', 'روتر', 330, 150), pc('g', 'گوشی مهمان', 570, 150)], links: [['a', 'r'], ['r', 'g']] },
  steps: [
    { title: 'انتخاب کانال', text: 'در 2.4GHz فقط کانال‌های 1 و 6 و 11 با هم تداخل ندارند. با scan ببینید همسایه‌ها روی کدام کانال‌اند، پهنای کانال را 20mhz بگذارید (40mhz تداخل زیاد می‌سازد) و کانال آزادتر را انتخاب کنید.', say: 'کانال ۱، ۶ یا ۱۱.', cmd: '/interface wireless scan wlan1 duration=10\n/interface wireless set wlan1 band=2ghz-g/n frequency=2437 channel-width=20mhz', hop: ['a', 'r'] },
    { title: 'Virtual AP برای مهمان', text: 'با Virtual AP روی همان رادیو یک شبکه‌ی دوم با نام و رمز جدا می‌سازید. default-forwarding=no یعنی کلاینت‌های آن شبکه همدیگر را نمی‌بینند (Client Isolation).', say: 'یک رادیو، دو شبکه.', cmd: '/interface wireless security-profiles add name=guest-sec mode=dynamic-keys authentication-types=wpa2-psk wpa2-pre-shared-key=GUEST-PASS\n/interface wireless add name=wlan-guest master-interface=wlan1 ssid=Guest security-profile=guest-sec default-forwarding=no', hop: ['r', 'g'] },
    { title: 'جدا کردن از شبکه‌ی داخلی', text: 'به شبکه‌ی مهمان زیرشبکه‌ی جدا و pool جدا بدهید و در فایروال ترافیک آن به شبکه‌ی داخلی را Drop کنید تا مهمان‌ها فقط اینترنت ببینند.', say: 'مهمان فقط اینترنت!', cmd: '/ip address add address=192.168.99.1/24 interface=wlan-guest\n/ip firewall filter add chain=forward in-interface=wlan-guest out-interface=bridge action=drop', hop: ['g', 'r'] }
  ],
  quiz: [{ q: 'کدام کانال‌های 2.4GHz با هم تداخل ندارند؟', options: ['1 و 2 و 3', '1 و 6 و 11', '5 و 10 و 15'], answer: 1, why: 'این سه کانال هم‌پوشانی ندارند.' }] },

// ===== افزوده‌های تکمیلی میکروتیک (MTCNA و پیشرفته) =====
{ order: 128, slug: 'firewall-mangle-basics', title: 'Mangle: علامت‌گذاری بسته و اتصال', level: 'پیشرفته · بخش ۴۱',
  summary: 'پایه‌ی QoS و مسیریابی سیاستی: connection mark و packet mark.',
  scene: { nodes: [pc('a', 'کاربر', 80, 150), rt('r', 'روتر', 300, 150), net('n', 'اینترنت', 540, 150)], links: [['a', 'r'], ['r', 'n']] },
  steps: [
    { title: 'Connection Mark', text: 'Mangle در chain‌های prerouting/forward/postrouting کار می‌کند. اول اتصال را علامت می‌زنیم (connection-mark) تا همه‌ی بسته‌های همان اتصال بعداً یک‌جا شناسایی شوند؛ این کار سبک‌تر از علامت زدن تک‌تک بسته‌هاست.', say: 'اول اتصال را علامت بزن.', cmd: '/ip firewall mangle add chain=prerouting action=mark-connection new-connection-mark=voip-conn protocol=udp dst-port=5060', hop: ['a', 'r'] },
    { title: 'Packet Mark', text: 'بعد از connection-mark، در همان زنجیره بسته‌ها را با packet-mark علامت می‌زنیم. این علامت را بعداً Queue Tree یا Routing Rule می‌خواند.', say: 'حالا بسته‌ها را علامت بزن.', cmd: '/ip firewall mangle add chain=prerouting action=mark-packet new-packet-mark=voip-pkt connection-mark=voip-conn passthrough=yes', hop: ['r', 'n'] },
    { title: 'بررسی', text: 'با /ip firewall mangle print شمارنده‌ی هر قانون را ببینید؛ اگر صفر است یعنی ترافیک با شرط جور نشده. ترتیب قوانین مهم است: قانون‌های خاص‌تر بالاتر.', say: 'شمارنده‌ها را نگاه کن.', cmd: '/ip firewall mangle print', hop: ['r'] }
  ],
  quiz: [{ q: 'تفاوت connection-mark و packet-mark چیست؟', options: ['هر دو یکی هستند', 'connection-mark به همه‌ی بسته‌های یک اتصال می‌خورد، packet-mark به بسته‌های انتخاب‌شده', 'packet-mark برای NAT است'], answer: 1, why: 'اول اتصال را علامت می‌زنیم و بعد بسته‌های همان اتصال را.' }] },

{ order: 129, slug: 'dhcp-server-options', title: 'DHCP Server: استخر، گزینه‌ها و Lease', level: 'MTCNA · بخش ۴۳',
  summary: 'ساخت دستی DHCP: pool، شبکه، Gateway و DNS.',
  scene: { nodes: [pc('a', 'PC-1', 80, 80), pc('b', 'PC-2', 80, 240), rt('r', 'DHCP Server', 330, 150), net('n', 'اینترنت', 550, 150)], links: [['a', 'r'], ['b', 'r'], ['r', 'n']] },
  steps: [
    { title: 'Pool و شبکه', text: 'DHCP از یک pool آدرس می‌دهد. با /ip pool محدوده را تعریف کنید و بعد در /ip dhcp-server network بگویید Gateway و DNS چه باشد. آدرس‌های pool نباید شامل آدرس Gateway باشند.', say: 'محدوده‌ی آدرس‌ها را تعیین کن.', cmd: '/ip pool add name=lan-pool ranges=192.168.10.100-192.168.10.200', hop: ['a', 'r'] },
    { title: 'سرور و شبکه', text: 'سرور DHCP را روی اینترفیس LAN (یا bridge) با pool تعریف‌شده بسازید. در network، gateway و dns-server را بدهید. اگر روتر DNS هم می‌کند، آدرس روتر را به‌عنوان DNS بدهید.', say: 'Gateway و DNS را به کلاینت بگو.', cmd: '/ip dhcp-server add name=dhcp-lan interface=bridge address-pool=lan-pool disabled=no\n/ip dhcp-server network add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=192.168.10.1', hop: ['r', 'b'] },
    { title: 'Lease و بررسی', text: 'با /ip dhcp-server lease print ببینید کدام دستگاه چه آدرسی گرفته. برای آدرس ثابت، lease را static کنید یا با add آدرس را به MAC گره بزنید.', say: 'آدرس‌های داده‌شده را ببین.', cmd: '/ip dhcp-server lease print', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'آدرس Gateway کلاینت‌های DHCP کجا تعیین می‌شود؟', options: ['در pool', 'در /ip dhcp-server network', 'در firewall'], answer: 1, why: 'gateway در تعریف network نوشته می‌شود.' }] },

{ order: 130, slug: 'routeros-scripting', title: 'اسکریپت‌نویسی RouterOS: متغیر، شرط و حلقه', level: 'پیشرفته · بخش ۴۲',
  summary: 'کارهای تکراری را خودکار کن: پاک کردن لیست موقت و هشدار.',
  scene: { nodes: [rt('r', 'روتر', 300, 150), net('n', 'سرور', 540, 150)], links: [['r', 'n']] },
  steps: [
    { title: 'متغیر و شرط', text: 'در RouterOS با :local متغیر می‌سازید و با :if شرط می‌نویسید. دستورها را می‌توانید در یک اسکریپت (/system script) بنویسید و با scheduler اجرا کنید.', say: 'متغیر، شرط، دستور.', cmd: ':local n 0\n:if ([/ip firewall address-list print count-only where list=temp] > 0) do={ :set n 1 }', hop: ['r'] },
    { title: 'حلقه', text: 'با :foreach روی یک لیست می‌چرخید. مثلاً همه‌ی آدرس‌های یک لیست را پاک کنید. مراقب باشید اسکریپت با دسترسی کامل اجرا می‌شود، پس اول با /system script run در محیط تست اجرا کنید.', say: 'روی لیست بچرخ.', cmd: ':foreach a in=[/ip firewall address-list find where list=temp] do={ /ip firewall address-list remove  }', hop: ['r', 'n'] },
    { title: 'ذخیره و زمان‌بندی', text: 'اسکریپت را ذخیره کنید و با scheduler هر شب اجرا کنید. با /log print می‌توانید نتیجه‌ی اجرای اسکریپت را ببینید.', say: 'هر شب خودکار اجرا کن.', cmd: '/system script add name=cleanup source=":foreach a in=[/ip firewall address-list find where list=temp] do={/ip firewall address-list remove }"\n/system scheduler add name=cleanup-nightly interval=1d on-event=cleanup', hop: ['r'] }
  ],
  quiz: [{ q: 'با کدام دستور متغیر محلی می‌سازید؟', options: [':local', ':set', ':global'], answer: 0, why: ':local متغیر محلی و :set مقدار آن را تعیین می‌کند.' }] },

{ order: 131, slug: 'netinstall-upgrade', title: 'به‌روزرسانی امن، Netinstall و بکاپ', level: 'MTCNA · بخش ۴۴',
  summary: 'نسخه‌ی مناسب RouterOS، ریست و بازیابی.',
  scene: { nodes: [pc('a', 'لپ‌تاپ', 80, 150), rt('r', 'روتر', 300, 150), net('n', 'اینترنت', 540, 150)], links: [['a', 'r'], ['r', 'n']] },
  steps: [
    { title: 'چرا و کدام نسخه', text: 'به‌روزرسانی امنیت و باگ را می‌بندد. شاخه‌ی stable برای تولید مناسب است؛ نسخه‌ی long-term برای دستگاه‌هایی که تغییر کم می‌خواهند. قبل از هر ارتقا پیکربندی را export بگیرید و مسیر بازگشت (downgrade) را در نظر بگیرید.', say: 'اول بکاپ، بعد ارتقا.', cmd: '/system backup save name=before-upgrade\n/export file=before-upgrade', hop: ['r'] },
    { title: 'ارتقا', text: 'با /system package update check-for-updates ببینید نسخه‌ی جدید هست یا نه، بعد install کنید. روتر خودش ری‌استارت می‌شود. برای نصب کامل از Netinstall (با کابل و بوت PXE) استفاده می‌کنید که همه‌چیز را از صفر نصب می‌کند.', say: 'بررسی کن، بعد نصب کن.', cmd: '/system package update check-for-updates\n/system package update install', hop: ['r', 'n'] },
    { title: 'بازیابی', text: 'اگر پیکربندی خراب شد، با /system reset-configuration reset می‌کنید (همه‌چیز پاک می‌شود) و بعد فایل export یا backup را برمی‌گردانید. فایل backup باینری است و فقط روی همان روتر و همان نسخه قابل بازیابی است؛ export متنی و قابل انتقال است.', say: 'بکاپ باینری فقط برای همان دستگاه.', cmd: '/system reset-configuration\n/system backup load name=before-upgrade', hop: ['a', 'r'] }
  ],
  quiz: [{ q: 'فایل backup باینری RouterOS را کجا می‌توان بازیابی کرد؟', options: ['روی هر روتری', 'فقط روی همان روتر و همان نسخه', 'فقط با Winbox'], answer: 1, why: 'بکاپ باینری به سخت‌افزار و نسخه گره خورده است؛ برای انتقال از export متنی استفاده کنید.' }] },
];
