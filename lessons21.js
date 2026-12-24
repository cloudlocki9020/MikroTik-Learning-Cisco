// ===== درس‌های تازه‌ی CCNA (بخش ۲۳ به بعد) =====
const R = (id, label, x, y, type) => ({ id, label, x, y, type: type || 'router' });
const P = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const CL = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 167, slug: 'ccna-etherchannel-lacp', title: 'CCNA: تجمیع لینک با EtherChannel و LACP', level: 'CCNA · بخش ۲۳',
  summary: 'ساخت EtherChannel با LACP، تفاوت active/passive و بررسی وضعیت با show etherchannel.',
  scene: { nodes: [R('sw1', 'SW1', 180, 150), R('sw2', 'SW2', 420, 150)], links: [['sw1', 'sw2']] },
  steps: [
    { title: 'چرا EtherChannel', text: 'اگر دو کابل بین دو سوئیچ بیندازید و STP را روشن بگذارید، STP یکی را Blocked می‌کند و پهنای باند اضافه به دست نمی‌آید. EtherChannel چند پورت فیزیکی را در یک پورت منطقی (Port-channel) جمع می‌کند تا STP آن را یک لینک ببیند و پهنای باند دو برابر شود.', say: 'چند کابل، یک لینک منطقی.', cmd: 'interface range FastEthernet0/1 - 2\nchannel-group 1 mode active\nchannel-protocol lacp', hop: ['sw1', 'sw2'] },
    { title: 'LACP و PAgP', text: 'LACP استاندارد IEEE 802.3ad است و با دستگاه‌های غیرسیسکو هم کار می‌کند؛ حالت‌هایش active (پیشنهاد می‌دهد) و passive (فقط جواب می‌دهد) است. PAgP اختصاصی سیسکو است با حالت‌های desirable و auto. دو سر باید هم‌خانواده باشند: یا هر دو LACP یا هر دو PAgP.', say: 'هر دو سر باید LACP باشند.', cmd: 'interface range FastEthernet0/1 - 2\nchannel-group 1 mode passive\nshow etherchannel summary', hop: ['sw1', 'sw2'] },
    { title: 'تنظیمات پورت عضو', text: 'همه‌ی پورت‌های عضو باید تنظیمات یکسان داشته باشند (speed، duplex، VLAN، trunk). اگر یک پورت access و دیگری trunk باشد، EtherChannel تشکیل نمی‌شود. بعد از تشکیل، تنظیمات را روی خود Port-channel اعمال کنید نه روی پورت‌های فیزیکی.', say: 'پورت‌های عضو باید هم‌شکل باشند.', cmd: 'interface Port-channel 1\nswitchport mode trunk\nshow etherchannel summary\nshow spanning-tree', hop: ['sw1', 'sw2'] }
  ],
  quiz: [{ q: 'کدام حالت LACP پیشنهاد می‌دهد و منتظر جواب نمی‌ماند؟', options: ['active', 'passive', 'auto'], answer: 0, why: 'passive فقط جواب می‌دهد و auto متعلق به PAgP است.' }] },

