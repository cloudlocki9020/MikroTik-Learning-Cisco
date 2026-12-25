// ماموریت‌های سیسکو: امنیت سوئیچ در برابر حملات لایه ۲ (DAI، BPDU Guard، Port-Security)
const N = (id, label, x, y) => ({ id, label, type: 'router', x, y });
const P = (id, label, x, y) => ({ id, label, type: 'pc', x, y });
const W0 = { nodes: [], links: [] };
const st = (prompt, goal, hint, expect, say, win = W0, wrong) => ({ prompt, goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });

const SW = { nodes: [N('sw1', 'SW1', 200, 150), N('pc1', 'PC1', 420, 260), N('pc2', 'PC2', 420, 60)], links: [['sw1', 'pc1'], ['sw1', 'pc2']] };
const SW2 = { nodes: [N('sw1', 'SW1', 200, 150), N('sw2', 'SW2', 420, 150)], links: [['sw1', 'sw2']] };

module.exports = [
{ vendor: 'cisco', order: 240, slug: 'sec-cisco-dhcp-snooping-attack', icon: '🛡️',
  title: 'امنیت سوئیچ: بستن DHCP Rogue با DHCP Snooping',
  story: 'یک کاربر در شبکه یک سرور DHCP جعلی راه انداخته و IP جعلی می‌دهد. با DHCP Snooping جلوی او را می‌گیرید و پورت رو به بالا را trusted می‌کنید.',
  prompt: 'SW1#',
  nodes: SW.nodes, links: SW.links, start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'DHCP Snooping را به‌صورت سراسری فعال کنید.', 'ip dhcp snooping', '^ip dhcp snooping$', 'DHCP Snooping روشن شد.'),
    st('SW1(config)#', 'VLAN 10 را در DHCP Snooping فعال کنید.', 'ip dhcp snooping vlan 10', 'ip dhcp snooping vlan 10', 'روی VLAN 10 پایش می‌شود.'),
    st('SW1(config)#', 'وارد پورت رو به بالا شوید.', 'interface FastEthernet0/24', 'interface fast(?:ethernet)?0/24', 'پورت uplink را تنظیم می‌کنیم.'),
    st('SW1(config-if)#', 'این پورت را trusted کنید تا سرور DHCP واقعی از آن پاسخ بدهد.', 'ip dhcp snooping trust', '^ip dhcp snooping trust$', 'پاسخ DHCP فقط از این پورت پذیرفته می‌شود.', { nodes: ['pc1', 'pc2'], links: [['sw1', 'pc1'], ['sw1', 'pc2']] }),
    st('SW1(config-if)#', 'نرخ بسته‌های DHCP را محدود کنید تا سرور جعلی سیل نکند.', 'ip dhcp snooping limit rate 10', 'ip dhcp snooping limit rate 10', 'نرخ ۱۰ بسته در ثانیه.'),
    st('SW1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    st('SW1#', 'وضعیت DHCP Snooping را ببینید.', 'show ip dhcp snooping', 'show ip dhcp snooping', 'VLAN 10 فعال و پورت 0/24 trusted است. 🛡️')
  ] },

{ vendor: 'cisco', order: 241, slug: 'sec-cisco-dai-arp-inspection', icon: '🕸️',
  title: 'امنیت سوئیچ: مقابله با ARP Spoofing با DAI',
  story: 'مهاجم ARP جعلی می‌فرستد و خودش را gateway معرفی می‌کند (MitM). با Dynamic ARP Inspection و ACL آهسته‌سازی این حمله را می‌بندید.',
  prompt: 'SW1#',
  nodes: SW.nodes, links: SW.links, start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'Dynamic ARP Inspection را روی VLAN 10 فعال کنید.', 'ip arp inspection vlan 10', 'ip arp inspection vlan 10', 'DAI روی VLAN 10 روشن شد.'),
    st('SW1(config)#', 'وارد پورت رو به بالا شوید.', 'interface FastEthernet0/24', 'interface fast(?:ethernet)?0/24', 'پورت uplink را تنظیم می‌کنیم.'),
    st('SW1(config-if)#', 'این پورت را در DAI trusted کنید.', 'ip arp inspection trust', '^ip arp inspection trust$', 'ARP از سمت gateway پذیرفته می‌شود.', { nodes: ['pc1', 'pc2'], links: [['sw1', 'pc1'], ['sw1', 'pc2']] }),
    st('SW1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    st('SW1#', 'وضعیت DAI را ببینید.', 'show ip arp inspection', 'show ip arp inspection', 'DAI فعال است و ARP جعلی drop می‌شود. 🕸️')
  ] },

