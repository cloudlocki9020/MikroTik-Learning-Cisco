// ماموریت‌های تازه‌ی CCNA (بخش ۲۳ به بعد)
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const W0 = { nodes: [], links: [] };
const st = (prompt, goal, hint, expect, say, win = W0, wrong) => ({ prompt, goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });

module.exports = [
{ vendor: 'cisco', order: 208, slug: 'ccna-etherchannel-lacp', icon: '🔗', title: 'CCNA: EtherChannel با LACP', story: 'دو کابل بین دو سوئیچ دارید ولی STP یکی را می‌بندد. با EtherChannel هر دو را یک لینک منطقی می‌کنید.',
  prompt: 'SW1#',
  nodes: [N('sw1', 'SW1', 'router', 180, 150), N('sw2', 'SW2', 'router', 420, 150)],
  links: [['sw1', 'sw2']], start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'وارد هر دو پورت FastEthernet0/1 و 0/2 شوید.', 'interface range FastEthernet0/1 - 2', 'interface range fast(?:ethernet)?0/1 ?- ?2', 'دو پورت را با هم تنظیم می‌کنیم.'),
    st('SW1(config-if-range)#', 'هر دو پورت را در EtherChannel شماره ۱ با LACP فعال کنید.', 'channel-group 1 mode active', 'channel-group 1 mode active', 'LACP فعال شد و پیشنهاد می‌دهد.', { nodes: ['sw2'], links: [['sw1', 'sw2']] }, [w('mode passive', 'برای LACP فعال باید mode active باشد.')]),
    st('SW1(config-if-range)#', 'پروتکل کانال را LACP تعیین کنید.', 'channel-protocol lacp', 'channel-protocol lacp', 'پروتکل LACP قطعی شد.'),
    st('SW1(config-if-range)#', 'خلاصه‌ی EtherChannel را ببینید.', 'do show etherchannel summary', 'show etherchannel summary', 'پورت‌ها با پرچم P در یک کانال هستند. 🔗')
  ] },

{ vendor: 'cisco', order: 209, slug: 'ccna-etherchannel-trunk', icon: '🧵', title: 'CCNA: تنظیم Port-channel به‌صورت Trunk', story: 'بعد از تشکیل EtherChannel باید تنظیمات VLAN و trunk را روی خود Port-channel اعمال کنید نه پورت‌های فیزیکی.',
  prompt: 'SW1#',
  nodes: [N('sw1', 'SW1', 'router', 180, 150), N('sw2', 'SW2', 'router', 420, 150)],
  links: [['sw1', 'sw2']], start: { nodes: ['sw1', 'sw2'], links: [['sw1', 'sw2']] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'وارد اینترفیس منطقی Port-channel 1 شوید.', 'interface Port-channel 1', 'interface port-channel ?1', 'روی لینک منطقی هستیم.'),
    st('SW1(config-if)#', 'آن را trunk کنید.', 'switchport mode trunk', 'switchport mode trunk', 'Port-channel حالا trunk است.', W0, [w('mode access', 'لینک بین دو سوئیچ باید trunk باشد.')]),
    st('SW1(config-if)#', 'خلاصه‌ی EtherChannel را ببینید.', 'do show etherchannel summary', 'show etherchannel summary', 'همه‌ی پورت‌های عضو در یک کانال trunk هستند. 🧵'),
    st('SW1(config-if)#', 'وضعیت STP را ببینید؛ باید Port-channel را یک لینک ببیند.', 'do show spanning-tree', 'show spanning-tree', 'STP کانال را یک پورت می‌بیند، پس Blocked نمی‌شود.')
  ] },