{ title: 'CCNA: DHCP Snooping و ARP Inspection', slug: 'ccna-dhcp-snooping', order: 168, level: 'CCNA · بخش ۲۴',
  summary: 'جلوگیری از DHCP جعلی با DHCP Snooping، تعیین پورت‌های trusted و فعال‌سازی Dynamic ARP Inspection.',
  scene: { nodes: [P('u', 'کاربر', 90, 80), P('a', 'مهاجم', 90, 240), R('sw', 'SW1', 340, 160), R('r', 'سرور DHCP', 580, 160)], links: [['u', 'sw'], ['a', 'sw'], ['sw', 'r']] },
  steps: [
    { title: 'چرا DHCP Snooping', text: 'اگر کسی یک سرور DHCP جعلی به شبکه وصل کند، کلاینت‌ها از آن آدرس می‌گیرند و ترافیکشان از مسیر مهاجم می‌گذرد. DHCP Snooping روی سوئیچ، پیام‌های DHCP را می‌شناسد و فقط اجازه می‌دهد پورت trusted (رو به سرور واقعی) پیام Offer و ACK بدهد؛ پورت‌های untrusted رو به کاربر فقط می‌توانند Discover بفرستند.', say: 'فقط پورت سرور اجازه‌ی Offer دارد.', cmd: 'ip dhcp snooping\nip dhcp snooping vlan 10\ninterface FastEthernet0/24\nip dhcp snooping trust', hop: ['sw', 'r'] },
    { title: 'جدول Snooping و DAI', text: 'سوئیچ جدولی از MAC و IP و پورت و VLAN کلاینت‌ها می‌سازد (binding table). Dynamic ARP Inspection از همین جدول استفاده می‌کند و هر ARP که با آن نخواند را دور می‌ریزد — یعنی ARP Spoofing هم مسدود می‌شود. DAI هم به پورت‌های trusted نیاز دارد.', say: 'ARP جعلی با جدول Snooping باطل می‌شود.', cmd: 'ip arp inspection vlan 10\ninterface FastEthernet0/24\nip arp inspection trust\nip dhcp snooping information option allow-untrusted', hop: ['sw', 'u'] },
    { title: 'بررسی', text: 'با show ip dhcp snooping ببینید Snooping روی کدام VLAN فعال است و کدام پورت trusted است. با show ip dhcp snooping binding جدول را ببینید و با show ip arp inspection statistics شمارنده‌ی بسته‌های رد شده را بررسی کنید. اگر کلاینت‌ها IP نمی‌گیرند، احتمالاً پورت سرور trusted نیست.', say: 'جدول binding را نگاه کن.', cmd: 'show ip dhcp snooping\nshow ip dhcp snooping binding\nshow ip arp inspection statistics', hop: ['sw', 'a'] }
  ],
  quiz: [{ q: 'کدام پورت باید در DHCP Snooping به‌عنوان trusted تنظیم شود؟', options: ['پورت رو به سرور واقعی DHCP', 'پورت رو به کاربر', 'همه‌ی پورت‌ها'], answer: 0, why: 'پورت کاربر نباید بتواند پیام Offer بفرستد.' }] },

{ order: 169, slug: 'ccna-ipv6-slaac', title: 'CCNA: IPv6 و SLAAC و ND', level: 'CCNA · بخش ۲۵',
  summary: 'آدرس‌دهی IPv6، SLAAC بدون DHCP، Router Advertisement و بررسی با show ipv6.',
  scene: { nodes: [P('l', 'LAN', 90, 150), R('r', 'R1', 330, 150), CL('w', 'اینترنت', 580, 150)], links: [['l', 'r'], ['r', 'w']] },
  steps: [
    { title: 'آدرس‌دهی IPv6', text: 'IPv6 آدرس ۱۲۸ بیتی است و با دو نقطه‌دو‌نقطه کوتاه نوشته می‌شود. سه نوع آدرس داریم: unicast (2001:db8::/32 برای مستندات)، link-local (fe80::/10 که خودکار روی هر اینترفیس ساخته می‌شود) و multicast (ff00::/8). در سیسکو آدرس‌دهی با ipv6 unicast-routing شروع می‌شود.', say: 'fe80 خودش ساخته می‌شود.', cmd: 'ipv6 unicast-routing\ninterface GigabitEthernet0/0\nipv6 address 2001:db8:1::1/64\nipv6 address fe80::1 link-local', hop: ['r', 'l'] },
    { title: 'SLAAC', text: 'در IPv6 لازم نیست حتماً DHCP داشته باشیم: SLAAC با Router Advertisement کار می‌کند. روتر با nd ra or snoop یا به‌صورت پیش‌فرض RA می‌فرستد و کلاینت خودش با prefix و MAC آدرس می‌سازد. کلاینت‌ها gateway را از RA یاد می‌گیرند. با ipv6 nd other-config-flag می‌شود گفت DNS را از DHCPv6 بگیر.', say: 'بدون DHCP هم آدرس می‌گیرد.', cmd: 'interface GigabitEthernet0/0\nipv6 nd ra-interval 30\nipv6 nd prefix 2001:db8:1::/64 2592000 604800\nshow ipv6 interface brief', hop: ['r', 'l'] },
    { title: 'بررسی', text: 'با show ipv6 interface brief آدرس‌ها و وضعیت هر اینترفیس را ببینید. با show ipv6 neighbors جدول ND (همسایه‌های IPv6) را ببینید — معادل ARP در IPv4 است. با show ipv6 route مسیرهای IPv6 و با ping ipv6 آدرس، اتصال را تست کنید.', say: 'ND جدول همسایه‌هاست.', cmd: 'show ipv6 interface brief\nshow ipv6 neighbors\nshow ipv6 route', hop: ['l', 'r'] }
  ],
  quiz: [{ q: 'در SLAAC، کلاینت آدرس خود را از چه چیزی می‌سازد؟', options: ['prefix اعلام‌شده در Router Advertisement و MAC خودش', 'آدرس سرور DHCP', 'آدرس gateway'], answer: 0, why: 'به همین دلیل به آن پیکربندی بدون سرور می‌گویند.' }] },