{ vendor: 'cisco', order: 242, slug: 'sec-cisco-bpdu-guard', icon: '🚫',
  title: 'امنیت سوئیچ: بستن STP Hijack با BPDU Guard',
  story: 'کاربر یک سوئیچ جعلی وصل کرده و با فرستادن BPDU خودش را Root Bridge می‌کند. با PortFast و BPDU Guard پورت را در همان لحظه می‌بندید.',
  prompt: 'SW1#',
  nodes: SW.nodes, links: SW.links, start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'وارد پورت کاربر شوید.', 'interface FastEthernet0/1', 'interface fast(?:ethernet)?0/1', 'پورت کاربر را تنظیم می‌کنیم.'),
    st('SW1(config-if)#', 'PortFast را فعال کنید.', 'spanning-tree portfast', 'spanning-tree portfast', 'پورت سریع بالا می‌آید.'),
    st('SW1(config-if)#', 'BPDU Guard را فعال کنید تا با دیدن BPDU پورت بسته شود.', 'spanning-tree bpduguard enable', 'spanning-tree bpduguard enable', 'سوئیچ جعلی همان لحظه ایزوله می‌شود.', W0, [w('bpduguard disable', 'باید enable باشد نه disable.')]),
    st('SW1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    st('SW1#', 'وضعیت BPDU Guard را ببینید.', 'show spanning-tree interface FastEthernet0/1 detail', 'show spanning-tree interface fast(?:ethernet)?0/1', 'BPDU Guard روی پورت فعال است. 🚫')
  ] },

{ vendor: 'cisco', order: 243, slug: 'sec-cisco-port-security-violation', icon: '🔒',
  title: 'امنیت سوئیچ: Port-Security با violation restrict',
  story: 'کسی یک سوئیچ یا لپ‌تاپ ناشناس به پورت کاربر وصل کرده. با Port-Security تعداد MAC را محدود و violation را روی restrict می‌گذارید تا هم بلاک کند هم لاگ بدهد.',
  prompt: 'SW1#',
  nodes: SW.nodes, links: SW.links, start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'وارد پورت FastEthernet0/1 شوید.', 'interface FastEthernet0/1', 'interface fast(?:ethernet)?0/1', 'پورت کاربر را تنظیم می‌کنیم.'),
    st('SW1(config-if)#', 'Port-Security را فعال کنید.', 'switchport port-security', 'switchport port-security', 'Port-Security روشن شد.', W0, [w('^no switchport port-security', 'باید فعال شود نه غیرفعال.')]),
    st('SW1(config-if)#', 'حداکثر یک MAC را اجازه دهید.', 'switchport port-security maximum 1', 'switchport port-security maximum 1', 'فقط یک دستگاه مجاز است.'),
    st('SW1(config-if)#', 'MAC را به‌صورت sticky یاد بگیرید.', 'switchport port-security mac-address sticky', 'switchport port-security mac-address sticky', 'MAC فعلی در کانفیگ ثبت شد.'),
    st('SW1(config-if)#', 'رفتار violation را روی restrict بگذارید.', 'switchport port-security violation restrict', 'switchport port-security violation restrict', 'ترافیک ناشناس drop و لاگ می‌شود.', W0, [w('violation shutdown', 'برای restrict لازم است، نه shutdown.')]),
    st('SW1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    st('SW1#', 'وضعیت Port-Security را ببینید.', 'show port-security interface FastEthernet0/1', 'show port-security interface fast(?:ethernet)?0/1', 'حداکثر ۱ MAC، sticky و violation restrict. 🔒')
  ] },