{ vendor: 'cisco', order: 210, slug: 'ccna-dhcp-snooping-basic', icon: '🕵️', title: 'CCNA: فعال‌سازی DHCP Snooping', story: 'یک سرور DHCP جعلی روی شبکه ساخته شده. DHCP Snooping را فعال می‌کنید و پورت سرور واقعی را trusted می‌گذارید.',
  prompt: 'SW1#',
  nodes: [N('u', 'کاربر', 'pc', 90, 80), N('a', 'مهاجم', 'pc', 90, 240), N('sw', 'SW1', 'router', 340, 160), N('r', 'سرور DHCP', 'router', 580, 160)],
  links: [['u', 'sw'], ['a', 'sw'], ['sw', 'r']], start: { nodes: ['sw'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'DHCP Snooping را فعال کنید.', 'ip dhcp snooping', 'ip dhcp snooping', 'Snooping روی سوئیچ روشن شد.', W0, [w('no ip dhcp snooping', 'Snooping را روشن کنید نه خاموش.')]),
    st('SW1(config)#', 'Snooping را برای VLAN 10 فعال کنید.', 'ip dhcp snooping vlan 10', 'ip dhcp snooping vlan 10', 'فقط VLAN 10 تحت پایش است.'),
    st('SW1(config)#', 'وارد پورت رو به سرور واقعی شوید: FastEthernet0/24', 'interface FastEthernet0/24', 'interface fast(?:ethernet)?0/24', 'پورت سرور را انتخاب کردیم.'),
    st('SW1(config-if)#', 'این پورت را trusted کنید.', 'ip dhcp snooping trust', 'ip dhcp snooping trust', 'فقط این پورت می‌تواند پیام Offer بدهد.', { nodes: ['r'], links: [['sw', 'r']] }),
    st('SW1(config-if)#', 'وضعیت Snooping را ببینید.', 'do show ip dhcp snooping', 'show ip dhcp snooping', 'پورت سرور trusted و بقیه untrusted هستند. 🕵️')
  ] },

{ vendor: 'cisco', order: 211, slug: 'ccna-dai-arp-inspection', icon: '🛡️', title: 'CCNA: Dynamic ARP Inspection', story: 'حالا جلوی ARP Spoofing را می‌گیرید: DAI هر ARP را با جدول DHCP Snooping مقایسه می‌کند.',
  prompt: 'SW1#',
  nodes: [N('u', 'کاربر', 'pc', 90, 80), N('a', 'مهاجم', 'pc', 90, 240), N('sw', 'SW1', 'router', 340, 160), N('r', 'سرور DHCP', 'router', 580, 160)],
  links: [['u', 'sw'], ['a', 'sw'], ['sw', 'r']], start: { nodes: ['sw'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'ARP Inspection را برای VLAN 10 فعال کنید.', 'ip arp inspection vlan 10', 'ip arp inspection vlan 10', 'DAI روی VLAN 10 فعال شد.'),
    st('SW1(config)#', 'وارد پورت رو به سرور شوید: FastEthernet0/24', 'interface FastEthernet0/24', 'interface fast(?:ethernet)?0/24', 'پورت سرور را انتخاب کردیم.'),
    st('SW1(config-if)#', 'این پورت را برای ARP Inspection هم trusted کنید.', 'ip arp inspection trust', 'ip arp inspection trust', 'ARP سرور پذیرفته می‌شود.', { nodes: ['r'], links: [['sw', 'r']] }),
    st('SW1(config-if)#', 'آمار ARP Inspection را ببینید.', 'do show ip arp inspection statistics', 'show ip arp inspection statistics', 'ARPهای جعلی مهاجم دور ریخته می‌شوند. 🛡️')
  ] },