{ order: 170, slug: 'ccna-syslog-ntp', title: 'CCNA: Syslog و NTP برای ثبت و زمان', level: 'CCNA · بخش ۲۶',
  summary: 'فرستادن لاگ به سرور Syslog، تنظیم NTP و بررسی ساعت و پیام‌ها.',
  scene: { nodes: [R('r', 'R1', 200, 150), R('s', 'سرور Syslog/NTP', 450, 150)], links: [['r', 's']] },
  steps: [
    { title: 'Syslog', text: 'روتر لاگ‌هایش را می‌تواند به یک سرور Syslog بفرستد تا بعداً بررسی شوند. با logging host آدرس سرور و با logging trap سطح پیام‌های ارسالی را تعیین می‌کنید. سطح‌ها از ۰ (emergencies) تا ۷ (debugging) هستند؛ logging trap 6 یعنی informational و پایین‌تر. ساعت روتر هم باید درست باشد وگرنه زمان لاگ‌ها بی‌معنی است.', say: 'لاگ‌ها را به سرور بفرست.', cmd: 'logging host 10.0.0.50\nlogging trap informational\nlogging buffered 8192\nshow logging', hop: ['r', 's'] },
    { title: 'NTP', text: 'NTP ساعت روتر را با یک منبع زمان هم‌زمان می‌کند. روتر می‌تواند client باشد (ntp server) یا master برای بقیه (ntp master). با ntp authentication-key می‌شود احراز هویت کرد. بدون NTP، لاگ‌ها و گواهی‌ها و همگام‌سازی زمان بی‌اعتبار می‌شوند.', say: 'ساعت درست، لاگ درست.', cmd: 'ntp server 10.0.0.50 prefer\nntp authentication-key 1 md5 NTPKEY\nntp trusted-key 1\nclock timezone tehran +3 30', hop: ['r', 's'] },
    { title: 'بررسی', text: 'با show ntp status ببینید ساعت هم‌زمان شده یا نه (stratum و reference clock). با show clock زمان فعلی و با show logging پیام‌های ثبت‌شده را ببینید. با terminal monitor می‌توانید پیام‌های لاگ را روی صفحه ببینید؛ با no logging console جلوی پر شدن صفحه از پیام‌ها را بگیرید.', say: 'stratum چند است؟', cmd: 'show ntp status\nshow clock detail\nshow logging', hop: ['r', 's'] }
  ],
  quiz: [{ q: 'کدام سطح logging trap بیشترین حجم پیام را می‌فرستد؟', options: ['debugging (۷)', 'emergencies (۰)', 'alerts (۱)'], answer: 0, why: 'عدد بزرگ‌تر یعنی پیام‌های کم‌اهمیت‌تر و بیشتر.' }] },