{ vendor: 'cisco', order: 244, slug: 'sec-cisco-storm-control', icon: '🌊',
  title: 'امنیت سوئیچ: مهار Broadcast Storm',
  story: 'یک حلقه یا کارت شبکه معیوب، پورت را با Broadcast سیل می‌کند. با Storm Control نرخ broadcast را محدود می‌کنید تا شبکه نخوابد.',
  prompt: 'SW1#',
  nodes: SW.nodes, links: SW.links, start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'وارد پورت FastEthernet0/1 شوید.', 'interface FastEthernet0/1', 'interface fast(?:ethernet)?0/1', 'پورت را تنظیم می‌کنیم.'),
    st('SW1(config-if)#', 'نرخ broadcast را روی ۲۰ درصد محدود کنید.', 'storm-control broadcast level 20', 'storm-control broadcast level 20', 'سیل broadcast مهار شد.', W0, [w('storm-control broadcast level 100', 'سطح باید کمتر از ۱۰۰ باشد.')]),
    st('SW1(config-if)#', 'نرخ multicast را هم محدود کنید.', 'storm-control multicast level 20', 'storm-control multicast level 20', 'multicast هم محدود شد.'),
    st('SW1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    st('SW1#', 'وضعیت Storm Control را ببینید.', 'show storm-control FastEthernet0/1', 'show storm-control fast(?:ethernet)?0/1', 'نرخ broadcast و multicast محدود است. 🌊')
  ] },

{ vendor: 'cisco', order: 245, slug: 'sec-cisco-aaa-login-attack', icon: '🧾',
  title: 'امنیت سوئیچ: AAA و ثبت تلاش‌های ورود',
  story: 'تلاش‌های ورود به سوئیچ ثبت نمی‌شود. با AAA و RADIUS، ورود کاربران را کنترل و لاگ می‌کنید.',
  prompt: 'SW1#',
  nodes: SW2.nodes, links: SW2.links, start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'AAA را با روش default و نام سرور فعال کنید.', 'aaa new-model', '^aaa new-model$', 'AAA روشن شد.'),
    st('SW1(config)#', 'سرور RADIUS را تعریف کنید.', 'radius-server host 10.0.0.50 key RadiusKey1', 'radius-server host 10\\.0\\.0\\.50', 'سرور RADIUS ثبت شد.'),
    st('SW1(config)#', 'روش ورود را روی group radius بگذارید.', 'aaa authentication login default group radius local', 'aaa authentication login default .*group radius', 'اول RADIUS، بعد کاربر محلی.'),
    st('SW1(config)#', 'ثبت تلاش‌های ناموفق را فعال کنید.', 'login block-for 120 attempts 3 within 60', 'login block-for 120 attempts 3 within 60', 'بعد از ۳ تلاش ناموفق در ۶۰ ثانیه، ۱۲۰ ثانیه بلاک می‌شود. 🧾')
  ] },

{ vendor: 'cisco', order: 246, slug: 'sec-cisco-vlan-hopping', icon: '🚧',
  title: 'امنیت سوئیچ: جلوگیری از VLAN Hopping',
  story: 'پورت‌های استفاده‌نشده در VLAN 1 و به‌صورت trunk هستند. مهاجم با تگ‌زدن به VLAN دیگر می‌رسد. پورت‌ها را access در VLAN بی‌استفاده می‌کنید و native VLAN را جدا می‌کنید.',
  prompt: 'SW1#',
  nodes: SW.nodes, links: SW.links, start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'وارد پورت‌های استفاده‌نشده شوید.', 'interface range FastEthernet0/10 - 20', 'interface range fast(?:ethernet)?0/10 ?- ?20', 'پورت‌های بی‌استفاده را می‌بندیم.'),
    st('SW1(config-if-range)#', 'این پورت‌ها را access کنید.', 'switchport mode access', 'switchport mode access', 'trunk غیرفعال شد.', W0, [w('switchport mode trunk', 'پورت‌های کاربر باید access باشند.')]),
    st('SW1(config-if-range)#', 'آن‌ها را به VLAN بی‌استفاده 999 ببرید.', 'switchport access vlan 999', 'switchport access vlan 999', 'پورت‌ها در VLAN خالی هستند.', { nodes: ['pc2'], links: [['sw1', 'pc2']] }),
    st('SW1(config-if-range)#', 'پورت‌ها را خاموش کنید.', 'shutdown', '^shutdown$', 'پورت‌های استفاده‌نشده خاموش شدند.'),
    st('SW1(config-if-range)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    st('SW1#', 'وضعیت VLANها را ببینید.', 'show vlan brief', 'show vlan brief', 'VLAN 999 خالی است و پورت‌های اضافه بسته. 🚧')
  ] },