{ vendor: 'cisco', order: 212, slug: 'ccna-ipv6-addressing', icon: '🌐', title: 'CCNA: آدرس‌دهی IPv6 روی اینترفیس', story: 'می‌خواهید روتر شما IPv6 را مسیریابی کند. اول ipv6 unicast-routing و بعد آدرس روی اینترفیس.',
  prompt: 'R1#',
  nodes: [N('l', 'LAN', 'pc', 90, 150), N('r', 'R1', 'router', 330, 150), N('w', 'اینترنت', 'cloud', 580, 150)],
  links: [['l', 'r'], ['r', 'w']], start: { nodes: ['r'], links: [] },
  steps: [
    st('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('R1(config)#', 'مسیریابی IPv6 را فعال کنید.', 'ipv6 unicast-routing', 'ipv6 unicast-routing', 'روتر حالا IPv6 را مسیریابی می‌کند.', W0, [w('no ipv6 unicast-routing', 'مسیریابی IPv6 را روشن کنید.')]),
    st('R1(config)#', 'وارد اینترفیس GigabitEthernet0/0 شوید.', 'interface GigabitEthernet0/0', 'interface gigabit(?:ethernet)?0/0', 'روی اینترفیس LAN هستیم.'),
    st('R1(config-if)#', 'آدرس 2001:db8:1::1/64 را بدهید.', 'ipv6 address 2001:db8:1::1/64', 'ipv6 address 2001:db8:1::1/64', 'آدرس IPv6 روی اینترفیس نشست.', { nodes: ['l'], links: [['l', 'r']] }),
    st('R1(config-if)#', 'آدرس link-local را fe80::1 بگذارید.', 'ipv6 address fe80::1 link-local', 'ipv6 address fe80::1 link-local', 'link-local مشخص شد.'),
    st('R1(config-if)#', 'اینترفیس‌های IPv6 را ببینید.', 'do show ipv6 interface brief', 'show ipv6 interface brief', 'آدرس‌ها و وضعیت اینترفیس را می‌بینید. 🌐')
  ] },

{ vendor: 'cisco', order: 213, slug: 'ccna-ipv6-slaac-ra', icon: '📢', title: 'CCNA: اعلام prefix با Router Advertisement', story: 'کلاینت‌های IPv6 باید آدرس خودشان را با SLAAC بسازند. Router Advertisement را تنظیم می‌کنید.',
  prompt: 'R1#',
  nodes: [N('l', 'LAN', 'pc', 90, 150), N('r', 'R1', 'router', 330, 150)],
  links: [['l', 'r']], start: { nodes: ['r'], links: [] },
  steps: [
    st('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('R1(config)#', 'وارد اینترفیس GigabitEthernet0/0 شوید.', 'interface GigabitEthernet0/0', 'interface gigabit(?:ethernet)?0/0', 'روی اینترفیس LAN هستیم.'),
    st('R1(config-if)#', 'فاصله‌ی Router Advertisement را ۳۰ ثانیه بگذارید.', 'ipv6 nd ra-interval 30', 'ipv6 nd ra-interval 30', 'RA هر ۳۰ ثانیه فرستاده می‌شود.'),
    st('R1(config-if)#', 'prefix 2001:db8:1::/64 را با lifetime اعلام کنید.', 'ipv6 nd prefix 2001:db8:1::/64 2592000 604800', 'ipv6 nd prefix 2001:db8:1::/64', 'کلاینت‌ها این prefix را یاد می‌گیرند.', { nodes: ['l'], links: [['l', 'r']] }),
    st('R1(config-if)#', 'همسایه‌های IPv6 را ببینید.', 'do show ipv6 neighbors', 'show ipv6 neighbors', 'کلاینت‌ها با SLAAC آدرس گرفتند. 📢')
  ] },

{ vendor: 'cisco', order: 214, slug: 'ccna-syslog-server', icon: '📝', title: 'CCNA: فرستادن لاگ به سرور Syslog', story: 'برای اینکه لاگ‌های روتر از دست نروند، آن‌ها را به سرور Syslog می‌فرستید.',
  prompt: 'R1#',
  nodes: [N('r', 'R1', 'router', 200, 150), N('s', 'سرور Syslog', 'router', 450, 150)],
  links: [['r', 's']], start: { nodes: ['r'], links: [] },
  steps: [
    st('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('R1(config)#', 'سرور Syslog را 10.0.0.50 معرفی کنید.', 'logging host 10.0.0.50', 'logging host 10\\.0\\.0\\.50', 'لاگ‌ها به این سرور می‌روند.', { nodes: ['s'], links: [['r', 's']] }, [w('logging host (?!10\\.0\\.0\\.50)', 'آدرس سرور Syslog باید 10.0.0.50 باشد.')]),
    st('R1(config)#', 'سطح پیام‌های ارسالی را informational کنید.', 'logging trap informational', 'logging trap informational', 'پیام‌های سطح ۶ و بالاتر فرستاده می‌شوند.'),
    st('R1(config)#', 'بافر لاگ را 8192 بگذارید.', 'logging buffered 8192', 'logging buffered 8192', 'لاگ‌ها در حافظه‌ی روتر هم نگه داشته می‌شوند.'),
    st('R1(config)#', 'لاگ‌ها را ببینید.', 'do show logging', 'show logging', 'پیام‌های روتر در سرور ثبت می‌شوند. 📝')
  ] },

{ vendor: 'cisco', order: 215, slug: 'ccna-ntp-client', icon: '⏰', title: 'CCNA: همگام‌سازی زمان با NTP', story: 'ساعت روتر از سرور NTP هم‌زمان می‌شود تا زمان لاگ‌ها و گواهی‌ها درست باشد.',
  prompt: 'R1#',
  nodes: [N('r', 'R1', 'router', 200, 150), N('s', 'سرور NTP', 'router', 450, 150)],
  links: [['r', 's']], start: { nodes: ['r'], links: [] },
  steps: [
    st('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('R1(config)#', 'سرور NTP را 10.0.0.50 با prefer معرفی کنید.', 'ntp server 10.0.0.50 prefer', 'ntp server 10\\.0\\.0\\.50 prefer', 'این سرور منبع اصلی زمان است.', { nodes: ['s'], links: [['r', 's']] }, [w('ntp server (?!10\\.0\\.0\\.50)', 'آدرس سرور NTP باید 10.0.0.50 باشد.')]),
    st('R1(config)#', 'منطقه‌ی زمانی را تهران +3:30 تنظیم کنید.', 'clock timezone tehran +3 30', 'clock timezone tehran \\+3 30', 'ساعت محلی درست نمایش داده می‌شود.'),
    st('R1(config)#', 'وضعیت NTP را ببینید.', 'do show ntp status', 'show ntp status', 'stratum و reference clock همگام‌سازی را نشان می‌دهد. ⏰')
  ] },

{ vendor: 'cisco', order: 216, slug: 'ccna-snmp-v3-config', icon: '📡', title: 'CCNA: پیکربندی SNMPv3', story: 'برای پایش امن روتر با SNMP، نسخه‌ی ۳ را با کاربر و احراز هویت تنظیم می‌کنید.',
  prompt: 'R1#',
  nodes: [N('r', 'R1', 'router', 200, 150), N('n', 'سرور مدیریت', 'router', 450, 150)],
  links: [['r', 'n']], start: { nodes: ['r'], links: [] },
  steps: [
    st('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('R1(config)#', 'یک گروه SNMPv3 به نام MON با سطح priv بسازید.', 'snmp-server group MON v3 priv', 'snmp-server group MON v3 priv', 'گروه با رمزنگاری ساخته شد.'),
    st('R1(config)#', 'کاربر admin را با احراز هویت sha و رمزنگاری aes اضافه کنید.', 'snmp-server user admin MON v3 auth sha AuthPass1 priv aes 128 PrivPass1', 'snmp-server user admin MON v3', 'کاربر SNMPv3 آماده شد.', { nodes: ['n'], links: [['r', 'n']] }),
    st('R1(config)#', 'سرور مدیریت را به‌عنوان trap host معرفی کنید: 10.0.0.50', 'snmp-server host 10.0.0.50 version 3 priv admin', 'snmp-server host 10\\.0\\.0\\.50', 'هشدارها به سرور مدیریت می‌روند.'),
    st('R1(config)#', 'وضعیت SNMP را ببینید.', 'do show snmp user', 'show snmp user', 'کاربر و سطح امنیت آن را می‌بینید. 📡')
  ] },

{ vendor: 'cisco', order: 217, slug: 'ccna-netflow-export', icon: '📈', title: 'CCNA: جمع‌آوری آمار ترافیک با NetFlow', story: 'می‌خواهید بدانید پهنای باند را چه کسی مصرف می‌کند. NetFlow را روی اینترفیس فعال می‌کنید.',
  prompt: 'R1#',
  nodes: [N('l', 'LAN', 'pc', 90, 150), N('r', 'R1', 'router', 330, 150), N('c', 'Collector', 'router', 580, 150)],
  links: [['l', 'r'], ['r', 'c']], start: { nodes: ['r'], links: [] },
  steps: [
    st('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('R1(config)#', 'وارد اینترفیس GigabitEthernet0/0 شوید.', 'interface GigabitEthernet0/0', 'interface gigabit(?:ethernet)?0/0', 'روی اینترفیس LAN هستیم.'),
    st('R1(config-if)#', 'NetFlow ورودی را فعال کنید.', 'ip flow ingress', 'ip flow ingress', 'ترافیک ورودی شمرده می‌شود.', W0, [w('no ip flow', 'NetFlow را روشن کنید.')]),
    st('R1(config-if)#', 'نسخه‌ی export را ۹ بگذارید.', 'ip flow-export version 9', 'ip flow-export version 9', 'قالب نسخه‌ی ۹ با قابلیت‌های بیشتر انتخاب شد.'),
    st('R1(config-if)#', 'مقصد export را 10.0.0.50 پورت 9996 بگذارید.', 'ip flow-export destination 10.0.0.50 9996', 'ip flow-export destination 10\\.0\\.0\\.50 9996', 'جریان‌ها به Collector فرستاده می‌شوند.', { nodes: ['c'], links: [['r', 'c']] }),
    st('R1(config-if)#', 'وضعیت NetFlow را ببینید.', 'do show ip flow interface', 'show ip flow interface', 'آمار جریان‌ها در حال جمع‌آوری است. 📈')
  ] },

{ vendor: 'cisco', order: 218, slug: 'ccna-aaa-new-model', icon: '🔐', title: 'CCNA: فعال‌سازی AAA با fallback محلی', story: 'ورود به روتر باید از سرور AAA مرکزی انجام شود، ولی اگر سرور قطع بود باید با حساب محلی وارد شوید.',
  prompt: 'R1#',
  nodes: [N('a', 'مدیر', 'pc', 90, 150), N('r', 'R1', 'router', 330, 150), N('s', 'سرور AAA', 'router', 580, 150)],
  links: [['a', 'r'], ['r', 's']], start: { nodes: ['r'], links: [] },
  steps: [
    st('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('R1(config)#', 'AAA را فعال کنید.', 'aaa new-model', 'aaa new-model', 'قابلیت AAA روشن شد.', W0, [w('no aaa new-model', 'AAA را روشن کنید.')]),
    st('R1(config)#', 'احراز هویت ورود را روی tacacs+ با fallback به local بگذارید.', 'aaa authentication login default group tacacs+ local', 'aaa authentication login default group tacacs\\+ local', 'اگر سرور نبود، حساب محلی جواب می‌دهد.'),
    st('R1(config)#', 'اجازه‌ی exec را هم به همین شکل تنظیم کنید.', 'aaa authorization exec default group tacacs+ local', 'aaa authorization exec default group tacacs\\+ local', 'سطح دسترسی هم از AAA می‌آید.'),
    st('R1(config)#', 'یک سرور TACACS+ با آدرس 10.0.0.50 و کلید Secret123 تعریف کنید.', 'tacacs server AAA1', 'tacacs server AAA1', 'سرور TACACS+ ساخته شد.', { nodes: ['s'], links: [['r', 's']] }),
    st('R1(config)#', 'وضعیت AAA را ببینید.', 'do show aaa', 'show aaa', 'AAA فعال و متدها تنظیم شده‌اند. 🔐')
  ] }
];