{ order: 171, slug: 'ccna-snmp-netflow', title: 'CCNA: SNMP و NetFlow برای پایش شبکه', level: 'CCNA · بخش ۲۷',
  summary: 'پیکربندی SNMPv3، بررسی با snmpwalk و فعال‌سازی NetFlow روی اینترفیس.',
  scene: { nodes: [R('r', 'R1', 200, 150), R('n', 'سرور مدیریت', 450, 150), P('l', 'LAN', 90, 150)], links: [['l', 'r'], ['r', 'n']] },
  steps: [
    { title: 'SNMP', text: 'SNMP برای خواندن (polling) و هشدار (trap) از دستگاه‌های شبکه استفاده می‌شود. نسخه‌ی ۱ و ۲c با community string کار می‌کنند که امن نیست؛ نسخه‌ی ۳ با نام کاربری و احراز هویت و رمزنگاری امن است. برای خواندن وضعیت از سرور مدیریت، SNMPv3 توصیه‌ی همیشگی است.', say: 'v3 امن است، v2c نه.', cmd: 'snmp-server group MON v3 priv\nsnmp-server user admin MON v3 auth sha AuthPass1 priv aes 128 PrivPass1\nsnmp-server host 10.0.0.50 version 3 priv admin\nsnmp-server enable traps', hop: ['r', 'n'] },
    { title: 'NetFlow', text: 'NetFlow آمار جریان‌های ترافیک را جمع می‌کند: منبع، مقصد، پورت، تعداد بایت. با آن می‌فهمید چه کسی پهنای باند را مصرف می‌کند. با ip flow ingress روی اینترفیس فعال و با ip flow-export destination به سرور collector فرستاده می‌شود. NetFlow روی Cisco IOS نیازمند دستور ip flow-cache timeout و نسخه‌ی ۹ است.', say: 'چه کسی پهنای باند می‌خورد؟', cmd: 'interface GigabitEthernet0/0\nip flow ingress\nip flow egress\nip flow-export version 9\nip flow-export destination 10.0.0.50 9996', hop: ['r', 'l'] },
    { title: 'بررسی', text: 'با show snmp ببینید SNMP فعال است و با show snmp user نام کاربری و سطح امنیت را چک کنید. برای NetFlow از show ip cache flow یا show ip flow export استفاده کنید. با show ip flow interface ببینید روی کدام اینترفیس‌ها فعال است.', say: 'کدام اینترفیس NetFlow دارد؟', cmd: 'show snmp\nshow snmp user\nshow ip cache flow\nshow ip flow interface', hop: ['r', 'n'] }
  ],
  quiz: [{ q: 'کدام نسخه‌ی SNMP احراز هویت و رمزنگاری دارد؟', options: ['SNMPv3', 'SNMPv2c', 'SNMPv1'], answer: 0, why: 'نسخه‌های ۱ و ۲c فقط community string دارند.' }] },

{ order: 172, slug: 'ccna-aaa-tacacs', title: 'CCNA: AAA با TACACS+ و RADIUS', level: 'CCNA · بخش ۲۸',
  summary: 'پیکربندی AAA برای احراز هویت ورود، مقایسه‌ی TACACS+ و RADIUS و بررسی با show aaa.',
  scene: { nodes: [R('r', 'R1', 200, 150), R('s', 'سرور AAA', 450, 150), P('a', 'مدیر', 90, 150)], links: [['a', 'r'], ['r', 's']] },
  steps: [
    { title: 'AAA چیست', text: 'AAA سه کار را جدا می‌کند: Authentication (کیستی؟)، Authorization (چه کاری مجاز است؟) و Accounting (چه کرد؟). با aaa new-model این قابلیت روشن می‌شود. مزیتش این است که کاربران روی یک سرور مرکزی مدیریت می‌شوند نه روی هر روتر، و لاگ فعالیت‌ها ثبت می‌شود.', say: 'کیستی، چه کاری، چه کرد.', cmd: 'aaa new-model\naaa authentication login default group tacacs+ local\naaa authorization exec default group tacacs+ local\naaa accounting exec default start-stop group tacacs+', hop: ['r', 's'] },
    { title: 'TACACS+ یا RADIUS', text: 'TACACS+ اختصاصی سیسکو است، TCP پورت ۴۹ و کل پیام را رمز می‌کند و AAA را کامل جدا می‌کند. RADIUS استاندارد باز است، UDP پورت ۱۸۱۲ (یا ۱۶۴۵) و فقط رمز را رمز می‌کند. برای مدیریت دستگاه‌های سیسکو TACACS+ رایج‌تر است و برای احراز هویت کاربران (مثل وایرلس) RADIUS.', say: 'TACACS+ برای مدیریت، RADIUS برای کاربران.', cmd: 'tacacs server AAA1\naddress ipv4 10.0.0.50\nkey Secret123\naaa group server tacacs+ TACACS-GRP\nserver name AAA1', hop: ['r', 's'] },
    { title: 'بررسی', text: 'با show aaa ببینید AAA فعال است و کدام متدها تنظیم شده. با show tacacs ببینید سرورهای TACACS+ تعریف‌شده و وضعیت اتصال. برای تست، با یک کاربر جدید از روی سرور AAA وارد شوید و در صورت قطعی سرور ببینید fallback به local کار می‌کند یا نه.', say: 'fallback به local کار می‌کند؟', cmd: 'show aaa\nshow tacacs\nshow running-config | include aaa', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'TACACS+ روی کدام پورت و پروتکل کار می‌کند؟', options: ['TCP 49', 'UDP 1812', 'TCP 22'], answer: 0, why: 'RADIUS روی UDP 1812 و 1645 است.' }] }
];
