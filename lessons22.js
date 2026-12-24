// ===== مسیر تازه: حملات شبکه‌های کامپیوتری (آشنایی، تست و سناریوی امن‌سازی) =====
const R = (id, label, x, y, type) => ({ id, label, x, y, type: type || 'router' });
const P = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });

module.exports = [
{ order: 173, slug: 'sec-attack-types', title: 'انواع حملات شبکه و مدل حمله', level: 'SEC · بخش ۱',
  summary: 'دسته‌بندی حملات (فعال/غیرفعال، داخلی/بیرونی)، مدل حمله‌گر و اهداف امنیتی CIA.',
  scene: { nodes: [P('a', 'مهاجم', 90, 150), R('sw', 'سوئیچ', 330, 150), R('s', 'سرور', 580, 150)], links: [['a', 'sw'], ['sw', 's']] },
  steps: [
    { title: 'سه هدف امنیتی', text: 'هر حمله‌ی شبکه‌ای یکی از سه هدف CIA را نشانه می‌گیرد: محرمانگی (Confidentiality — خواندن داده‌ای که نباید)، یکپارچگی (Integrity — تغییر داده) و دسترس‌پذیری (Availability — از کار انداختن سرویس). حمله‌ی DoS روی دسترس‌پذیری، Sniffing روی محرمانگی و MitM روی هر دو کار می‌کند.', say: 'محرمانگی، یکپارچگی، دسترس‌پذیری.', cmd: '/ip firewall filter print', hop: ['sw', 's'] },
    { title: 'فعال یا غیرفعال', text: 'حمله‌ی غیرفعال (Passive) فقط گوش می‌دهد: Sniffing، Traffic Analysis، Eavesdropping — هیچ بسته‌ای تغییر نمی‌کند و سخت‌تر کشف می‌شود. حمله‌ی فعال (Active) بسته می‌سازد یا تغییر می‌دهد: Spoofing، ARP Poisoning، DoS، Injection. برای حمله‌ی غیرفعال، رمزنگاری (HTTPS، SSH، WPA3) تنها راه مقابله است.', say: 'غیرفعال گوش می‌دهد، فعال دست‌کاری می‌کند.', cmd: '/interface bridge port print', hop: ['sw', 'a'] },
    { title: 'حمله‌گر از کجا می‌آید', text: 'حمله‌ی بیرونی از اینترنت می‌آید (اسکن، Brute Force، Exploit) و با فایروال و NAT و به‌روزرسانی جلویش را می‌گیرید. حمله‌ی داخلی از یک دستگاه داخل شبکه می‌آید (ARP Spoof، Rogue DHCP، USB آلوده) و فایروال مرزی هیچ کاری نمی‌کند؛ اینجا به Layer2 Security، Port Security، DHCP Snooping و مانیتورینگ نیاز دارید.', say: 'حمله‌ی داخلی از فایروال رد می‌شود.', cmd: '/ip dhcp snooping print' },
    { title: 'زنجیره‌ی حمله', text: 'حمله معمولاً مرحله‌ای است: شناسایی (Reconnaissance) ← نفوذ (Initial Access) ← گسترش (Lateral Movement) ← نگه‌داشتن دسترسی (Persistence) ← پاک‌کردن رد پا. اگر در هر مرحله یک لایه دفاعی داشته باشید، حمله متوقف می‌شود؛ این همان «دفاع لایه‌ای» (Defense in Depth) است.', say: 'در هر مرحله یک لایه دفاعی.' }
  ],
  quiz: [{ q: 'حمله‌ی Sniffing کدام هدف امنیتی را نشانه می‌گیرد؟', options: ['محرمانگی', 'دسترس‌پذیری', 'یکپارچگی'], answer: 0, why: 'مهاجم ترافیک را می‌خواند بدون آنکه تغییرش دهد.' }] },

{ order: 174, slug: 'sec-recon-scanning', title: 'شناسایی و اسکن شبکه (Recon و Nmap)', level: 'SEC · بخش ۲',
  summary: 'Nmap، Ping Sweep، Port Scan، OS Fingerprinting و راه‌های دیده‌نشدن.',
  scene: { nodes: [P('a', 'اسکنر', 90, 150), R('r', 'روتر', 330, 150), R('s', 'سرور', 580, 150)], links: [['a', 'r'], ['r', 's']] },
  steps: [
    { title: 'شناسایی فعال', text: 'اولین کار مهاجم پیدا کردن میزبان‌های زنده و پورت‌های باز است. Nmap با «nmap -sn 192.168.1.0/24» یک Ping Sweep می‌کند و با «nmap -sS 192.168.1.10» پورت‌های TCP را با SYN Scan می‌پیماید. پاسخ‌هایی که می‌آید همان نقشه‌ی راه حمله است.', say: 'اول نقشه‌ی شبکه را می‌کشد.', cmd: 'nmap -sn 192.168.1.0/24', hop: ['a', 'r'] },
    { title: 'شناسایی سرویس و سیستم‌عامل', text: 'با «-sV» نسخه‌ی سرویس و با «-O» سیستم‌عامل حدس زده می‌شود. نسخه‌ی سرویس مهم است چون Exploit مخصوص همان نسخه است. در مقابل، در روتر باید سرویس‌های بی‌مصرف (telnet، ftp، www بیرونی) را خاموش کنید و روی فایروال، ICMP از بیرون را محدود کنید تا اسکن کند شود.', say: 'نسخه‌ی سرویس را می‌خواند.', cmd: 'nmap -sV -O 192.168.1.10', hop: ['a', 's'] },
    { title: 'مقابله: کاهش سطح حمله', text: 'روی MikroTik با «/ip service disable telnet,ftp,api» و تغییر پورت www و محدود کردن آدرس مجاز ورود، و با «/ip firewall filter add chain=input connection-state=new protocol=tcp dst-port=22 src-address-list=!admin ...» سرویس‌های مدیریتی را فقط برای مدیر باز می‌کنید. هر پورت باز، یک در باز است.', say: 'هر پورت باز یک در باز است.', cmd: '/ip service disable telnet,ftp,api', hop: ['r', 's'] },
    { title: 'مقابله: هشدار و پایش', text: 'با ثبت لاگ و netwatch می‌توانید اسکن را ببینید. در فایروال یک قانون برای پورت‌های غیرمجاز با action=add-src-to-address-list بگذارید: بعد از چند اتصال ناموفق، IP در لیست سیاه قرار می‌گیرد. با Torch و Connection List هم بسته‌های مشکوک را می‌بینید.', say: 'اسکن را در لاگ می‌بینید.', cmd: '/ip firewall address-list print where list=blacklist', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'کدام دستور Nmap فقط میزبان‌های زنده را پیدا می‌کند؟', options: ['nmap -sn 192.168.1.0/24', 'nmap -O 192.168.1.1', 'nmap -sS 192.168.1.1'], answer: 0, why: '-sn یعنی Ping Sweep بدون اسکن پورت.' }] },

{ order: 175, slug: 'sec-password-attack', title: 'حمله‌ی رمز عبور: Brute Force و Rainbow Table', level: 'SEC · بخش ۳',
  summary: 'Brute Force، Dictionary Attack، Credential Stuffing و راه‌های دفاعی مثل rate-limit و MFA.',
  scene: { nodes: [P('a', 'مهاجم', 90, 150), R('r', 'روتر', 330, 150), R('s', 'سرور', 580, 150)], links: [['a', 'r'], ['r', 's']] },
  steps: [
    { title: 'انواع حمله‌ی رمز', text: 'Brute Force همه‌ی ترکیب‌ها را امتحان می‌کند (کند ولی قطعی)، Dictionary Attack از فهرست رمزهای رایج (کوتاه‌تر و مؤثرتر) و Credential Stuffing از رمزهای لو رفته‌ی سایت‌های دیگر استفاده می‌کند. چون مردم یک رمز را همه‌جا استفاده می‌کنند، حمله‌ی سوم بیشترین موفقیت را دارد.', say: 'رمز تکراری، ضعف اصلی.', cmd: 'ssh admin@192.168.1.1', hop: ['a', 'r'] },
    { title: 'حمله به ورود روتر', text: 'پورت ۲۲ و ۸۲۹۱ و ۸۷۲۸ روی روتر اگر به اینترنت باز باشند، در چند ساعت زیر Brute Force می‌روند. مهاجم اول با اسکن پورت‌های مدیریتی را پیدا می‌کند و بعد با یک فهرست رمز، ورود را امتحان می‌کند. هیچ‌کس رمز پیش‌فرض admin/admin را عوض نمی‌کند.', say: 'پورت مدیریتی نباید بیرون باز باشد.', cmd: '/ip service print', hop: ['r', 'a'] },
    { title: 'مقابله: محدودسازی و MFA', text: 'سه لایه: (۱) محدود کردن دسترسی به آدرس/زمان (allow-address روی سرویس و آدرس‌لیست ادمین)، (۲) محدود کردن تعداد تلاش با قانون فایروال و rate-limit، (۳) رمز قوی و یکتا + احراز هویت دو مرحله‌ای. با «/user set admin password=...» رمز را عوض کنید و «/ip ssh set strong-crypto=yes» را روشن کنید.', say: 'محدودیت تلاش + رمز قوی + MFA.', cmd: '/ip service set ssh address=10.0.0.0/24', hop: ['r', 's'] },
    { title: 'مقابله: تشخیص', text: 'اگر لاگ ورود ناموفق را ببینید، حمله را کشف کرده‌اید: در MikroTik پیام‌های «login failure» در Log، و در Cisco «%SEC_LOGIN-4-LOGIN_FAILED». با netwatch و Syslog می‌شود هشدار گرفت. قانون فایروال برای افزودن خودکار مهاجم به blacklist بعد از ۵ تلاش ناموفق، ساده‌ترین راه است.', say: 'لاگ ورود ناموفق را بخوان.', cmd: '/log print where topics~"system"', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'Credential Stuffing از چه چیزی استفاده می‌کند؟', options: ['رمزهای لو رفته‌ی سایت‌های دیگر', 'فهرست کلمات فرهنگ لغت', 'آسیب‌پذیری نرم‌افزار'], answer: 0, why: 'به همین دلیل هر سایت باید رمز یکتا داشته باشد.' }] },

{ order: 176, slug: 'sec-mitm-arp', title: 'حمله‌ی Man-in-the-Middle و ARP Spoofing', level: 'SEC · بخش ۴',
  summary: 'ARP Poisoning، ورود به میانه‌ی ارتباط، SSL Stripping و دفاع با ARP Inspection و رمزنگاری.',
  scene: { nodes: [P('u', 'کاربر', 90, 80), P('a', 'مهاجم', 90, 240), R('sw', 'سوئیچ', 340, 160), R('g', 'gateway', 580, 160)], links: [['u', 'sw'], ['a', 'sw'], ['sw', 'g']] },
  steps: [
    { title: 'ARP چرا آسیب‌پذیر است', text: 'ARP هیچ احراز هویتی ندارد: هر کسی می‌تواند جواب «من فلان IP هستم» را بدهد و کلاینت آن را باور می‌کند. مهاجم با ارسال ARP جعلی به قربانی می‌گوید «gateway من هستم» و به gateway می‌گوید «قربانی من هستم». از این به بعد همه‌ی ترافیک از میان دستگاه مهاجم می‌گذرد (Man-in-the-Middle).', say: 'ARP هویت را بررسی نمی‌کند.', cmd: 'arpspoof -i eth0 -t 192.168.1.10 192.168.1.1', hop: ['a', 'sw'] },
    { title: 'از میانه چه می‌شود کرد', text: 'در حالت MitM مهاجم می‌تواند ترافیک HTTP را بخواند و تغییر دهد (Injection)، رمزهای Telnet/FTP را ببیند و با SSL Stripping صفحه‌ی HTTPS را به HTTP تنزل دهد. تنها چیزی که MitM را بی‌اثر می‌کند رمزنگاری سرتاسری و بررسی گواهی (HSTS، Certificate Pinning) است — ولی در حالت گوش‌دادن، نام دامنه‌ها و IPها هنوز دیده می‌شوند.', say: 'HTTPS و HSTS کار مهاجم را سخت می‌کند.', cmd: 'ettercap -T -q -i eth0', hop: ['a', 'u'] },
    { title: 'مقابله: لایه ۲', text: 'در سوئیچ‌های سیسکو Dynamic ARP Inspection + DHCP Snooping جلوی ARP جعلی را می‌گیرد. در MikroTik: «/ip arp» با حالت «reply-only» برای کلاینت‌ها و «arp=reply-only» روی اینترفیس، به‌همراه «/interface bridge settings set use-ip-firewall=yes» و قانون فیلتر ARP. همچنین Port Security و Port Isolation (Private VLAN) جلوی دیدن ترافیک بقیه را می‌گیرد.', say: 'DAI + ARP reply-only.', cmd: '/interface ethernet set [find] arp=reply-only', hop: ['sw', 'g'] },
    { title: 'مقابله: رمزنگاری و آگاهی', text: 'سرویس‌های مدیریتی را روی SSH/HTTPS ببرید (نه Telnet/HTTP)، برای کاربران HTTPS اجباری کنید و از VPN برای دسترسی بیرونی استفاده کنید. اگر ترافیک رمز شده باشد، MitM فقط می‌تواند آن را دور بریزد (DoS) نه بخواند. برای جلوگیری از ARP Spoof در وایرلس، Client Isolation را روی AP روشن کنید.', say: 'رمزنگاری، MitM را بی‌اثر می‌کند.', cmd: '/ip firewall filter add chain=forward protocol=tcp dst-port=80 action=reject', hop: ['g', 'u'] }
  ],
  quiz: [{ q: 'کدام مکانیزم جلوی ARP Spoofing را در سوئیچ می‌گیرد؟', options: ['Dynamic ARP Inspection', 'PortFast', 'NAT'], answer: 0, why: 'DAI با جدول DHCP Snooping هر ARP را بررسی می‌کند.' }] },

{ order: 177, slug: 'sec-dos-ddos', title: 'حملات DoS و DDoS و دفاع در برابر آن‌ها', level: 'SEC · بخش ۵',
  summary: 'SYN Flood، UDP Flood، Amplification، ICMP Flood و راه‌های دفاع: rate-limit، SYN Cookie، scrubbing.',
  scene: { nodes: [P('a', 'مهاجم', 90, 80), P('b', 'بات‌نت', 90, 240), R('r', 'روتر مرزی', 340, 160), R('s', 'سرور', 580, 160)], links: [['a', 'r'], ['b', 'r'], ['r', 's']] },
  steps: [
    { title: 'DoS چیست', text: 'در DoS مهاجم سرویس را از دسترس خارج می‌کند، نه اینکه داده بدزدد. رایج‌ترین‌ها: SYN Flood (نیمه‌باز گذاشتن هزاران اتصال TCP تا جدول اتصال پر شود)، UDP Flood (بمباران پورت‌های UDP)، ICMP Flood و Ping of Death. هدف همیشه «دسترس‌پذیری» است.', say: 'سرویس را از کار می‌اندازد.', cmd: 'hping3 -S --flood -p 80 192.168.1.10', hop: ['a', 'r'] },
    { title: 'DDoS و Amplification', text: 'در DDoS حمله از هزاران دستگاه (بات‌نت) می‌آید و IP مبدأ جعلی است، پس بلاک کردن یک IP فایده ندارد. در Amplification مهاجم با IP جعلی قربانی به سرورهای DNS/NTP درخواست بزرگ می‌فرستد و پاسخ‌های چند برابر به قربانی می‌رسد. DNS Amplification با یک درخواست کوچک، پاسخ چند کیلوبایتی می‌سازد.', say: 'حمله از هزاران IP می‌آید.', cmd: 'hping3 --udp -p 53 --flood 192.168.1.10', hop: ['b', 'r'] },
    { title: 'دفاع روی روتر', text: 'روی MikroTik: Connection Limit در فایروال (connection-limit و limit)، «syn-cookies=always» در /ip settings، و rate-limit روی ورودی ICMP. یک قانون کلی: در chain=input فقط اتصال‌های established/related را بپذیرید و بقیه را در صورت لزوم rate-limit کنید؛ همین جلوی بیشتر SYN Flood را می‌گیرد.', say: 'Connection limit و syn-cookie.', cmd: '/ip settings set tcp-syncookies=yes', hop: ['r', 's'] },
    { title: 'دفاع بیرونی', text: 'اگر حمله بزرگ‌تر از ظرفیت خط شماست، دفاع داخل شبکه بی‌فایده است: به سرویس scrubbing یا CDN/Anycast پناه می‌برید و فقط ترافیک تمیز به شما می‌رسد. در سطح ISP هم می‌شود با BGP FlowSpec یا Blackhole Route ترافیک حمله را دور کرد. مستندسازی و داشتن طرح واکنش (Incident Response) هم لازم است.', say: 'حمله‌ی بزرگ را به scrubbing بده.', cmd: '/ip route add dst-address=203.0.113.0/24 blackhole', hop: ['r', 'b'] }
  ],
  quiz: [{ q: 'در SYN Flood چه چیزی در قربانی پر می‌شود؟', options: ['جدول اتصال‌های نیمه‌باز TCP', 'حافظه‌ی دیسک', 'جدول مسیریابی'], answer: 0, why: 'اتصال‌های نیمه‌باز تا timeout جدول را پر می‌کنند.' }] },

{ order: 178, slug: 'sec-l2-attacks', title: 'حملات لایه ۲: VLAN Hopping و STP و DHCP Rogue', level: 'SEC · بخش ۶',
  summary: 'VLAN Hopping (Double Tagging و DTP)، STP Root Hijack، DHCP Rogue و Rogue AP و مقابله‌ی هرکدام.',
  scene: { nodes: [P('a', 'مهاجم', 90, 150), R('sw', 'SW1', 330, 150), R('sw2', 'SW2', 580, 150)], links: [['a', 'sw'], ['sw', 'sw2']] },
  steps: [
    { title: 'VLAN Hopping', text: 'دو روش رایج: (۱) Double Tagging — مهاجم بسته‌ای با دو تگ VLAN می‌فرستد؛ سوئیچ تگ بیرونی را برمی‌دارد و بسته با تگ داخلی به VLAN دیگر می‌رود. (۲) Switch Spoofing — مهاجم با DTP خودش را سوئیچ جا می‌زند و پورت را Trunk می‌کند و به همه‌ی VLANها دسترسی می‌گیرد. مقابله: «switchport mode access» و «switchport nonegotiate» روی همه‌ی پورت‌های کاربر و تغییر VLAN پیش‌فرض.', say: 'پورت کاربر نباید Trunk شود.', cmd: 'switchport mode access\nswitchport nonegotiate\nswitchport access vlan 10', hop: ['a', 'sw'] },
    { title: 'STP Root Hijack', text: 'مهاجم BPDU با priority خیلی کم (۰) می‌فرستد و خودش Root Bridge می‌شود؛ از آن به بعد مسیر همه‌ی ترافیک از دستگاه او می‌گذرد. مقابله: BPDU Guard روی پورت‌های کاربر (اگر BPDU دید پورت را می‌بندد) و Root Guard روی پورت‌هایی که نباید Root بسازند. در MikroTik: «/interface bridge port set ... bpdu-guard=yes».', say: 'BPDU Guard روی پورت کاربر.', cmd: 'spanning-tree bpduguard enable\nspanning-tree guard root', hop: ['sw', 'sw2'] },
    { title: 'DHCP Rogue و Rogue AP', text: 'یک سرور DHCP جعلی (یا یک روتر دست‌کاری‌شده) آدرس و gateway خودش را به کلاینت‌ها می‌دهد و ترافیک را به خودش می‌کشد؛ یک AP جعلی با SSID شرکت هم کاربران را جذب می‌کند. مقابله: DHCP Snooping، Port Security، بررسی دوره‌ای طیف وایرلس (CAPsMAN و اسکن فرکانس)، 802.1X و آموزش کاربران که به هر SSID وصل نشوند.', say: 'DHCP جعلی = ترافیک به سمت مهاجم.', cmd: 'ip dhcp snooping\nip dhcp snooping vlan 10\nip dhcp snooping trust', hop: ['sw', 'sw2'] },
    { title: 'جمع‌بندی دفاع لایه ۲', text: 'چک‌لیست: پورت‌های کاربر access + nonegotiate + port-security + BPDU Guard + PortFast؛ DHCP Snooping و DAI؛ VLAN 1 را جابه‌جا کنید و Native VLAN را عوض کنید؛ پورت‌های بی‌استفاده را shutdown کنید؛ MAC Address Table را با show mac address-table و ARP را پایش کنید. با این‌ها بیشتر حمله‌های لایه ۲ بسته می‌شود.', say: 'چک‌لیست لایه ۲ را کامل کن.', cmd: 'show spanning-tree summary\nshow port-security\nshow ip dhcp snooping', hop: ['sw', 'sw2'] }
  ],
  quiz: [{ q: 'Double Tagging در کدام حمله استفاده می‌شود؟', options: ['VLAN Hopping', 'SYN Flood', 'ARP Spoofing'], answer: 0, why: 'مهاجم بسته را با دو تگ VLAN می‌فرستد تا به VLAN دیگری برسد.' }] }
];