{ vendor: 'cisco', order: 247, slug: 'sec-cisco-dhcp-snooping-verify', icon: '🔍',
  title: 'امنیت سوئیچ: تأیید و پایش DHCP Snooping',
  story: 'DHCP Snooping را فعال کرده‌اید ولی نمی‌دانید درست کار می‌کند یا نه. باید جدول snooping و شمارش بسته‌های drop را ببینید و Option 82 را بررسی کنید.',
  prompt: 'SW1#',
  nodes: SW.nodes, links: SW.links, start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'جدول DHCP Snooping را ببینید.', 'show ip dhcp snooping binding', 'show ip dhcp snooping binding', 'MAC به IP و پورت وصل است.'),
    st('SW1#', 'شمارش بسته‌های DHCP را ببینید.', 'show ip dhcp snooping statistics', 'show ip dhcp snooping statistics', 'تعداد بسته‌های drop شده را می‌بینیم.'),
    st('SW1#', 'تنظیمات DHCP Snooping را ببینید.', 'show ip dhcp snooping', 'show ip dhcp snooping', 'VLANها و پورت‌های trusted مشخص است.'),
    st('SW1#', 'جدول ARP را ببینید تا با binding مقایسه شود.', 'show ip arp', 'show ip arp', 'ARP با جدول snooping مقایسه شد. 🔍'),
    st('SW1#', 'لاگ‌های سیستم را ببینید.', 'show logging', 'show logging', 'هشدارهای DAI و DHCP Snooping در لاگ است.')
  ] },

{ vendor: 'cisco', order: 248, slug: 'sec-cisco-l2-hardening-summary', icon: '📋',
  title: 'امنیت سوئیچ: چک‌لیست کامل امن‌سازی لایه ۲',
  story: 'می‌خواهید یک سوئیچ را کامل امن کنید: Port-Security، BPDU Guard، DAI، DHCP Snooping، Storm Control و خاموش کردن CDP روی پورت‌های کاربر.',
  prompt: 'SW1#',
  nodes: SW.nodes, links: SW.links, start: { nodes: ['sw1'], links: [] },
  steps: [
    st('SW1#', 'وارد حالت پیکربندی شوید.', 'configure terminal', '^conf(?:i(?:g(?:u(?:r(?:e)?)?)?)?)? t(?:e(?:r(?:m(?:i(?:n(?:a(?:l)?)?)?)?)?)?)?$', 'آماده‌ی پیکربندی.'),
    st('SW1(config)#', 'DHCP Snooping و DAI را روی VLAN 10 فعال کنید.', 'ip dhcp snooping vlan 10', 'ip dhcp snooping vlan 10', 'DHCP Snooping روی VLAN 10.'),
    st('SW1(config)#', 'DAI را روی VLAN 10 فعال کنید.', 'ip arp inspection vlan 10', 'ip arp inspection vlan 10', 'DAI روی VLAN 10.'),
    st('SW1(config)#', 'وارد پورت FastEthernet0/1 شوید.', 'interface FastEthernet0/1', 'interface fast(?:ethernet)?0/1', 'پورت کاربر.'),
    st('SW1(config-if)#', 'Port-Security را با حداکثر ۱ MAC فعال کنید.', 'switchport port-security maximum 1', 'switchport port-security maximum 1', 'فقط یک MAC.'),
    st('SW1(config-if)#', 'BPDU Guard را فعال کنید.', 'spanning-tree bpduguard enable', 'spanning-tree bpduguard enable', 'STP Hijack بسته شد.'),
    st('SW1(config-if)#', 'CDP را روی این پورت خاموش کنید.', 'no cdp enable', '^no cdp enable$', 'اطلاعات همسایه‌ی سوئیچ لو نمی‌رود.', W0, [w('^cdp enable', 'باید خاموش شود.')]),
    st('SW1(config-if)#', 'به حالت اجرا برگردید.', 'end', '^end$', 'برگشتیم.'),
    st('SW1#', 'خلاصه‌ی امنیت پورت را ببینید.', 'show port-security interface FastEthernet0/1', 'show port-security interface fast(?:ethernet)?0/1', 'سوئیچ در برابر حمله‌های لایه ۲ سخت شد. 📋')
  ] }
];
