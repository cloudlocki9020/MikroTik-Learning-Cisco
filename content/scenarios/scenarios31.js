// ماموریت‌های تازه‌ی Cisco (آسان به سخت): CDP/LLDP، DHCP، port-security، HSRP، OSPF NSSA، BGP community
module.exports = [
  { vendor: 'cisco', order: 196, slug: 'ccna-cdp-neighbors', icon: '🔍', title: 'CCNA: کشف همسایه با CDP', prompt: 'R1#',
    story: 'روی سوئیچ نشسته‌اید و نمی‌دانید هر پورت به چه دستگاهی وصل است. CDP این را به شما می‌گوید.',
    nodes: [{ id: 'l', label: 'PC', type: 'pc', x: 90, y: 150 }, { id: 'sw', label: 'SW1', type: 'router', x: 330, y: 150 }, { id: 'r', label: 'R1', type: 'router', x: 570, y: 150 }],
    links: [['l', 'sw'], ['sw', 'r']],
    start: { nodes: ['sw'], links: [] },
    steps: [
    { prompt: 'R1#', goal: 'همسایه‌های CDP را ببینید.', hint: 'show cdp neighbors', expect: 'show cdp neighbors', say: 'هر پورت به چه دستگاهی وصل است؟ 🔍', win: { nodes: [], links: [] } },
    { prompt: 'R1#', goal: 'جزئیات کامل همسایه‌ها (آدرس IP و پلتفرم) را ببینید.', hint: 'show cdp neighbors detail', expect: 'show cdp neighbors detail', say: 'حالا IP همسایه‌ها را هم می‌بینید.', win: { nodes: ['l', 'r'], links: [['l', 'sw'], ['sw', 'r']] } },
    { prompt: 'R1#', goal: 'اینترفیس‌هایی که CDP روی آن‌ها فعال است را ببینید.', hint: 'show cdp interface', expect: 'show cdp interface', say: 'هر چند ثانیه CDP فرستاده می‌شود؟', win: { nodes: [], links: [] } },
    { prompt: 'R1(config)#', goal: 'CDP را روی پورت رو به کاربر خاموش کنید.', hint: 'no cdp enable', expect: 'no cdp enable', say: 'روی پورت مهمان و بیرونی، CDP را خاموش کنید.', win: { nodes: [], links: [] } }
    ] },

  { vendor: 'cisco', order: 197, slug: 'ccna-lldp-neighbors', icon: '📡', title: 'CCNA: LLDP و همسایه‌های غیرسیسکو', prompt: 'R1#',
    story: 'یک تلفن VoIP غیرسیسکو به سوئیچ وصل است و CDP آن را نمی‌بیند. LLDP را روشن می‌کنید.',
    nodes: [{ id: 'p', label: 'تلفن VoIP', type: 'pc', x: 90, y: 150 }, { id: 'sw', label: 'SW1', type: 'router', x: 330, y: 150 }],
    links: [['p', 'sw']],
    start: { nodes: ['sw'], links: [] },
    steps: [
    { prompt: 'R1(config)#', goal: 'LLDP را روی سوئیچ فعال کنید.', hint: 'lldp run', expect: 'lldp run', say: 'LLDP به‌صورت پیش‌فرض خاموش است.', win: { nodes: [], links: [] }, wrong: [{ re: 'no lldp', msg: 'LLDP را روشن کنید نه خاموش.' }] },
    { prompt: 'R1#', goal: 'همسایه‌های LLDP را ببینید.', hint: 'show lldp neighbors', expect: 'show lldp neighbors', say: 'تلفن VoIP حالا دیده می‌شود. 📡', win: { nodes: ['p'], links: [['p', 'sw']] } },
    { prompt: 'R1#', goal: 'جزئیات همسایه‌های LLDP را ببینید.', hint: 'show lldp neighbors detail', expect: 'show lldp neighbors detail', say: 'اطلاعات دستگاه غیرسیسکو هم کامل است.', win: { nodes: [], links: [] } }
    ] },

  { vendor: 'cisco', order: 198, slug: 'ccna-dhcp-pool', icon: '🎫', title: 'CCNA: ساخت DHCP Pool روی روتر', prompt: 'R1#',
    story: 'روتر باید به کلاینت‌های LAN آدرس بدهد. آدرس‌های ثابت را کنار می‌گذارید و استخر می‌سازید.',
    nodes: [{ id: 'l', label: 'LAN', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'R1', type: 'router', x: 330, y: 150 }, { id: 's', label: 'سرور', type: 'router', x: 570, y: 150 }],
    links: [['l', 'r'], ['r', 's']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { prompt: 'R1(config)#', goal: 'آدرس‌های 192.168.10.1 تا 192.168.10.10 را از استخر بیرون بگذارید.', hint: 'ip dhcp excluded-address 192.168.10.1 192.168.10.10', expect: 'ip dhcp excluded-address 192\\.168\\.10\\.1 192\\.168\\.10\\.10', say: 'آدرس‌های ثابت پخش نمی‌شوند.', win: { nodes: [], links: [] }, wrong: [{ re: 'excluded-address (?!192\\.168\\.10)', msg: 'محدوده باید 192.168.10.x باشد.' }] },
    { prompt: 'R1(config-dhcp)#', goal: 'یک pool به نام LAN بسازید.', hint: 'ip dhcp pool LAN', expect: 'ip dhcp pool LAN', say: 'استخر DHCP ساخته شد.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-dhcp)#', goal: 'شبکه‌ی 192.168.10.0/24 را در pool تعریف کنید.', hint: 'network 192.168.10.0 255.255.255.0', expect: 'network 192\\.168\\.10\\.0 255\\.255\\.255\\.0', say: 'محدوده‌ی آدرس‌ها مشخص شد.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-dhcp)#', goal: 'gateway پیش‌فرض را 192.168.10.1 بگذارید.', hint: 'default-router 192.168.10.1', expect: 'default-router 192\\.168\\.10\\.1', say: 'کلاینت‌ها gateway را می‌گیرند.', win: { nodes: ['l'], links: [['l', 'r']] } },
    { prompt: 'R1(config-dhcp)#', goal: 'DNS را 8.8.8.8 بگذارید.', hint: 'dns-server 8.8.8.8', expect: 'dns-server 8\\.8\\.8\\.8', say: 'DNS هم داده می‌شود.', win: { nodes: [], links: [] } },
    { prompt: 'R1#', goal: 'اجاره‌های DHCP را ببینید.', hint: 'show ip dhcp binding', expect: 'show ip dhcp binding', say: 'کلاینت‌ها آدرس گرفتند. 🎫', win: { nodes: [], links: [] } }
    ] },

  { vendor: 'cisco', order: 199, slug: 'ccna-dhcp-helper', icon: '📬', title: 'CCNA: DHCP Relay با ip helper-address', prompt: 'R1#',
    story: 'سرور DHCP در شبکه‌ی دیگری است و کلاینت‌ها آدرس نمی‌گیرند. با helper-address درخواست را به سرور می‌رسانید.',
    nodes: [{ id: 'l', label: 'LAN', type: 'pc', x: 90, y: 150 }, { id: 'r', label: 'R1', type: 'router', x: 330, y: 150 }, { id: 's', label: 'سرور DHCP', type: 'router', x: 570, y: 150 }],
    links: [['l', 'r'], ['r', 's']],
    start: { nodes: ['r'], links: [] },
    steps: [
    { prompt: 'R1(config-if)#', goal: 'وارد اینترفیس رو به LAN شوید: GigabitEthernet0/1', hint: 'interface GigabitEthernet0/1', expect: 'interface GigabitEthernet0/1', say: 'روی اینترفیس کلاینت‌ها هستیم.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-if)#', goal: 'helper-address را 10.0.0.10 بگذارید.', hint: 'ip helper-address 10.0.0.10', expect: 'ip helper-address 10\\.0\\.0\\.10', say: 'درخواست DHCP حالا unicast به سرور می‌رود.', win: { nodes: ['s'], links: [['r', 's']] }, wrong: [{ re: 'helper-address (?!10\\.0\\.0\\.10)', msg: 'آدرس سرور DHCP باید 10.0.0.10 باشد.' }] },
    { prompt: 'R1#', goal: 'وضعیت DHCP را ببینید.', hint: 'show ip dhcp binding', expect: 'show ip dhcp binding', say: 'کلاینت‌ها از سرور مرکزی آدرس می‌گیرند. 📬', win: { nodes: ['l'], links: [['l', 'r']] } }
    ] },

  { vendor: 'cisco', order: 200, slug: 'ccna-port-security-basic', icon: '🔒', title: 'CCNA: امنیت پورت با Port-Security', prompt: 'R1#',
    story: 'روی هر پورت سوئیچ باید فقط یک دستگاه وصل شود. port-security را فعال می‌کنید.',
    nodes: [{ id: 'a', label: 'PC-A', type: 'pc', x: 90, y: 80 }, { id: 'b', label: 'PC-B', type: 'pc', x: 90, y: 240 }, { id: 'sw', label: 'SW1', type: 'router', x: 340, y: 160 }],
    links: [['a', 'sw'], ['b', 'sw']],
    start: { nodes: ['sw'], links: [] },
    steps: [
    { prompt: 'R1(config-if)#', goal: 'وارد اینترفیس FastEthernet0/1 شوید.', hint: 'interface FastEthernet0/1', expect: 'interface FastEthernet0/1', say: 'روی پورت کاربر هستیم.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-if)#', goal: 'پورت را access کنید.', hint: 'switchport mode access', expect: 'switchport mode access', say: 'پورت access شد.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-if)#', goal: 'port-security را فعال کنید.', hint: 'switchport port-security', expect: 'switchport port-security', say: 'امنیت پورت روشن شد.', win: { nodes: [], links: [] }, wrong: [{ re: 'no switchport port-security', msg: 'port-security را روشن کنید.' }] },
    { prompt: 'R1(config-if)#', goal: 'حداکثر یک MAC روی پورت را تعیین کنید.', hint: 'switchport port-security maximum 1', expect: 'switchport port-security maximum 1', say: 'فقط یک دستگاه پذیرفته می‌شود.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-if)#', goal: 'حالت violation را restrict بگذارید.', hint: 'switchport port-security violation restrict', expect: 'switchport port-security violation restrict', say: 'ترافیک دستگاه متخلف دور ریخته می‌شود.', win: { nodes: ['a'], links: [['a', 'sw']] } },
    { prompt: 'R1#', goal: 'وضعیت port-security را ببینید.', hint: 'show port-security interface FastEthernet0/1', expect: 'show port-security interface FastEthernet0/1', say: 'پورت فقط MAC ثبت‌شده را می‌پذیرد. 🔒', win: { nodes: [], links: [] } }
    ] },

  { vendor: 'cisco', order: 201, slug: 'ccna-port-security-sticky', icon: '📌', title: 'CCNA: یادگیری خودکار MAC با Sticky', prompt: 'R1#',
    story: 'نمی‌خواهید MAC هر دستگاه را دستی وارد کنید. با sticky سوئیچ خودش یاد می‌گیرد.',
    nodes: [{ id: 'a', label: 'PC-A', type: 'pc', x: 90, y: 150 }, { id: 'sw', label: 'SW1', type: 'router', x: 340, y: 150 }],
    links: [['a', 'sw']],
    start: { nodes: ['sw'], links: [] },
    steps: [
    { prompt: 'R1(config-if)#', goal: 'وارد اینترفیس FastEthernet0/2 شوید.', hint: 'interface FastEthernet0/2', expect: 'interface FastEthernet0/2', say: 'پورت دوم را انتخاب کردیم.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-if)#', goal: 'port-security را فعال کنید.', hint: 'switchport port-security', expect: 'switchport port-security', say: 'امنیت پورت روشن شد.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-if)#', goal: 'MAC را sticky کنید تا خودکار یاد گرفته شود.', hint: 'switchport port-security mac-address sticky', expect: 'switchport port-security mac-address sticky', say: 'سوئیچ اولین MAC را خودش ثبت می‌کند.', win: { nodes: ['a'], links: [['a', 'sw']] } },
    { prompt: 'R1#', goal: 'آدرس‌های ثبت‌شده را ببینید.', hint: 'show port-security address', expect: 'show port-security address', say: 'MAC یادگرفته‌شده در جدول دیده می‌شود. 📌', win: { nodes: [], links: [] } }
    ] },

  { vendor: 'cisco', order: 202, slug: 'ccna-hsrp-gateway', icon: '♻️', title: 'CCNA: Gateway مجازی با HSRP', prompt: 'R1#',
    story: 'دو روتر به LAN وصل‌اند و باید یکی Active و دیگری Standby باشد. IP مجازی می‌سازید.',
    nodes: [{ id: 'l', label: 'LAN', type: 'pc', x: 90, y: 150 }, { id: 'a', label: 'R1 (Active)', type: 'router', x: 320, y: 90 }, { id: 'b', label: 'R2 (Standby)', type: 'router', x: 320, y: 250 }],
    links: [['l', 'a'], ['l', 'b']],
    start: { nodes: ['a', 'b'], links: [] },
    steps: [
    { prompt: 'R1(config-if)#', goal: 'وارد اینترفیس GigabitEthernet0/0 روتر اول شوید.', hint: 'interface GigabitEthernet0/0', expect: 'interface GigabitEthernet0/0', say: 'روی اینترفیس LAN هستیم.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-if)#', goal: 'IP مجازی گروه 10 را 192.168.10.1 بگذارید.', hint: 'standby 10 ip 192.168.10.1', expect: 'standby 10 ip 192\\.168\\.10\\.1', say: 'IP مجازی HSRP ساخته شد.', win: { nodes: [], links: [] }, wrong: [{ re: 'standby (?!10)', msg: 'شماره‌ی گروه باید 10 باشد.' }] },
    { prompt: 'R1(config-if)#', goal: 'priority روتر اول را 110 کنید تا Active شود.', hint: 'standby 10 priority 110', expect: 'standby 10 priority 110', say: 'روتر اول Active است.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-if)#', goal: 'preempt را روشن کنید تا پس از بازگشت دوباره Active شود.', hint: 'standby 10 preempt', expect: 'standby 10 preempt', say: 'روتر اول بعد از برگشت، نقش را پس می‌گیرد.', win: { nodes: ['l'], links: [['l', 'a']] } },
    { prompt: 'R1#', goal: 'وضعیت HSRP را ببینید.', hint: 'show standby', expect: 'show standby', say: 'روتر اول Active و دومی Standby است. ♻️', win: { nodes: [], links: [] } }
    ] },

  { vendor: 'cisco', order: 203, slug: 'ccna-hsrp-verify', icon: '📊', title: 'CCNA: بررسی و تست HSRP', prompt: 'R1#',
    story: 'بعد از تنظیم HSRP باید ببینید کدام روتر Active است و IP مجازی درست کار می‌کند.',
    nodes: [{ id: 'l', label: 'LAN', type: 'pc', x: 90, y: 150 }, { id: 'a', label: 'R1', type: 'router', x: 320, y: 90 }, { id: 'b', label: 'R2', type: 'router', x: 320, y: 250 }],
    links: [['l', 'a'], ['l', 'b']],
    start: { nodes: ['a', 'b'], links: [] },
    steps: [
    { prompt: 'R1#', goal: 'خلاصه‌ی وضعیت HSRP را ببینید.', hint: 'show standby brief', expect: 'show standby brief', say: 'در یک خط می‌بینید کی Active است.', win: { nodes: [], links: [] } },
    { prompt: 'R1#', goal: 'جزئیات کامل HSRP را ببینید.', hint: 'show standby', expect: 'show standby', say: 'IP مجازی، priority و timers را می‌بینید.', win: { nodes: ['l'], links: [['l', 'a']] } },
    { prompt: 'R1#', goal: 'مسیر پیش‌فرض کلاینت‌ها را بررسی کنید: show ip route', hint: 'show ip route', expect: 'show ip route', say: 'کلاینت‌ها gateway را IP مجازی گذاشته‌اند. 📊', win: { nodes: [], links: [] } }
    ] },

  { vendor: 'cisco', order: 204, slug: 'ccnp-ospf-stub-area', icon: '🗺️', title: 'CCNP: ناحیه‌ی Stub و Totally Stubby', prompt: 'R1#',
    story: 'روتر شعبه جدول مسیر بزرگی دارد و باید سبک شود. ناحیه را Stub می‌کنید.',
    nodes: [{ id: 'ab', label: 'ABR', type: 'router', x: 200, y: 150 }, { id: 'r', label: 'R2 (Area 1)', type: 'router', x: 430, y: 150 }, { id: 'l', label: 'LAN', type: 'pc', x: 600, y: 150 }],
    links: [['ab', 'r'], ['r', 'l']],
    start: { nodes: ['ab', 'r'], links: [['ab', 'r']] },
    steps: [
    { prompt: 'R1(config-router)#', goal: 'وارد پروسه‌ی OSPF 1 شوید.', hint: 'router ospf 1', expect: 'router ospf 1', say: 'در پروسه‌ی OSPF هستیم.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-router)#', goal: 'ناحیه‌ی 1 را stub کنید.', hint: 'area 1 stub', expect: 'area 1 stub', say: 'مسیرهای External دیگر وارد ناحیه نمی‌شوند.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-router)#', goal: 'ناحیه را totally stubby کنید تا مسیرهای بین‌ناحیه‌ای هم حذف شوند.', hint: 'area 1 stub no-summary', expect: 'area 1 stub no-summary', say: 'فقط یک مسیر پیش‌فرض می‌ماند.', win: { nodes: ['l'], links: [['r', 'l']] } },
    { prompt: 'R1#', goal: 'جدول LSA را ببینید.', hint: 'show ip ospf database', expect: 'show ip ospf database', say: 'در ناحیه‌ی stub فقط Type 1 و 2 و 3 می‌بینید. 🗺️', win: { nodes: [], links: [] } }
    ] },

  { vendor: 'cisco', order: 205, slug: 'ccnp-ospf-nssa-area', icon: '🧩', title: 'CCNP: ناحیه‌ی NSSA', prompt: 'R1#',
    story: 'ناحیه‌ی Stub کار می‌کرد ولی باید یک مسیر خارجی هم به آن تزریق شود. NSSA این اجازه را می‌دهد.',
    nodes: [{ id: 'ab', label: 'ABR', type: 'router', x: 200, y: 150 }, { id: 'r', label: 'R2 (NSSA)', type: 'router', x: 430, y: 150 }, { id: 'l', label: 'LAN', type: 'pc', x: 600, y: 150 }],
    links: [['ab', 'r'], ['r', 'l']],
    start: { nodes: ['ab', 'r'], links: [['ab', 'r']] },
    steps: [
    { prompt: 'R1(config-router)#', goal: 'وارد پروسه‌ی OSPF 1 شوید.', hint: 'router ospf 1', expect: 'router ospf 1', say: 'در پروسه‌ی OSPF هستیم.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-router)#', goal: 'ناحیه‌ی 1 را NSSA کنید.', hint: 'area 1 nssa', expect: 'area 1 nssa', say: 'ناحیه NSSA شد و Type 7 پشتیبانی می‌شود.', win: { nodes: [], links: [] }, wrong: [{ re: 'area 1 stub', msg: 'برای تزریق مسیر خارجی باید NSSA باشد نه stub.' }] },
    { prompt: 'R1(config-router)#', goal: 'اعلام پیش‌فرض از داخل ناحیه را فعال کنید.', hint: 'area 1 nssa default-information-originate', expect: 'area 1 nssa default-information-originate', say: 'مسیر پیش‌فرض به‌صورت Type 7 پخش می‌شود.', win: { nodes: ['l'], links: [['r', 'l']] } },
    { prompt: 'R1#', goal: 'جدول LSA را ببینید تا Type 7 را تأیید کنید.', hint: 'show ip ospf database', expect: 'show ip ospf database', say: 'Type 7 فقط داخل ناحیه دیده می‌شود. 🧩', win: { nodes: [], links: [] } }
    ] },

  { vendor: 'cisco', order: 206, slug: 'ccnp-bgp-community-set', icon: '🏷️', title: 'CCNP: برچسب‌گذاری مسیر با Community', prompt: 'R1#',
    story: 'می‌خواهید مسیرهای یک مشتری برچسب داشته باشند تا طرف مقابل بتواند تصمیم بگیرد. با route-map این کار را می‌کنید.',
    nodes: [{ id: 'a', label: 'AS 65001', type: 'router', x: 120, y: 150 }, { id: 'b', label: 'AS 65002', type: 'router', x: 380, y: 150 }, { id: 'c', label: 'AS 65003', type: 'router', x: 620, y: 150 }],
    links: [['a', 'b'], ['b', 'c']],
    start: { nodes: ['a', 'b'], links: [['a', 'b']] },
    steps: [
    { prompt: 'R1(config)#', goal: 'یک route-map به نام SET-COMM بسازید که permit 10 باشد.', hint: 'route-map SET-COMM permit 10', expect: 'route-map SET-COMM permit 10', say: 'route-map ساخته شد.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-route-map)#', goal: 'در آن community 65001:100 را با additive ست کنید.', hint: 'set community 65001:100 additive', expect: 'set community 65001:100 additive', say: 'مسیرهای تطبیق‌یافته این برچسب را می‌گیرند.', win: { nodes: [], links: [] }, wrong: [{ re: 'set community (?!65001:100)', msg: 'مقدار community باید 65001:100 باشد.' }] },
    { prompt: 'R1(config-router)#', goal: 'وارد پروسه‌ی BGP 65001 شوید.', hint: 'router bgp 65001', expect: 'router bgp 65001', say: 'در پروسه‌ی BGP هستیم.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-router)#', goal: 'route-map را روی همسایه 10.0.0.2 در جهت out اعمال کنید.', hint: 'neighbor 10.0.0.2 route-map SET-COMM out', expect: 'neighbor 10\\.0\\.0\\.2 route-map SET-COMM out', say: 'همسایه مسیرها را با برچسب می‌بیند.', win: { nodes: ['b'], links: [['a', 'b']] } },
    { prompt: 'R1#', goal: 'مسیر 203.0.113.0 را با community ببینید.', hint: 'show ip bgp 203.0.113.0', expect: 'show ip bgp 203\\.0\\.113\\.0', say: 'برچسب community روی مسیر دیده می‌شود. 🏷️', win: { nodes: ['c'], links: [['b', 'c']] } }
    ] },

  { vendor: 'cisco', order: 207, slug: 'ccnp-bgp-community-match', icon: '🎯', title: 'CCNP: فیلتر مسیر با Community', prompt: 'R1#',
    story: 'حالا طرف مقابل باید بر اساس همان برچسب تصمیم بگیرد: local-preference بالاتر برای مسیرهای مشتری.',
    nodes: [{ id: 'a', label: 'AS 65001', type: 'router', x: 120, y: 150 }, { id: 'b', label: 'AS 65002', type: 'router', x: 380, y: 150 }],
    links: [['a', 'b']],
    start: { nodes: ['a', 'b'], links: [['a', 'b']] },
    steps: [
    { prompt: 'R1(config)#', goal: 'یک community-list شماره 10 بسازید که 65001:100 را permit کند.', hint: 'ip community-list 10 permit 65001:100', expect: 'ip community-list 10 permit 65001:100', say: 'لیست community ساخته شد.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config)#', goal: 'یک route-map به نام FROM-A بسازید: permit 10', hint: 'route-map FROM-A permit 10', expect: 'route-map FROM-A permit 10', say: 'route-map ورودی ساخته شد.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-route-map)#', goal: 'در آن با match community 10 تطبیق دهید.', hint: 'match community 10', expect: 'match community 10', say: 'فقط مسیرهای با آن برچسب تطبیق می‌خورند.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-route-map)#', goal: 'local-preference را 200 بگذارید.', hint: 'set local-preference 200', expect: 'set local-preference 200', say: 'این مسیرها ترجیح داده می‌شوند.', win: { nodes: [], links: [] }, wrong: [{ re: 'local-preference (?!200)', msg: 'مقدار local-preference باید 200 باشد.' }] },
    { prompt: 'R1(config-router)#', goal: 'وارد پروسه‌ی BGP 65002 شوید.', hint: 'router bgp 65002', expect: 'router bgp 65002', say: 'در پروسه‌ی BGP طرف مقابل هستیم.', win: { nodes: [], links: [] } },
    { prompt: 'R1(config-router)#', goal: 'route-map را روی همسایه 10.0.0.1 در جهت in اعمال کنید.', hint: 'neighbor 10.0.0.1 route-map FROM-A in', expect: 'neighbor 10\\.0\\.0\\.1 route-map FROM-A in', say: 'فیلتر ورودی فعال شد. 🎯', win: { nodes: [], links: [] } }
    ] }
];
