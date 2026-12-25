// ماموریت‌های تازه‌ی سیسکو (CCNP/CCNA پیشرفته) — سفارش ۲۶۱ به بعد
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const W0 = { nodes: [], links: [] };
const cs = (prompt, goal, hint, expect, say, win = W0, wrong) => ({ prompt, goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });

module.exports = [
{ order: 261, slug: 'ccnp-ospf-nssa-config', icon: '🧩', title: 'CCNP: ناحیه‌ی NSSA و Stub در OSPF',
  story: 'شعبه‌ی شما باید مسیر پیش‌فرض بگیرد ولی اجازه‌ی وارد کردن مسیرهای خارجی از اینترنت را هم دارد. NSSA می‌سازید.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 150), N('r2', 'R2', 'router', 480, 150)], links: [['r1', 'r2']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'پروسه‌ی OSPF شماره ۱ را بسازید.', 'router ospf 1', '^router ospf 1$', 'OSPF روشن شد.'),
    cs('R1(config-router)#', 'ناحیه‌ی ۲ را NSSA کنید.', 'area 2 nssa', '^area 2 nssa$', 'ناحیه‌ی ۲ حالا NSSA است.'),
    cs('R1(config-router)#', 'مسیر پیش‌فرض را در NSSA توزیع کنید.', 'area 2 nssa default-information-originate', 'area 2 nssa default-information-originate', 'مسیر پیش‌فرض اعلام شد.'),
    cs('R1(config-router)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'وضعیت همسایه‌های OSPF را ببینید.', 'show ip ospf neighbor', 'show ip ospf neighbor', 'همسایه‌ها را می‌بینیم.'),
    cs('R1#', 'نوع ناحیه‌ها را ببینید.', 'show ip ospf', 'show ip ospf$', 'ناحیه‌ی NSSA در خروجی دیده می‌شود. 🧩')
  ] },

{ order: 262, slug: 'ccnp-eigrp-config', icon: '🐘', title: 'CCNP: پیکربندی EIGRP با AS و Network',
  story: 'دو روتر EIGRP باید همسایه شوند و یک شبکه را advertise کنند.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 150), N('r2', 'R2', 'router', 480, 150)], links: [['r1', 'r2']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'EIGRP با شماره‌ی AS 100 را بسازید.', 'router eigrp 100', '^router eigrp 100$', 'EIGRP روشن شد.'),
    cs('R1(config-router)#', 'شبکه‌ی 10.1.1.0 را advertise کنید.', 'network 10.1.1.0 0.0.0.255', 'network 10\\.1\\.1\\.0 0\\.0\\.0\\.255', 'شبکه اعلام شد.'),
    cs('R1(config-router)#', 'خودکار خلاصه‌سازی را خاموش کنید.', 'no auto-summary', '^no auto-summary$', 'خلاصه‌سازی خودکار خاموش شد.'),
    cs('R1(config-router)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'همسایه‌های EIGRP را ببینید.', 'show ip eigrp neighbors', 'show ip eigrp neighbors', 'همسایه‌ها را می‌بینیم.'),
    cs('R1#', 'جدول مسیرها را ببینید.', 'show ip route eigrp', 'show ip route eigrp', 'مسیرهای EIGRP با D مشخص‌اند. 🐘')
  ] },

{ order: 263, slug: 'ccnp-bgp-communities-config', icon: '🏷️', title: 'CCNP: BGP Communities و Route-Map',
  story: 'می‌خواهید مسیرهای ورودی را با community برچسب بزنید تا سیاست‌گذاری بعدی راحت شود.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 150), N('r2', 'R2', 'router', 480, 150)], links: [['r1', 'r2']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'Route-map با نام SET-CM بسازید.', 'route-map SET-CM permit 10', 'route-map SET-CM permit 10', 'route-map ساخته شد.'),
    cs('R1(config-route-map)#', 'community 100:1 را به مسیرها بچسبانید.', 'set community 100:1', 'set community 100:1', 'برچسب community تنظیم شد.'),
    cs('R1(config-route-map)#', 'از route-map خارج شوید.', 'exit', '^exit$', 'برگشتیم.'),
    cs('R1(config)#', 'وارد پروسه‌ی BGP شوید.', 'router bgp 65001', '^router bgp 65001$', 'BGP روشن شد.'),
    cs('R1(config-router)#', 'همسایه‌ی 10.1.1.2 را در AS 65002 تعریف کنید.', 'neighbor 10.1.1.2 remote-as 65002', 'neighbor 10\\.1\\.1\\.2 remote-as 65002', 'همسایه تعریف شد.'),
    cs('R1(config-router)#', 'ارسال community را به همسایه فعال کنید.', 'neighbor 10.1.1.2 send-community', 'neighbor 10\\.1\\.1\\.2 send-community', 'community فرستاده می‌شود.'),
    cs('R1(config-router)#', 'route-map را روی مسیرهای ورودی اعمال کنید.', 'neighbor 10.1.1.2 route-map SET-CM in', 'neighbor 10\\.1\\.1\\.2 route-map SET-CM in', 'سیاست اعمال شد.'),
    cs('R1(config-router)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'خلاصه‌ی BGP را ببینید.', 'show ip bgp summary', 'show ip bgp summary', 'وضعیت همسایه‌ها را می‌بینیم. 🏷️')
  ] },

{ order: 264, slug: 'ccnp-vrf-lite-config', icon: '🗂️', title: 'CCNP: VRF-Lite و جداسازی مسیرها',
  story: 'یک روتر باید دو مشتری را با جدول مسیر مستقل سرویس بدهد. VRF-Lite می‌سازید و اینترفیس را به آن می‌چسبانید.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 150), N('c1', 'مشتری A', 'pc', 480, 90), N('c2', 'مشتری B', 'pc', 480, 220)], links: [['r1', 'c1'], ['r1', 'c2']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'VRF با نام CUST-A بسازید.', 'ip vrf CUST-A', 'ip vrf CUST-A', 'VRF ساخته شد.'),
    cs('R1(config-vrf)#', 'RD را 100:1 بگذارید.', 'rd 100:1', 'rd 100:1', 'شناسه‌ی مسیر تنظیم شد.'),
    cs('R1(config-vrf)#', 'از VRF خارج شوید.', 'exit', '^exit$', 'برگشتیم.'),
    cs('R1(config)#', 'وارد اینترفیس مشتری شوید.', 'interface GigabitEthernet0/1', 'interface gig(?:abitethernet)?0/1', 'اینترفیس را تنظیم می‌کنیم.'),
    cs('R1(config-if)#', 'اینترفیس را به VRF بچسبانید.', 'ip vrf forwarding CUST-A', 'ip vrf forwarding CUST-A', 'اینترفیس در VRF قرار گرفت.'),
    cs('R1(config-if)#', 'آدرس IP اینترفیس را بگذارید.', 'ip address 10.1.1.1 255.255.255.0', 'ip address 10\\.1\\.1\\.1 255\\.255\\.255\\.0', 'آدرس تنظیم شد.', { nodes: ['c1'], links: [['r1', 'c1']] }),
    cs('R1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'جدول مسیر VRF را ببینید.', 'show ip route vrf CUST-A', 'show ip route vrf CUST-A', 'جدول مسیر مستقل مشتری را می‌بینیم. 🗂️')
  ] },

{ order: 265, slug: 'ccnp-bfd-config', icon: '⚡', title: 'CCNP: BFD برای تشخیص سریع خرابی',
  story: 'OSPF و BFD را وصل می‌کنید تا خرابی لینک در کسری از ثانیه دیده شود، نه در چند ثانیه.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 150), N('r2', 'R2', 'router', 480, 150)], links: [['r1', 'r2']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'وارد اینترفیس رو به همسایه شوید.', 'interface GigabitEthernet0/0', 'interface gig(?:abitethernet)?0/0', 'اینترفیس را تنظیم می‌کنیم.'),
    cs('R1(config-if)#', 'BFD را روی اینترفیس فعال کنید.', 'bfd interval 50 min_rx 50 multiplier 3', 'bfd interval 50 min_rx 50 multiplier 3', 'زمان‌بندی BFD تنظیم شد.'),
    cs('R1(config-if)#', 'از اینترفیس خارج شوید.', 'exit', '^exit$', 'برگشتیم.'),
    cs('R1(config)#', 'وارد OSPF شوید.', 'router ospf 1', '^router ospf 1$', 'OSPF روشن شد.'),
    cs('R1(config-router)#', 'BFD را برای OSPF فعال کنید.', 'bfd all-interfaces', 'bfd all-interfaces', 'OSPF از BFD استفاده می‌کند.'),
    cs('R1(config-router)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'همسایه‌های BFD را ببینید.', 'show bfd neighbors', 'show bfd neighbors', 'همسایه‌ی BFD بالا آمد. ⚡')
  ] },

{ order: 266, slug: 'ccna-ipv6-slaac-config', icon: '🔢', title: 'CCNA: IPv6 SLAAC و Router Advertisement',
  story: 'می‌خواهید روتر آدرس IPv6 را خودکار به کلاینت‌ها اعلام کند. Router Advertisement را روشن می‌کنید.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 150), N('pc', 'PC', 'pc', 480, 150)], links: [['r1', 'pc']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'مسیریابی IPv6 را فعال کنید.', 'ipv6 unicast-routing', '^ipv6 unicast-routing$', 'روتر به روتر IPv6 تبدیل شد.'),
    cs('R1(config)#', 'وارد اینترفیس LAN شوید.', 'interface GigabitEthernet0/0', 'interface gig(?:abitethernet)?0/0', 'اینترفیس LAN.'),
    cs('R1(config-if)#', 'آدرس IPv6 را تنظیم کنید.', 'ipv6 address 2001:db8:1::1/64', 'ipv6 address 2001:db8:1::1/64', 'آدرس IPv6 تنظیم شد.'),
    cs('R1(config-if)#', 'Router Advertisement را فعال کنید.', 'ipv6 nd ra-interval 30', 'ipv6 nd ra-interval 30', 'RA هر ۳۰ ثانیه فرستاده می‌شود.', { nodes: ['pc'], links: [['r1', 'pc']] }),
    cs('R1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'وضعیت IPv6 اینترفیس را ببینید.', 'show ipv6 interface brief', 'show ipv6 interface brief', 'کلاینت‌ها آدرس خودکار گرفتند. 🔢')
  ] },

{ order: 267, slug: 'ccna-hsrp-config', icon: '♊', title: 'CCNA: HSRP برای دروازه‌ی پیش‌فرض پشتیبان',
  story: 'دو روتر باید یک IP مجازی مشترک داشته باشند تا اگر یکی رفت، دروازه‌ی پیش‌فرض عوض نشود.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 120), N('r2', 'R2', 'router', 200, 230), N('pc', 'PC', 'pc', 480, 175)], links: [['r1', 'pc'], ['r2', 'pc']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'وارد اینترفیس LAN شوید.', 'interface GigabitEthernet0/0', 'interface gig(?:abitethernet)?0/0', 'اینترفیس LAN.'),
    cs('R1(config-if)#', 'گروه HSRP شماره ۱ را بسازید.', 'standby 1 ip 192.168.1.1', 'standby 1 ip 192\\.168\\.1\\.1', 'IP مجازی HSRP تنظیم شد.'),
    cs('R1(config-if)#', 'اولویت را ۱۱۰ بگذارید.', 'standby 1 priority 110', 'standby 1 priority 110', 'این روتر Active می‌شود.'),
    cs('R1(config-if)#', 'Preempt را فعال کنید.', 'standby 1 preempt', 'standby 1 preempt', 'روتر با اولویت بالاتر برمی‌گردد.', { nodes: ['pc'], links: [['r1', 'pc']] }),
    cs('R1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'وضعیت HSRP را ببینید.', 'show standby brief', 'show standby brief', 'R1 فعال و R2 آماده‌به‌کار است. ♊')
  ] },

{ order: 268, slug: 'ccna-dhcp-relay-config', icon: '📨', title: 'CCNA: DHCP Relay و ip helper-address',
  story: 'کلاینت‌ها در یک VLAN دیگر هستند و DHCP سرور در شبکه‌ی مرکزی. Relay می‌گذارید.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 150), N('srv', 'DHCP Server', 'router', 480, 150)], links: [['r1', 'srv']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'وارد اینترفیس کلاینت‌ها شوید.', 'interface GigabitEthernet0/0', 'interface gig(?:abitethernet)?0/0', 'اینترفیس کلاینت‌ها.'),
    cs('R1(config-if)#', 'آدرس DHCP سرور را helper کنید.', 'ip helper-address 10.10.10.10', 'ip helper-address 10\\.10\\.10\\.10', 'درخواست‌های DHCP به سرور فرستاده می‌شوند.', { nodes: ['srv'], links: [['r1', 'srv']] }),
    cs('R1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'پیکربندی اینترفیس را ببینید.', 'show ip interface brief', 'show ip interface brief', 'helper روی اینترفیس فعال است. 📨')
  ] },

{ order: 269, slug: 'ccna-snmp-config', icon: '📈', title: 'CCNA: SNMP برای پایش',
  story: 'یک سرور مانیتورینگ می‌خواهد وضعیت روتر را با SNMP بخواند. جامعه‌ی SNMP و trap را تنظیم می‌کنید.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('r1', 'R1', 'router', 200, 150), N('nms', 'سرور مانیتورینگ', 'router', 480, 150)], links: [['r1', 'nms']], start: { nodes: ['r1'], links: [] },
  steps: [
    cs('R1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('R1(config)#', 'جامعه‌ی SNMP با نام MONITOR و دسترسی read-only بسازید.', 'snmp-server community MONITOR RO', 'snmp-server community MONITOR RO', 'SNMP فعال شد.'),
    cs('R1(config)#', 'آدرس سرور trap را تنظیم کنید.', 'snmp-server host 10.10.10.20 version 2c MONITOR', 'snmp-server host 10\\.10\\.10\\.20 version 2c MONITOR', 'trap به سرور فرستاده می‌شود.', { nodes: ['nms'], links: [['r1', 'nms']] }),
    cs('R1(config)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('R1#', 'پیکربندی SNMP را ببینید.', 'show snmp', 'show snmp', 'SNMP آماده‌ی پایش است. 📈')
  ] },

{ order: 270, slug: 'ccnp-bgp-route-reflector', icon: '🪞', title: 'CCNP: Route Reflector در iBGP',
  story: 'چند iBGP Peer دارید و نمی‌خواهید همه با همه peer شوند. یک Route Reflector می‌سازید.',
  prompt: 'R1#', vendor: 'cisco',
  nodes: [N('rr', 'RR', 'router', 330, 90), N('c1', 'Client1', 'router', 200, 240), N('c2', 'Client2', 'router', 470, 240)], links: [['rr', 'c1'], ['rr', 'c2']], start: { nodes: ['rr'], links: [] },
  steps: [
    cs('RR#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    cs('RR(config)#', 'وارد BGP با AS 65001 شوید.', 'router bgp 65001', '^router bgp 65001$', 'BGP روشن شد.'),
    cs('RR(config-router)#', 'کلاینت اول را تعریف کنید.', 'neighbor 10.0.0.2 remote-as 65001', 'neighbor 10\\.0\\.0\\.2 remote-as 65001', 'کلاینت اول اضافه شد.'),
    cs('RR(config-router)#', 'کلاینت اول را به‌عنوان reflector client بچسبانید.', 'neighbor 10.0.0.2 route-reflector-client', 'neighbor 10\\.0\\.0\\.2 route-reflector-client', 'RRClient اول شد.', { nodes: ['c1'], links: [['rr', 'c1']] }),
    cs('RR(config-router)#', 'کلاینت دوم را تعریف کنید.', 'neighbor 10.0.0.3 remote-as 65001', 'neighbor 10\\.0\\.0\\.3 remote-as 65001', 'کلاینت دوم اضافه شد.'),
    cs('RR(config-router)#', 'کلاینت دوم را هم reflector client کنید.', 'neighbor 10.0.0.3 route-reflector-client', 'neighbor 10\\.0\\.0\\.3 route-reflector-client', 'RRClient دوم شد.', { nodes: ['c2'], links: [['rr', 'c2']] }),
    cs('RR(config-router)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    cs('RR#', 'خلاصه‌ی BGP را ببینید.', 'show ip bgp summary', 'show ip bgp summary', 'دو کلاینت RR دیده می‌شوند. 🪞')
  ] }
];
