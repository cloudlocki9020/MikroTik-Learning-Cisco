// MTCRE: Bonding، MSTP، ECMP + Cisco CCNA: CDP/LLDP، SVI، DHCP Snooping، SNMP، VTY ACL، DHCP Relay، VLSM، عیب‌یابی
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const ab = (w, min) => w.slice(0, min) + w.slice(min).split('').reduceRight((acc, ch) => `(?:${ch}${acc})?`, '');
const E = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const X = (...p) => '^' + p.join(' ') + '$';
const GI = ab('gigabitethernet', 1), FA = ab('fastethernet', 2);
const IFC = ab('interface', 3), SH = ab('show', 2), CONF = `${ab('configure', 4)} ${ab('terminal', 1)}`;
const SHUT = ab('shutdown', 4), EXIT = ab('exit', 2), END = '(?:end|exit)';
const gi = n => `${GI}\\s?${E(n)}`, fa = n => `${FA}\\s?${E(n)}`;
const W0 = { nodes: [], links: [] };
const st = (prompt, goal, hint, expect, say, win = W0, wrong) => ({ prompt, goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });
const hosts = h => ({ P: h + '#', G: h + '(config)#', I: h + '(config-if)#', L: h + '(config-line)#' });
const R1 = hosts('R1'), SW1 = hosts('SW1');
module.exports = [
{ order: 115, slug: 'bonding-lacp', icon: '🧶', title: 'Bonding با LACP (802.3ad)', story: 'دو کابل بین روتر و سوئیچ دارید و می‌خواهید هر دو را یک لینک منطقی کنید تا پهنای‌باند و تحمل خرابی بیشتر شود. Bonding را با LACP بسازید و آن را وارد Bridge کنید. فرض: سوئیچ هم LACP فعال دارد و Bridge به نام bridge1 ساخته شده است. (RouterOS 7)',
  nodes: [N('lan', 'کاربران', 'pc', 60, 165), N('r', 'روتر', 'router', 230, 165), N('sw', 'سوئیچ (LACP)', 'switch', 430, 165), N('srv', 'سرور', 'server', 580, 165)],
  links: [['lan', 'r'], ['r', 'sw'], ['sw', 'srv']], bad: [['r', 'sw']], labels: [{ link: ['r', 'sw'], text: 'bond1 (2×1G)' }],
  start: { nodes: ['lan', 'r', 'sw', 'srv'], links: [['lan', 'r'], ['sw', 'srv']] },
  steps: [
    { goal: 'Bonding به نام bond1 با slaves=ether1,ether2، mode=802.3ad، transmit-hash-policy=layer-2-and-3 و lacp-rate=30secs بسازید.', hint: '/interface bonding add name=bond1 slaves=ether1,ether2 mode=802.3ad transmit-hash-policy=layer-2-and-3 lacp-rate=30secs', expect: 'bonding add (?=.*name=bond1)(?=.*slaves=ether1,ether2)(?=.*mode=802\\.3ad)(?=.*transmit-hash-policy=layer-2-and-3)(?=.*lacp-rate=30secs)', wrong: [{ re: 'mode=(?!802\\.3ad)', msg: 'برای مذاکره با سوئیچ باید mode=802.3ad (LACP) باشد؛ حالت‌هایی مثل balance-rr با LACP سازگار نیستند.' }, { re: 'bonding add(?!.*transmit-hash-policy)', msg: 'سیاست توزیع جریان‌ها را با transmit-hash-policy مشخص کنید.' }], say: 'دو لینک یک پیوند منطقی شدند. 🧶', win: { nodes: [], links: [['r', 'sw']] } },
    { goal: 'bond1 را عضو bridge1 کنید.', hint: '/interface bridge port add bridge=bridge1 interface=bond1', expect: 'bridge port add (?=.*bridge=bridge1)(?=.*interface=bond1)', wrong: [{ re: 'interface=ether[12]$', msg: 'پورت‌های عضو Bonding مستقیم عضو Bridge نمی‌شوند؛ خود bond1 را اضافه کنید.' }], say: 'Bonding در شبکه‌ی لایه ۲ شرکت می‌کند.', win: { nodes: [], links: [] } },
    { goal: 'وضعیت Bonding را ببینید.', hint: '/interface bonding print', expect: 'bonding print', say: 'اگر LACP برقرار شود هر دو slave فعال‌اند.', win: { nodes: [], links: [] } }
  ] },
{ order: 116, slug: 'mstp-regions', icon: '🌲', title: 'MSTP: چند درخت STP برای VLANها', story: 'با RSTP همه‌ی VLANها یک درخت دارند و یکی از دو لینک بین سوئیچ‌ها همیشه بی‌کار می‌ماند. با MSTP دو نمونه بسازید: VLANهای 10 و 20 در نمونه‌ی 1 و VLANهای 30 و 40 در نمونه‌ی 2 با Rootهای متفاوت تا بار بین لینک‌ها تقسیم شود. (RouterOS 7، روی همه‌ی سوئیچ‌ها یکسان)',
  nodes: [N('s1', 'SW1', 'switch', 110, 165), N('s2', 'SW2', 'switch', 330, 65), N('s3', 'SW3', 'switch', 330, 265), N('pc', 'کاربران', 'pc', 560, 165)],
  links: [['s1', 's2'], ['s1', 's3'], ['s2', 'pc'], ['s3', 'pc']], bad: [], labels: [{ link: ['s1', 's2'], text: 'MSTI 1' }, { link: ['s1', 's3'], text: 'MSTI 2' }],
  start: { nodes: ['s1', 's2', 's3', 'pc'], links: [['s1', 's2'], ['s2', 'pc']] },
  steps: [
    { goal: 'روی bridge1 حالت MSTP را با region-name=lab و region-revision=1 فعال کنید.', hint: '/interface bridge set bridge1 protocol-mode=mstp region-name=lab region-revision=1', expect: 'bridge set (?=.*bridge1)(?=.*protocol-mode=mstp)(?=.*region-name=lab)(?=.*region-revision=1(?!\\d))', wrong: [{ re: 'protocol-mode=rstp', msg: 'MSTP نیاز دارد: protocol-mode=mstp.' }, { re: 'bridge set(?!.*region-name)', msg: 'سوئیچ‌ها با region-name یکسان در یک Region قرار می‌گیرند؛ آن را بدهید.' }], say: 'سوئیچ در Region «lab» قرار گرفت.', win: { nodes: [], links: [] } },
    { goal: 'نمونه‌ی 1: identifier=1، vlan-mapped=10,20 و priority=0x1000 (Root این نمونه شود).', hint: '/interface bridge msti add bridge=bridge1 identifier=1 vlan-mapped=10,20 priority=0x1000', expect: 'msti add (?=.*bridge=bridge1)(?=.*identifier=1(?!\\d))(?=.*vlan-mapped=10,20)(?=.*priority=0x1000)', wrong: [{ re: 'identifier=0', msg: 'شناسه‌ی 0 مال درخت پیش‌فرض (CIST) است؛ نمونه‌های MSTI از 1 شروع می‌شوند.' }], say: 'VLAN 10 و 20 درخت خودشان را دارند.', win: { nodes: [], links: [['s1', 's3']] } },
    { goal: 'نمونه‌ی 2: identifier=2، vlan-mapped=30,40 و priority=0x2000.', hint: '/interface bridge msti add bridge=bridge1 identifier=2 vlan-mapped=30,40 priority=0x2000', expect: 'msti add (?=.*bridge=bridge1)(?=.*identifier=2(?!\\d))(?=.*vlan-mapped=30,40)(?=.*priority=0x2000)', wrong: [{ re: 'vlan-mapped=10', msg: 'VLAN 10 و 20 در نمونه‌ی 1 هستند؛ هر VLAN فقط به یک نمونه نگاشت می‌شود.' }], say: 'دو گروه VLAN با Rootهای متفاوت؛ هر لینک بخشی از بار را می‌برد. 🌲', win: { nodes: [], links: [['s3', 'pc']] } },
    { goal: 'نمونه‌های MSTP را ببینید.', hint: '/interface bridge msti print', expect: 'msti print', say: 'هر نمونه VLANهای نگاشت‌شده و Root خودش را دارد.', win: { nodes: [], links: [] } }
  ] },
{ order: 117, slug: 'ecmp', icon: '⚖️', title: 'ECMP: دو مسیر پیش‌فرض هم‌ارز', story: 'به‌جای مسیر اصلی و یدک، هر دو ISP را هم‌ارز بگذارید تا اتصال‌ها بین آن‌ها تقسیم شوند (ECMP). با check-gateway مسیر مرده کنار گذاشته شود. (RouterOS 7)',
  nodes: [N('lan', 'کاربران', 'pc', 70, 165), N('r', 'روتر', 'router', 270, 165), N('a', 'ISP-A', 'cloud', 500, 65), N('b', 'ISP-B', 'cloud', 500, 265)],
  links: [['lan', 'r'], ['r', 'a'], ['r', 'b']], bad: [['r', 'b']],
  start: { nodes: ['lan', 'r', 'a', 'b'], links: [['lan', 'r'], ['r', 'a']] },
  steps: [
    { goal: 'مسیر پیش‌فرض با دو gateway هم‌ارز: gateway=192.168.1.1,192.168.2.1 و check-gateway=ping.', hint: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1,192.168.2.1 check-gateway=ping', expect: 'route add (?=.*dst-address=0\\.0\\.0\\.0/0)(?=.*gateway=192\\.168\\.1\\.1,192\\.168\\.2\\.1)(?=.*check-gateway=ping)', wrong: [{ re: 'route add(?!.*check-gateway)', msg: 'بدون check-gateway اگر یک ISP قطع شود نیمی از اتصال‌ها به مسیر مرده می‌روند.' }, { re: 'distance=(?!1(?!\\d))', msg: 'در ECMP هر دو gateway باید یک مسیر مشترک با همان distance باشند؛ distance متفاوت یعنی مسیر یدک.' }], say: 'اتصال‌ها بین دو ISP تقسیم می‌شوند. ⚖️', win: { nodes: [], links: [['r', 'b']] } },
    { goal: 'مسیرهای پیش‌فرض را ببینید.', hint: '/ip route print where dst-address=0.0.0.0/0', expect: 'route print (?=.*dst-address=0\\.0\\.0\\.0/0)', say: 'یک مسیر با دو gateway دیده می‌شود. هر اتصال بر اساس آدرس‌ها روی یکی می‌ماند.', win: { nodes: [], links: [] } },
    { goal: 'برای خروج از هر دو خط Masquerade روی لیست WAN بنویسید.', hint: '/ip firewall nat add chain=srcnat out-interface-list=WAN action=masquerade', expect: 'nat add (?=.*chain=srcnat)(?=.*out-interface-list=WAN)(?=.*action=masquerade)', say: 'هر دو خروجی NAT می‌شوند.', win: { nodes: [], links: [] } }
  ] },
{ order: 118, slug: 'ccna-cdp-lldp', vendor: 'cisco', icon: '🛰️', title: 'کشف همسایه با CDP و LLDP', prompt: 'SW1#',
  story: 'برای نقشه‌ی شبکه، CDP و LLDP را روشن کنید و همسایه‌ها را ببینید؛ ولی روی پورت g0/24 که به شبکه‌ی ناامن می‌رود CDP را خاموش کنید تا اطلاعات سوئیچ فاش نشود.',
  nodes: [N('sw', 'SW1', 'switch', 110, 165), N('n1', 'همسایه‌ی Cisco', 'router', 340, 70), N('n2', 'همسایه‌ی غیر Cisco', 'switch', 340, 260), N('ext', 'شبکه‌ی ناامن', 'cloud', 560, 165)],
  links: [['sw', 'n1'], ['sw', 'n2'], ['sw', 'ext']], threat: [['sw', 'ext']], bad: [['sw', 'ext']],
  start: { nodes: ['sw', 'n1', 'n2', 'ext'], links: [['sw', 'ext']] },
  steps: [
    st(SW1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(SW1.G, 'CDP را روی کل دستگاه روشن کنید.', 'cdp run', X('cdp', ab('run', 2)), 'سوئیچ برای همسایه‌های Cisco خودش را معرفی می‌کند.', { nodes: [], links: [['sw', 'n1']] }),
    st(SW1.G, 'LLDP (استاندارد باز) را هم روشن کنید.', 'lldp run', X('lldp', ab('run', 2)), 'دستگاه‌های غیر Cisco هم دیده می‌شوند.', { nodes: [], links: [['sw', 'n2']] }),
    st(SW1.G, 'وارد اینترفیس g0/24 (سمت شبکه‌ی ناامن) شوید.', 'interface gigabitEthernet0/24', X(IFC, gi('0/24')), 'پورت مرزی.'),
    st(SW1.I, 'CDP را فقط روی این پورت خاموش کنید.', 'no cdp enable', X('no', 'cdp', ab('enable', 2)), 'اطلاعات سوئیچ به سمت شبکه‌ی ناامن نمی‌رود. 🛰️', { nodes: [], links: [], off: { nodes: [], links: [['sw', 'ext']] } }, [w('^cdp enable$', 'برای خاموش کردن CDP روی این پورت باید no cdp enable بنویسید.')]),
    st(SW1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(SW1.P, 'همسایه‌های CDP را ببینید.', 'show cdp neighbors', X(SH, 'cdp', ab('neighbors', 3)), 'نام، پورت و مدل همسایه‌های Cisco.'),
    st(SW1.P, 'همسایه‌های LLDP را ببینید.', 'show lldp neighbors', X(SH, 'lldp', ab('neighbors', 3)), 'همسایه‌های چندفروشنده‌ای هم دیده می‌شوند.')
  ] },
{ order: 119, slug: 'ccna-svi', vendor: 'cisco', icon: '🔀', title: 'مسیریابی بین VLANها با SVI روی سوئیچ L3', prompt: 'SW1#',
  story: 'سوئیچ لایه ۳ باید بین VLAN 10 (فروش) و VLAN 20 (مهمان) مسیریابی کند. مسیریابی را روشن کنید و برای هر VLAN یک SVI با آدرس Gateway بسازید. فرض: VLANها و پورت‌های Access ساخته شده‌اند.',
  nodes: [N('a', 'VLAN 10', 'pc', 80, 60), N('b', 'VLAN 20', 'pc', 80, 265), N('sw', 'SW1 (L3)', 'switch', 330, 165), N('srv', 'سرور', 'server', 560, 165)],
  links: [['a', 'sw'], ['b', 'sw'], ['sw', 'srv']], bad: [['a', 'sw'], ['b', 'sw']],
  start: { nodes: ['a', 'b', 'sw', 'srv'], links: [['sw', 'srv']] },
  steps: [
    st(SW1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(SW1.G, 'مسیریابی لایه ۳ را روی سوئیچ روشن کنید.', 'ip routing', X('ip', ab('routing', 2)), 'بدون این دستور سوئیچ فقط لایه ۲ است.'),
    st(SW1.G, 'وارد SVI مربوط به VLAN 10 شوید.', 'interface vlan 10', X(IFC, `${ab('vlan', 1)}\\s?10`), 'اعلان (config-if)# برای SVI.'),
    st(SW1.I, 'آدرس Gateway این VLAN را بدهید: 192.168.10.1 با ماسک 255.255.255.0.', 'ip address 192.168.10.1 255.255.255.0', X('ip', ab('address', 3), E('192.168.10.1'), E('255.255.255.0')), 'Gateway فروش آماده است.', W0, [w('^ip add\\w* 192\\.168\\.10\\.1 /', 'در IOS ماسک به‌صورت 255.255.255.0 نوشته می‌شود.')]),
    st(SW1.I, 'SVI را روشن کنید.', 'no shutdown', X('no', SHUT), 'VLAN 10 مسیریابی می‌شود.', { nodes: [], links: [['a', 'sw']] }),
    st(SW1.I, 'وارد SVI مربوط به VLAN 20 شوید.', 'interface vlan 20', X(IFC, `${ab('vlan', 1)}\\s?20`), 'SVI دوم.'),
    st(SW1.I, 'آدرس Gateway: 192.168.20.1 با ماسک 255.255.255.0.', 'ip address 192.168.20.1 255.255.255.0', X('ip', ab('address', 3), E('192.168.20.1'), E('255.255.255.0')), 'Gateway مهمان.'),
    st(SW1.I, 'SVI را روشن کنید.', 'no shutdown', X('no', SHUT), 'هر دو VLAN با هم ارتباط می‌گیرند. 🔀', { nodes: [], links: [['b', 'sw']] }),
    st(SW1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(SW1.P, 'جدول مسیریابی را ببینید.', 'show ip route', X(SH, 'ip', ab('route', 2)), 'هر دو شبکه با کد C (Connected) دیده می‌شوند.')
  ] },
{ order: 120, slug: 'ccna-dhcp-snooping', vendor: 'cisco', icon: '🕵️', title: 'DHCP Snooping روی سوئیچ', prompt: 'SW1#',
  story: 'یک سرور DHCP جعلی به شبکه وصل شده است. DHCP Snooping را برای VLAN 10 فعال کنید، فقط پورت g0/1 (به سرور اصلی) را trusted بگذارید و روی پورت کاربر نرخ درخواست را محدود کنید.',
  nodes: [N('u', 'کاربر (fa0/5)', 'pc', 80, 165), N('sw', 'SW1', 'switch', 310, 165), N('ok', 'DHCP اصلی (g0/1)', 'server', 540, 60), N('bad', 'DHCP جعلی', 'server', 540, 270)],
  links: [['u', 'sw'], ['sw', 'ok'], ['sw', 'bad']], threat: [['sw', 'bad']], bad: [['sw', 'bad']],
  start: { nodes: ['u', 'sw', 'ok', 'bad'], links: [['u', 'sw'], ['sw', 'ok'], ['sw', 'bad']] },
  steps: [
    st(SW1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(SW1.G, 'DHCP Snooping را روی دستگاه فعال کنید.', 'ip dhcp snooping', X('ip', ab('dhcp', 2), ab('snooping', 3)), 'هنوز برای هیچ VLAN فعال نیست.'),
    st(SW1.G, 'آن را برای VLAN 10 فعال کنید.', 'ip dhcp snooping vlan 10', X('ip', ab('dhcp', 2), ab('snooping', 3), ab('vlan', 1), '10'), 'پاسخ‌های DHCP در VLAN 10 بازرسی می‌شوند.'),
    st(SW1.G, 'وارد اینترفیس g0/1 (سمت سرور اصلی) شوید.', 'interface gigabitEthernet0/1', X(IFC, gi('0/1')), 'پورت سرور اصلی.'),
    st(SW1.I, 'این پورت را trusted کنید.', 'ip dhcp snooping trust', X('ip', ab('dhcp', 2), ab('snooping', 3), ab('trust', 2)), 'پاسخ DHCP فقط از این پورت پذیرفته می‌شود. 🕵️', { nodes: [], links: [], off: { nodes: [], links: [['sw', 'bad']] } }, [w('^ip dhcp snooping limit', 'در این مرحله پورت سرور را trusted می‌کنیم؛ محدودیت نرخ برای پورت کاربر است.')]),
    st(SW1.I, 'از حالت اینترفیس خارج شوید.', 'exit', X(EXIT), 'به Global Configuration برگشتیم.'),
    st(SW1.G, 'وارد اینترفیس کاربر fa0/5 شوید.', 'interface fastEthernet0/5', X(IFC, fa('0/5')), 'پورت کاربر (untrusted).'),
    st(SW1.I, 'نرخ درخواست DHCP را روی 10 بسته در ثانیه محدود کنید.', 'ip dhcp snooping limit rate 10', X('ip', ab('dhcp', 2), ab('snooping', 3), ab('limit', 2), ab('rate', 2), '10'), 'حمله‌ی خسته‌سازی DHCP کند می‌شود.', W0, [w('snooping trust$', 'پورت کاربر نباید trusted باشد؛ فقط نرخ را محدود کنید.')]),
    st(SW1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(SW1.P, 'وضعیت DHCP Snooping را ببینید.', 'show ip dhcp snooping', X(SH, 'ip', ab('dhcp', 2), ab('snooping', 3)), 'VLAN 10 فعال و g0/1 در فهرست trusted است.')
  ] },
{ order: 121, slug: 'ccna-snmp', vendor: 'cisco', icon: '📈', title: 'نظارت با SNMP روی روتر Cisco', prompt: 'R1#',
  story: 'سرور نظارت (192.168.10.50) باید آمار R1 را بخواند. community فقط‌خواندنی بسازید، محل و تماس را ثبت کنید و سرور را مقصد SNMP قرار دهید.',
  nodes: [N('nms', 'سرور نظارت', 'server', 80, 165), N('r', 'R1', 'router', 300, 165), N('lan', 'شبکه', 'pc', 520, 165)],
  links: [['nms', 'r'], ['r', 'lan']], bad: [['nms', 'r']],
  start: { nodes: ['nms', 'r', 'lan'], links: [['r', 'lan']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(R1.G, 'community فقط‌خواندنی به نام MONITOR-RO بسازید.', 'snmp-server community MONITOR-RO RO', X(ab('snmp-server', 4), ab('community', 3), 'MONITOR-RO', 'RO'), 'سرور نظارت می‌تواند بخواند.', { nodes: [], links: [['nms', 'r']] }, [w('^snmp-server community \\S+ RW$', 'RW اجازه‌ی نوشتن و تغییر تنظیمات هم می‌دهد؛ برای نظارت فقط RO.'), w('^snmp-server community public ', 'public نام پیش‌فرض و حدس‌پذیر است؛ نام دیگری بگذارید.')]),
    st(R1.G, 'محل دستگاه را HQ ثبت کنید.', 'snmp-server location HQ', X(ab('snmp-server', 4), ab('location', 3), 'HQ'), 'محل دستگاه ثبت شد.'),
    st(R1.G, 'تماس مدیر را admin@example.com ثبت کنید.', 'snmp-server contact admin@example.com', X(ab('snmp-server', 4), ab('contact', 3), E('admin@example.com')), 'مسئول دستگاه ثبت شد.'),
    st(R1.G, 'سرور 192.168.10.50 را برای دریافت Trap با نسخه‌ی 2c و community بالا ثبت کنید.', 'snmp-server host 192.168.10.50 version 2c MONITOR-RO', X(ab('snmp-server', 4), ab('host', 2), E('192.168.10.50'), ab('version', 3), '2c', 'MONITOR-RO'), 'روتر رویدادهای مهم را به سرور می‌فرستد. 📈'),
    st(R1.G, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'وضعیت SNMP را ببینید.', 'show snmp', X(SH, ab('snmp', 3)), 'تعداد درخواست‌ها و خطاها دیده می‌شود.')
  ] },
{ order: 122, slug: 'ccna-vty-acl', vendor: 'cisco', icon: '🚪', title: 'محدود کردن مدیریت به شبکه‌ی مجاز (access-class)', prompt: 'R1#',
  story: 'می‌خواهید فقط از شبکه‌ی 192.168.10.0/24 بتوان با SSH/Telnet به R1 وصل شد. ACL استاندارد بسازید و با access-class روی خطوط VTY بگذارید.',
  nodes: [N('adm', 'مدیر (192.168.10.0/24)', 'pc', 80, 70), N('x', 'مهاجم', 'cloud', 80, 260), N('r', 'R1', 'router', 320, 165)],
  links: [['adm', 'r'], ['x', 'r']], threat: [['x', 'r']], bad: [['x', 'r']],
  start: { nodes: ['adm', 'x', 'r'], links: [['adm', 'r'], ['x', 'r']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(R1.G, 'ACL شماره‌ی 5: شبکه‌ی 192.168.10.0 با wildcard 0.0.0.255 را مجاز کنید.', 'access-list 5 permit 192.168.10.0 0.0.0.255', X(ab('access-list', 3), '5', ab('permit', 4), E('192.168.10.0'), E('0.0.0.255')), 'فقط این شبکه مجاز است (بقیه به‌خاطر deny ضمنی رد می‌شوند).', W0, [w('^access-list 5 permit 192\\.168\\.10\\.0 255\\.', 'در ACL از wildcard mask استفاده می‌شود (0.0.0.255).')]),
    st(R1.G, 'وارد خطوط VTY شماره‌ی 0 تا 4 شوید.', 'line vty 0 4', X(ab('line', 2), 'vty', '0', '4'), 'اعلان (config-line)#.'),
    st(R1.L, 'ACL 5 را با access-class روی ورودی (in) خطوط بگذارید.', 'access-class 5 in', X(ab('access-class', 3), '5', 'in'), 'مدیریت فقط از شبکه‌ی مجاز. 🚪', { nodes: [], links: [], off: { nodes: [], links: [['x', 'r']] } }, [w('^ip access-group', 'روی خطوط VTY از access-class استفاده می‌شود؛ ip access-group برای اینترفیس‌هاست.'), w('^access-class 5 out$', 'ورود مدیر روی VTY با جهت in بررسی می‌شود.')]),
    st(R1.L, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'ACLها و شمارنده‌ها را ببینید.', 'show access-lists', X(SH, ab('access-lists', 3)), 'هر تلاش مجاز، شمارنده‌ی خط permit را بالا می‌برد.')
  ] },
{ order: 123, slug: 'ccna-dhcp-relay', vendor: 'cisco', icon: '📮', title: 'DHCP Relay با ip helper-address', prompt: 'R1#',
  story: 'سرور DHCP در شبکه‌ی دیگری (10.0.0.10) است و درخواست Broadcast کاربران از روتر رد نمی‌شود. روی اینترفیس کاربران helper-address بگذارید تا درخواست به‌صورت Unicast به سرور برسد.',
  nodes: [N('pc', 'کاربران', 'pc', 80, 165), N('r', 'R1', 'router', 300, 165), N('d', 'سرور DHCP (10.0.0.10)', 'server', 530, 165)],
  links: [['pc', 'r'], ['r', 'd']], bad: [['r', 'd']],
  start: { nodes: ['pc', 'r', 'd'], links: [['pc', 'r']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(R1.G, 'وارد اینترفیس کاربران g0/0 شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'اینترفیسی که درخواست‌های DHCP از آن می‌آیند.'),
    st(R1.I, 'آدرس سرور DHCP راه‌دور (10.0.0.10) را به‌عنوان helper-address بدهید.', 'ip helper-address 10.0.0.10', X('ip', ab('helper-address', 3), E('10.0.0.10')), 'درخواست Broadcast به Unicast تبدیل و به سرور فرستاده می‌شود. 📮', { nodes: [], links: [['r', 'd']] }, [w('^ip helper-address 192\\.168\\.10\\.1$', 'helper-address آدرس سرور DHCP راه‌دور است (10.0.0.10)، نه آدرس Gateway خودتان.')]),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'جزئیات اینترفیس را ببینید و helper-address را بیابید.', 'show ip interface gigabitEthernet0/0', X(SH, 'ip', ab('interface', 3), gi('0/0')), 'خط Helper address is 10.0.0.10 دیده می‌شود.')
  ] },
{ order: 124, slug: 'ccna-vlsm', vendor: 'cisco', icon: '🧮', title: 'آدرس‌دهی VLSM روی چهار اینترفیس', prompt: 'R1#',
  story: 'از 192.168.1.0/24 باید برای LAN-A (۵۰ میزبان)، LAN-B (۲۵ میزبان)، LAN-C (۱۰ میزبان) و لینک نقطه‌به‌نقطه آدرس بدهید: /26 و /27 و /28 و /30 به همین ترتیب (بزرگ‌ترین اول). آدرس Gateway هر شبکه اولین آدرس قابل استفاده‌ی آن است.',
  nodes: [N('a', 'LAN-A (/26)', 'pc', 70, 60), N('b', 'LAN-B (/27)', 'pc', 70, 270), N('r', 'R1', 'router', 300, 165), N('c', 'LAN-C (/28)', 'pc', 530, 60), N('w', 'WAN (/30)', 'cloud', 530, 270)],
  links: [['a', 'r'], ['b', 'r'], ['c', 'r'], ['w', 'r']], bad: [],
  start: { nodes: ['r'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده.'),
    st(R1.G, 'وارد g0/0 (LAN-A) شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'بزرگ‌ترین زیرشبکه اول.'),
    st(R1.I, 'LAN-A (۵۰ میزبان): 192.168.1.1 با ماسک /26 یعنی 255.255.255.192.', 'ip address 192.168.1.1 255.255.255.192', X('ip', ab('address', 3), E('192.168.1.1'), E('255.255.255.192')), 'بازه‌ی 192.168.1.0 تا 63.', W0, [w('^ip add\\w* 192\\.168\\.1\\.1 255\\.255\\.255\\.224$', '۵۰ میزبان در /27 (فقط 30 میزبان) جا نمی‌شود؛ /26 با 62 میزبان لازم است.'), w('^ip add\\w* 192\\.168\\.1\\.1 /', 'ماسک را به‌صورت 255.255.255.192 بنویسید.')]),
    st(R1.I, 'روشن کنید.', 'no shutdown', X('no', SHUT), 'LAN-A فعال شد.', { nodes: ['a'], links: [['a', 'r']] }),
    st(R1.I, 'وارد g0/1 (LAN-B) شوید.', 'interface gigabitEthernet0/1', X(IFC, gi('0/1')), 'زیرشبکه‌ی بعدی.'),
    st(R1.I, 'LAN-B (۲۵ میزبان): 192.168.1.65 با ماسک /27 یعنی 255.255.255.224.', 'ip address 192.168.1.65 255.255.255.224', X('ip', ab('address', 3), E('192.168.1.65'), E('255.255.255.224')), 'بازه‌ی 64 تا 95.', W0, [w('^ip add\\w* 192\\.168\\.1\\.65 255\\.255\\.255\\.192$', '۲۵ میزبان به /27 (30 میزبان) نیاز دارد؛ /26 آدرس هدر می‌دهد و با زیرشبکه‌ی بعدی هم‌پوشانی می‌سازد.')]),
    st(R1.I, 'روشن کنید.', 'no shutdown', X('no', SHUT), 'LAN-B فعال شد.', { nodes: ['b'], links: [['b', 'r']] }),
    st(R1.I, 'وارد g0/2 (LAN-C) شوید.', 'interface gigabitEthernet0/2', X(IFC, gi('0/2')), 'زیرشبکه‌ی بعدی.'),
    st(R1.I, 'LAN-C (۱۰ میزبان): 192.168.1.97 با ماسک /28 یعنی 255.255.255.240.', 'ip address 192.168.1.97 255.255.255.240', X('ip', ab('address', 3), E('192.168.1.97'), E('255.255.255.240')), 'بازه‌ی 96 تا 111.', W0, [w('^ip add\\w* 192\\.168\\.1\\.97 255\\.255\\.255\\.248$', '/29 فقط 6 میزبان دارد؛ ۱۰ میزبان به /28 (14 میزبان) نیاز دارد.')]),
    st(R1.I, 'روشن کنید.', 'no shutdown', X('no', SHUT), 'LAN-C فعال شد.', { nodes: ['c'], links: [['c', 'r']] }),
    st(R1.I, 'وارد g0/3 (لینک WAN) شوید.', 'interface gigabitEthernet0/3', X(IFC, gi('0/3')), 'لینک نقطه‌به‌نقطه.'),
    st(R1.I, 'WAN: 192.168.1.113 با ماسک /30 یعنی 255.255.255.252.', 'ip address 192.168.1.113 255.255.255.252', X('ip', ab('address', 3), E('192.168.1.113'), E('255.255.255.252')), 'بازه‌ی 112 تا 115 (دو میزبان قابل استفاده).', W0, [w('^ip add\\w* 192\\.168\\.1\\.113 255\\.255\\.255\\.(?!252$)', 'لینک نقطه‌به‌نقطه فقط دو آدرس لازم دارد: /30 یعنی 255.255.255.252.')]),
    st(R1.I, 'روشن کنید.', 'no shutdown', X('no', SHUT), 'همه‌ی اینترفیس‌ها فعال شدند. 🧮', { nodes: ['w'], links: [['w', 'r']] }),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'خلاصه‌ی اینترفیس‌ها را ببینید.', 'show ip interface brief', X(SH, 'ip', ab('interface', 3), ab('brief', 1)), 'چهار اینترفیس با ماسک‌های متفاوت و بدون هم‌پوشانی.')
  ] },
{ order: 125, slug: 'ccna-troubleshoot', vendor: 'cisco', icon: '🧯', title: 'عیب‌یابی: چرا PC به LAN دوم نمی‌رسد؟', prompt: 'R1#',
  story: 'کاربر LAN-A (192.168.10.0/24) نمی‌تواند به 192.168.20.10 در LAN-B برسد. مثل یک مهندس عیب‌یاب مرحله‌به‌مرحله جلو بروید: ping، traceroute، جدول مسیر، رفع مشکل و تأیید.',
  nodes: [N('la', 'LAN-A', 'pc', 70, 165), N('r1', 'R1', 'router', 240, 165), N('r2', 'R2 (10.0.0.2)', 'router', 430, 165), N('lb', 'LAN-B (192.168.20.0/24)', 'pc', 580, 60)],
  links: [['la', 'r1'], ['r1', 'r2'], ['r2', 'lb']], bad: [['r1', 'r2'], ['r2', 'lb']],
  start: { nodes: ['la', 'r1', 'r2', 'lb'], links: [['la', 'r1']] },
  steps: [
    st(R1.P, 'مقصد را ping کنید تا مشکل را تأیید کنید.', 'ping 192.168.20.10', X(ab('ping', 2), E('192.168.20.10')), 'نتیجه ..... است: پاسخی نمی‌آید.'),
    st(R1.P, 'مسیر را با traceroute دنبال کنید.', 'traceroute 192.168.20.10', X(ab('traceroute', 3), E('192.168.20.10')), 'بسته از خود R1 جلوتر نمی‌رود؛ احتمالاً مسیر ندارد.'),
    st(R1.P, 'جدول مسیریابی را ببینید.', 'show ip route', X(SH, 'ip', ab('route', 2)), 'هیچ مسیری برای 192.168.20.0/24 نیست! علت پیدا شد.'),
    st(R1.P, 'برای رفع مشکل وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی افزودن مسیر.'),
    st(R1.G, 'مسیر ایستای 192.168.20.0/24 را از طریق R2 (10.0.0.2) بسازید.', 'ip route 192.168.20.0 255.255.255.0 10.0.0.2', X('ip', ab('route', 2), E('192.168.20.0'), E('255.255.255.0'), E('10.0.0.2')), 'مسیر ثبت شد.', { nodes: [], links: [['r1', 'r2'], ['r2', 'lb']] }, [w('^ip ro\\w* 192\\.168\\.20\\.0 255\\.255\\.255\\.0 10\\.0\\.0\\.1$', 'next-hop آدرس روتر مقابل است (10.0.0.2)، نه آدرس خود R1.'), w('^ip ro\\w* 192\\.168\\.20\\.0 /', 'ماسک را به‌صورت 255.255.255.0 بنویسید.')]),
    st(R1.G, 'به Privileged EXEC برگردید.', 'end', X(END), 'پایان.'),
    st(R1.P, 'برای تأیید دوباره ping کنید.', 'ping 192.168.20.10', X(ab('ping', 2), E('192.168.20.10')), 'نتیجه !!!!! است: مشکل رفع شد. 🧯')
  ] }
];
