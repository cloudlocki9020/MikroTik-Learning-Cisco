// ماموریت‌های تکمیلی Cisco (CCNA/CCNP): سری جدید با همان سبک scenarios19 (prompt در هر مرحله)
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
const hosts = h => ({ U: h + '>', P: h + '#', G: h + '(config)#', I: h + '(config-if)#', IR: h + '(config-if-range)#', SUB: h + '(config-subif)#', R: h + '(config-router)#', L: h + '(config-line)#', V: h + '(config-vlan)#', D: h + '(config-dhcp)#' });
const base = { vendor: 'cisco' };
const R1 = hosts('R1'), SW1 = hosts('SW1'), R2 = hosts('R2');

module.exports = [
{ ...base, order: 136, slug: 'ccna-aaa-local', icon: '🔐', title: 'Cisco IOS: احراز هویت محلی و AAA', prompt: 'R1#',
  story: 'می‌خواهید مدیرها با حساب شخصی وارد شوند، نه با یک رمز مشترک. یک کاربر محلی می‌سازید، ورود VTY را local می‌کنید و AAA را با روش local تنظیم می‌کنید.',
  nodes: [N('adm', 'مدیر', 'pc', 80, 165), N('r', 'R1', 'router', 320, 165), N('srv', 'RADIUS (بعداً)', 'server', 540, 165)],
  links: [['adm', 'r'], ['r', 'srv']], start: { nodes: ['adm', 'r'], links: [['adm', 'r']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'یک کاربر محلی admin با رمز هش‌شده Cisco123 بسازید.', 'username admin secret Cisco123', X(ab('username', 4), 'admin', ab('secret', 3), 'Cisco123'), 'رمز به‌صورت هش ذخیره شد.', W0, [w(`^${ab('username', 4)} admin ${ab('password', 3)}`, 'password رمز را متن ساده ذخیره می‌کند؛ secret بهتر است.')]),
    st(R1.G, 'روش‌های AAA را فعال کنید: ابتدا local.', 'aaa new-model', X(ab('aaa', 3), ab('new-model', 4)), 'AAA روشن شد؛ حالا می‌توانید روش‌ها را تعیین کنید.'),
    st(R1.G, 'روش احراز هویت ورود را local بگذارید.', 'aaa authentication login default local', X(ab('aaa', 3), ab('authentication', 4), 'login', ab('default', 3), 'local'), 'ورود VTY با کاربران محلی چک می‌شود.'),
    st(R1.G, 'روش مجوزدهی exec را هم local کنید.', 'aaa authorization exec default local', X(ab('aaa', 3), ab('authorization', 4), 'exec', ab('default', 3), 'local'), 'سطح دسترسی کاربر از تنظیمات محلی خوانده می‌شود.'),
    st(R1.G, 'وارد خطوط VTY شوید.', 'line vty 0 4', X(ab('line', 4), 'vty', '0', '4'), 'خطوط ورود از راه دور.'),
    st(R1.L, 'ورود را از کاربران محلی بخواهید.', 'login local', X('login', 'local'), 'حالا هر مدیر حساب خودش را دارد.'),
    st(R1.L, 'فقط SSH را قبول کنید.', 'transport input ssh', X(ab('transport', 3), ab('input', 3), 'ssh'), 'Telnet بسته شد.'),
    st(R1.L, 'از خطوط خارج شوید.', 'end', X(END), 'برگشتیم به Privileged EXEC.'),
    st(R1.P, 'وضعیت AAA را ببینید.', 'show aaa', X(SH, ab('aaa', 3)), 'روش‌های AAA فعال‌اند. 🔐')
  ] },

{ ...base, order: 137, slug: 'ccna-dhcp-exclude', icon: '📋', title: 'Cisco IOS: DHCP Server با استثنا و رزرو', prompt: 'R1#',
  story: 'روتر باید به کاربران آدرس بدهد، ولی آدرس Gateway و سرورها نباید در استخر بیفتند. اول آدرس‌های رزرو را کنار می‌گذارید، بعد pool می‌سازید و یک آدرس ثابت به یک MAC می‌دهید.',
  nodes: [N('pc', 'کاربران', 'pc', 80, 165), N('r', 'R1', 'router', 300, 165), N('srv', 'سرورها', 'server', 530, 165)],
  links: [['pc', 'r'], ['r', 'srv']], start: { nodes: ['r'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'آدرس‌های 192.168.10.1 تا 192.168.10.20 را از DHCP کنار بگذارید.', 'ip dhcp excluded-address 192.168.10.1 192.168.10.20', X('ip', ab('dhcp', 4), ab('excluded-address', 4), E('192.168.10.1'), E('192.168.10.20')), 'این آدرس‌ها به کسی داده نمی‌شود.'),
    st(R1.G, 'یک pool به نام LAN بسازید.', 'ip dhcp pool LAN', X('ip', ab('dhcp', 4), ab('pool', 1), 'LAN'), 'وارد حالت (dhcp-config)# شدیم.'),
    st(R1.D, 'شبکه‌ی pool را 192.168.10.0/24 تعیین کنید.', 'network 192.168.10.0 255.255.255.0', X(ab('network', 2), E('192.168.10.0'), E('255.255.255.0')), 'محدوده‌ی آدرس‌دهی مشخص شد.'),
    st(R1.D, 'Gateway پیش‌فرض کلاینت‌ها 192.168.10.1 باشد.', 'default-router 192.168.10.1', X(ab('default-router', 4), E('192.168.10.1')), 'کلاینت‌ها Gateway را می‌گیرند.'),
    st(R1.D, 'DNS کلاینت‌ها 8.8.8.8 باشد.', 'dns-server 8.8.8.8', X(ab('dns-server', 4), E('8.8.8.8')), 'DNS هم داده می‌شود.'),
    st(R1.D, 'به حالت Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی pool تمام شد.'),
    st(R1.P, 'آدرس 192.168.10.50 را برای همیشه به MAC 0011.2233.4455 رزرو کنید.', 'ip dhcp pool PRINTER', X('ip', ab('dhcp', 4), ab('pool', 1), 'PRINTER'), 'pool رزرو ساخته شد.'),
    st(R1.D, 'آدرس ثابت را به MAC گره بزنید.', 'host 192.168.10.50 255.255.255.0 0011.2233.4455', X(ab('host', 2), E('192.168.10.50'), E('255.255.255.0'), E('0011.2233.4455')), 'این دستگاه همیشه همان آدرس را می‌گیرد.'),
    st(R1.D, 'از حالت pool خارج شوید.', 'exit', X(ab('exit', 2)), 'برگشتیم به Global Configuration.'),
    st(R1.G, 'به Privileged EXEC برگردید.', 'end', X(END), 'آماده‌ی بررسی.'),
    st(R1.P, 'لیست آدرس‌های داده‌شده را ببینید.', 'show ip dhcp binding', X(SH, 'ip', ab('dhcp', 4), ab('binding', 2)), 'کلاینت‌ها آدرس گرفتند. 📋')
  ] },

{ ...base, order: 138, slug: 'ccna-ssh-v2', icon: '🧑‍💻', title: 'Cisco IOS: SSHv2 و بستن Telnet', prompt: 'R1#',
  story: 'می‌خواهید فقط SSHv2 فعال باشد و Telnet کامل بسته شود. نام دامنه، کلید RSA و transport input ssh را تنظیم می‌کنید.',
  nodes: [N('adm', 'مدیر', 'pc', 80, 165), N('r', 'R1', 'router', 320, 165)],
  links: [['adm', 'r']], start: { nodes: ['adm', 'r'], links: [['adm', 'r']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'نام دامنه را lab.local بگذارید.', 'ip domain-name lab.local', X('ip', ab('domain-name', 3), 'lab\\.local'), 'نام دامنه لازمه‌ی ساخت کلید است.'),
    st(R1.G, 'کلید RSA با طول 2048 بیت بسازید.', 'crypto key generate rsa modulus 2048', X(ab('crypto', 3), ab('key', 3), ab('generate', 3), 'rsa', ab('modulus', 3), '2048'), 'کلید ساخته شد؛ SSH آماده است.', W0, [w(`^${ab('crypto', 3)} ${ab('key', 3)} ${ab('generate', 3)} rsa$`, 'طول کلید را هم بدهید: modulus 2048 (حداقل 1024).')]),
    st(R1.G, 'ورود به خطوط VTY را محلی کنید.', 'username admin secret Cisco123', X(ab('username', 4), 'admin', ab('secret', 3), 'Cisco123'), 'کاربر محلی ساخته شد.'),
    st(R1.G, 'وارد خطوط VTY شوید.', 'line vty 0 4', X(ab('line', 4), 'vty', '0', '4'), 'خطوط ورود از راه دور.'),
    st(R1.L, 'ورود را از کاربران محلی بخواهید.', 'login local', X('login', 'local'), 'کاربر و رمز محلی پرسیده می‌شود.'),
    st(R1.L, 'ورودی را فقط SSH کنید (Telnet بسته شود).', 'transport input ssh', X(ab('transport', 3), ab('input', 3), 'ssh'), 'Telnet دیگر کار نمی‌کند.', W0, [w(`^${ab('transport', 3)} ${ab('input', 3)} telnet`, 'transport input telnet همان Telnet را باز می‌کند؛ برای بستن Telnet باید ssh باشد.')]),
    st(R1.L, 'از خطوط خارج شوید.', 'end', X(END), 'برگشتیم.'),
    st(R1.P, 'وضعیت SSH را ببینید.', 'show ip ssh', X(SH, 'ip', 'ssh'), 'SSHv2 فعال است. 🧑‍💻')
  ] },

{ ...base, order: 139, slug: 'ccna-subinterface', icon: '🧩', title: 'Cisco IOS: Router on a Stick با سه VLAN', prompt: 'R1#',
  story: 'روتر R1 از طریق یک پورت فیزیکی به Trunk سوئیچ وصل است. سه زیراینترفیس برای VLANهای 10، 20 و 30 می‌سازید و Gateway هر VLAN را روی آن می‌گذارید.',
  nodes: [N('pc1', 'VLAN 10', 'pc', 70, 70), N('pc2', 'VLAN 20', 'pc', 70, 160), N('pc3', 'VLAN 30', 'pc', 70, 250), N('r', 'R1 (Trunk)', 'router', 400, 160)],
  links: [['pc1', 'r'], ['pc2', 'r'], ['pc3', 'r']], start: { nodes: ['r'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'اینترفیس اصلی g0/0 را روشن کنید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'اینترفیس اصلی حامل Trunk است.'),
    st(R1.I, 'اینترفیس اصلی را روشن کنید.', 'no shutdown', X('no', SHUT), 'لینک بالا آمد.'),
    st(R1.I, 'زیراینترفیس VLAN 10 را بسازید.', 'interface gigabitEthernet0/0.10', '^interface gigabitether(?:net)?0/0\\.10$', 'زیراینترفیس ساخته شد.'),
    st(R1.SUB, 'تگ 802.1Q آن را 10 بگذارید.', 'encapsulation dot1Q 10', X(ab('encapsulation', 3), 'dot1Q', '10'), 'ترافیک VLAN 10 را می‌گیرد.'),
    st(R1.SUB, 'آدرس Gateway را 192.168.10.1/24 بدهید.', 'ip address 192.168.10.1 255.255.255.0', X('ip', ab('address', 3), E('192.168.10.1'), E('255.255.255.0')), 'Gateway VLAN 10 آماده است.', { nodes: ['pc1'], links: [['pc1', 'r']] }),
    st(R1.SUB, 'زیراینترفیس VLAN 20 را بسازید.', 'interface gigabitEthernet0/0.20', '^interface gigabitether(?:net)?0/0\\.20$', 'زیراینترفیس دوم.'),
    st(R1.SUB, 'تگ 802.1Q آن را 20 بگذارید.', 'encapsulation dot1Q 20', X(ab('encapsulation', 3), 'dot1Q', '20'), 'ترافیک VLAN 20 را می‌گیرد.'),
    st(R1.SUB, 'آدرس Gateway را 192.168.20.1/24 بدهید.', 'ip address 192.168.20.1 255.255.255.0', X('ip', ab('address', 3), E('192.168.20.1'), E('255.255.255.0')), 'Gateway VLAN 20 آماده است.', { nodes: ['pc2'], links: [['pc2', 'r']] }),
    st(R1.SUB, 'زیراینترفیس VLAN 30 را بسازید.', 'interface gigabitEthernet0/0.30', '^interface gigabitether(?:net)?0/0\\.30$', 'زیراینترفیس سوم.'),
    st(R1.SUB, 'تگ 802.1Q آن را 30 بگذارید.', 'encapsulation dot1Q 30', X(ab('encapsulation', 3), 'dot1Q', '30'), 'ترافیک VLAN 30 را می‌گیرد.'),
    st(R1.SUB, 'آدرس Gateway را 192.168.30.1/24 بدهید.', 'ip address 192.168.30.1 255.255.255.0', X('ip', ab('address', 3), E('192.168.30.1'), E('255.255.255.0')), 'Gateway VLAN 30 آماده است.', { nodes: ['pc3'], links: [['pc3', 'r']] }),
    st(R1.SUB, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'جدول مسیر را ببینید؛ هر سه شبکه باید Connected باشند.', 'show ip route', X(SH, 'ip', ab('route', 1)), 'سه شبکه‌ی C در جدول است. 🧩')
  ] },

{ ...base, order: 140, slug: 'ccna-nat-static', icon: '🌐', title: 'Cisco IOS: NAT ایستا برای سرور وب', prompt: 'R1#',
  story: 'یک سرور داخلی (192.168.10.10) باید از اینترنت با IP عمومی 203.0.113.10 دیده شود. NAT ایستا می‌سازید و اینترفیس‌های داخل/خارج را مشخص می‌کنید.',
  nodes: [N('srv', 'سرور 192.168.10.10', 'server', 80, 165), N('r', 'R1', 'router', 320, 165), N('net', 'اینترنت', 'cloud', 540, 165)],
  links: [['srv', 'r'], ['r', 'net']], start: { nodes: ['r'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'اینترفیس داخلی g0/0 را inside کنید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'اینترفیس سمت LAN.'),
    st(R1.I, 'NAT داخل را فعال کنید.', 'ip nat inside', X('ip', 'nat', 'inside'), 'سمت داخل مشخص شد.', W0, [w('^ip nat outside$', 'این اینترفیس سمت LAN است و باید inside باشد.')]),
    st(R1.I, 'به اینترفیس بیرونی بروید.', 'interface gigabitEthernet0/1', X(IFC, gi('0/1')), 'اینترفیس سمت ISP.'),
    st(R1.I, 'NAT خارج را فعال کنید.', 'ip nat outside', X('ip', 'nat', 'outside'), 'سمت خارج مشخص شد.'),
    st(R1.I, 'به Global Configuration برگردید.', 'exit', X(EXIT), 'برگشتیم.'),
    st(R1.G, 'NAT ایستا بسازید: 192.168.10.10 ← 203.0.113.10', 'ip nat inside source static 192.168.10.10 203.0.113.10', X('ip', 'nat', 'inside', ab('source', 1), ab('static', 2), E('192.168.10.10'), E('203.0.113.10')), 'سرور از بیرون دیده می‌شود.', { nodes: ['srv'], links: [['srv', 'r']] }, [w('^ip nat outside source', 'دستور باید inside source static باشد، نه outside source.')]),
    st(R1.G, 'به Privileged EXEC برگردید.', 'end', X(END), 'آماده‌ی بررسی.'),
    st(R1.P, 'جدول ترجمه‌ی NAT را ببینید.', 'show ip nat translations', X(SH, 'ip', 'nat', ab('translations', 2)), 'ترجمه‌ی ایستا ثبت شد. 🌐')
  ] },

{ ...base, order: 141, slug: 'ccnp-ospf-v3', icon: '🛰️', title: 'CCNP: OSPFv3 برای IPv6', prompt: 'R1#',
  story: 'همسایگی OSPFv3 روی IPv6: ipv6 unicast-routing، ipv6 router ospf و اعلام اینترفیس با ipv6 ospf 1 area 0.',
  nodes: [N('a', 'R1', 'router', 120, 165), N('b', 'R2', 'router', 380, 165), N('net', 'LAN', 'cloud', 570, 165)],
  links: [['a', 'b'], ['b', 'net']], start: { nodes: ['a', 'b'], links: [['a', 'b']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'مسیریابی IPv6 را روشن کنید.', 'ipv6 unicast-routing', X('ipv6', ab('unicast-routing', 4)), 'روتر حالا IPv6 را مسیریابی می‌کند.'),
    st(R1.G, 'فرایند OSPFv3 با شماره 1 را بسازید.', 'ipv6 router ospf 1', X('ipv6', 'router', ab('ospf', 1), '1'), 'وارد حالت (config-rtr)# شدیم.'),
    st(R1.P.replace('#', '(config-rtr)#'), 'Router-ID را 1.1.1.1 بگذارید.', 'router-id 1.1.1.1', X(ab('router-id', 3), E('1.1.1.1')), 'Router-ID در OSPFv3 هم لازم است.'),
    st(R1.P.replace('#', '(config-rtr)#'), 'از حالت فرایند خارج شوید.', 'exit', X(EXIT), 'برگشتیم به Global Configuration.'),
    st(R1.G, 'وارد اینترفیس g0/0 شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'اینترفیس لینک به R2.'),
    st(R1.I, 'اینترفیس را در OSPFv3 ناحیه 0 اعلام کنید.', 'ipv6 ospf 1 area 0', X('ipv6', ab('ospf', 1), '1', ab('area', 1), '0'), 'اینترفیس در ناحیه ۰ قرار گرفت.'),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'همسایه‌های OSPFv3 را ببینید.', 'show ipv6 ospf neighbor', X(SH, 'ipv6', ab('ospf', 1), ab('neighbor', 2)), 'همسایه باید Full باشد. 🛰️')
  ] },

{ ...base, order: 142, slug: 'ccnp-hsrp-basic', icon: '👯', title: 'CCNP: HSRP با Preempt و Track', prompt: 'R1#',
  story: 'دو روتر Gateway یدکی شبکه‌ی 192.168.10.0/24 هستند. R1 روتر فعال می‌شود، Preempt را روشن می‌کنید و با track مطمئن می‌شوید اگر لینک WAN رفت، Gateway عوض شود.',
  nodes: [N('pc', 'LAN', 'pc', 70, 165), N('r1', 'R1 (Active)', 'router', 300, 80), N('r2', 'R2 (Standby)', 'router', 300, 250), N('net', 'WAN', 'cloud', 545, 165)],
  links: [['pc', 'r1'], ['pc', 'r2'], ['r1', 'net'], ['r2', 'net']], start: { nodes: ['pc', 'r1', 'r2'], links: [['pc', 'r1'], ['pc', 'r2']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'وارد اینترفیس g0/0 (LAN) شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'اینترفیس شبکه‌ی داخلی.'),
    st(R1.I, 'آدرس 192.168.10.2/24 را بدهید (IP واقعی R1).', 'ip address 192.168.10.2 255.255.255.0', X('ip', ab('address', 3), E('192.168.10.2'), E('255.255.255.0')), 'آدرس R1 تنظیم شد.'),
    st(R1.I, 'HSRP گروه 1 را با IP مجازی 192.168.10.1 بسازید.', 'standby 1 ip 192.168.10.1', X(ab('standby', 4), '1', ab('ip', 2), E('192.168.10.1')), 'Gateway مجازی ساخته شد.'),
    st(R1.I, 'اولویت R1 را 110 بگذارید تا Active شود.', 'standby 1 priority 110', X(ab('standby', 4), '1', ab('priority', 3), '110'), 'R1 از R2 (پیش‌فرض 100) بالاتر است.'),
    st(R1.I, 'Preempt را روشن کنید تا بعد از بازگشت، R1 دوباره Active شود.', 'standby 1 preempt', X(ab('standby', 4), '1', ab('preempt', 3)), 'R1 جای خودش را پس می‌گیرد.'),
    st(R1.I, 'از اینترفیس خارج شوید.', 'exit', X(EXIT), 'برگشتیم.'),
    st(R1.G, 'یک شیء track برای اینترفیس WAN بسازید.', 'track 1 interface gigabitEthernet0/1 line-protocol', X('track', '1', IFC, gi('0/1'), ab('line-protocol', 4)), 'اگر لینک WAN بیفتد، track خبر می‌دهد.'),
    st(R1.G, 'وارد اینترفیس LAN شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'برای وصل کردن track به HSRP.'),
    st(R1.I, 'با افتادن track 1 اولویت را 20 کم کنید.', 'standby 1 track 1 decrement 20', X(ab('standby', 4), '1', 'track', '1', ab('decrement', 3), '20'), 'اگر WAN برود، R1 اولویتش از R2 کمتر می‌شود و R2 Active می‌شود.'),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'وضعیت HSRP را ببینید.', 'show standby brief', X(SH, ab('standby', 4), ab('brief', 1)), 'R1 باید Active باشد. 👯')
  ] },

{ ...base, order: 143, slug: 'ccnp-pbr', icon: '🎯', title: 'CCNP: Policy-Based Routing (PBR)', prompt: 'R1#',
  story: 'می‌خواهید ترافیک HTTP کاربران از ISP دوم برود. یک ACL می‌سازید، route-map با set ip next-hop می‌نویسید و آن را روی اینترفیس LAN اعمال می‌کنید.',
  nodes: [N('pc', 'کاربران', 'pc', 70, 165), N('r', 'R1', 'router', 300, 165), N('isp1', 'ISP-1', 'cloud', 540, 80), N('isp2', 'ISP-2', 'cloud', 540, 250)],
  links: [['pc', 'r'], ['r', 'isp1'], ['r', 'isp2']], start: { nodes: ['pc', 'r'], links: [['pc', 'r']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'ACL 101 را برای ترافیک HTTP از شبکه‌ی 192.168.10.0/24 بسازید.', 'access-list 101 permit tcp 192.168.10.0 0.0.0.255 any eq 80', X(ab('access-list', 4), '101', ab('permit', 1), 'tcp', E('192.168.10.0'), E('0.0.0.255'), 'any', ab('eq', 2), '80'), 'ترافیک HTTP انتخاب شد.'),
    st(R1.G, 'یک route-map به نام PBR بسازید و permit 10 بگذارید.', 'route-map PBR permit 10', X(ab('route-map', 3), 'PBR', ab('permit', 3), '10'), 'وارد حالت route-map شدیم.'),
    st(R1.P.replace('#', '(config-route-map)#'), 'این route-map را به ACL 101 وصل کنید.', 'match ip address 101', X(ab('match', 3), 'ip', ab('address', 3), '101'), 'فقط ترافیک HTTP مطابقت می‌کند.'),
    st(R1.P.replace('#', '(config-route-map)#'), 'next-hop را 203.0.113.1 (ISP دوم) بگذارید.', 'set ip next-hop 203.0.113.1', X(ab('set', 1), 'ip', ab('next-hop', 4), E('203.0.113.1')), 'HTTP از ISP دوم می‌رود.', { nodes: ['isp2'], links: [['r', 'isp2']] }),
    st(R1.P.replace('#', '(config-route-map)#'), 'از route-map خارج شوید.', 'exit', X(EXIT), 'برگشتیم به Global Configuration.'),
    st(R1.G, 'وارد اینترفیس LAN شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'PBR را روی ورودی اینترفیس می‌گذاریم.'),
    st(R1.I, 'PBR را روی ورودی اینترفیس اعمال کنید.', 'ip policy route-map PBR', X('ip', ab('policy', 2), ab('route-map', 3), 'PBR'), 'ترافیک HTTP کاربران به ISP دوم هدایت می‌شود.', { nodes: ['isp1'], links: [['r', 'isp1']] }),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'route-map را ببینید.', 'show route-map', X(SH, ab('route-map', 3)), 'PBR فعال است. 🎯')
  ] },

{ ...base, order: 144, slug: 'ccnp-bgp-ebgp', icon: '🌍', title: 'CCNP: همسایگی eBGP و اعلام شبکه', prompt: 'R1#',
  story: 'روتر R1 در AS 65001 با ISP در AS 65002 همسایه‌ی eBGP می‌شود، شبکه‌ی خودش را اعلام می‌کند و همسایگی را بررسی می‌کند.',
  nodes: [N('lan', 'LAN 203.0.113.0/24', 'pc', 70, 165), N('r', 'R1 (AS 65001)', 'router', 300, 165), N('isp', 'ISP (AS 65002)', 'cloud', 545, 165)],
  links: [['lan', 'r'], ['r', 'isp']], start: { nodes: ['r'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'BGP را با AS 65001 راه بیندازید.', 'router bgp 65001', X('router', ab('bgp', 3), '65001'), 'فرایند BGP ساخته شد.'),
    st(R1.R, 'همسایه‌ی 10.0.0.2 را در AS 65002 معرفی کنید.', 'neighbor 10.0.0.2 remote-as 65002', X(ab('neighbor', 2), E('10.0.0.2'), ab('remote-as', 3), '65002'), 'همسایه‌ی eBGP تعریف شد.'),
    st(R1.R, 'شبکه‌ی 203.0.113.0/24 را اعلام کنید.', 'network 203.0.113.0 mask 255.255.255.0', X(ab('network', 2), E('203.0.113.0'), ab('mask', 1), E('255.255.255.0')), 'شبکه‌ی خودمان را به BGP اعلام کردیم.', { nodes: ['isp'], links: [['r', 'isp']] }),
    st(R1.R, 'از حالت BGP خارج شوید.', 'end', X(END), 'برگشتیم.'),
    st(R1.P, 'خلاصه‌ی همسایه‌های BGP را ببینید.', 'show ip bgp summary', X(SH, 'ip', ab('bgp', 3), ab('summary', 2)), 'همسایه باید در حالت Established (عدد) باشد. 🌍'),
    st(R1.P, 'مسیرهای BGP را ببینید.', 'show ip bgp', X(SH, 'ip', ab('bgp', 3)), 'مسیر اعلام‌شده و دریافتی دیده می‌شود.')
  ] },

{ ...base, order: 145, slug: 'ccnp-eigrp-tuning', icon: '⚙️', title: 'CCNP: تنظیم EIGRP (K، Hello و Passive)', prompt: 'R1#',
  story: 'EIGRP را دقیق‌تر تنظیم می‌کنید: اینترفیس کاربران را passive کنید، تایمر Hello را روی 2 ثانیه بگذارید و شماره‌ی AS را بررسی کنید.',
  nodes: [N('lan', 'LAN', 'pc', 70, 165), N('r', 'R1', 'router', 300, 165), N('r2', 'R2', 'router', 520, 165)],
  links: [['lan', 'r'], ['r', 'r2']], start: { nodes: ['lan', 'r', 'r2'], links: [['lan', 'r'], ['r', 'r2']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'فرایند EIGRP با AS 100 را بسازید.', 'router eigrp 100', X('router', ab('eigrp', 3), '100'), 'فرایند EIGRP ساخته شد.'),
    st(R1.R, 'شبکه‌ی 10.0.12.0/30 را اعلام کنید.', 'network 10.0.12.0 0.0.0.3', X(ab('network', 2), E('10.0.12.0'), E('0.0.0.3')), 'لینک به R2 در EIGRP آمد.'),
    st(R1.R, 'شبکه‌ی 192.168.10.0/24 را هم اعلام کنید.', 'network 192.168.10.0 0.0.0.255', X(ab('network', 2), E('192.168.10.0'), E('0.0.0.255')), 'شبکه‌ی کاربران هم اعلام شد.'),
    st(R1.R, 'اینترفیس g0/0 (کاربران) را passive کنید.', 'passive-interface gigabitEthernet0/0', X(ab('passive-interface', 4), gi('0/0')), 'این اینترفیس Hello نمی‌فرستد و همسایه نمی‌سازد.'),
    st(R1.R, 'جمع‌بندی خودکار را خاموش کنید.', 'no auto-summary', X('no', ab('auto-summary', 4)), 'در IOS جدید پیش‌فرض خاموش است، ولی بهتر است صریح باشد.'),
    st(R1.R, 'از حالت EIGRP خارج شوید.', 'exit', X(EXIT), 'برگشتیم به Global Configuration.'),
    st(R1.G, 'وارد اینترفیس g0/1 (لینک به R2) شوید.', 'interface gigabitEthernet0/1', X(IFC, gi('0/1')), 'اینترفیس همسایگی.'),
    st(R1.I, 'تایمر Hello را 2 ثانیه و Hold را 8 ثانیه بگذارید.', 'ip hello-interval eigrp 100 2', X('ip', ab('hello-interval', 5), ab('eigrp', 3), '100', '2'), 'Hello سریع‌تر می‌رود.'),
    st(R1.I, 'تایمر Hold را هم تنظیم کنید.', 'ip hold-time eigrp 100 8', X('ip', ab('hold-time', 5), ab('eigrp', 3), '100', '8'), 'تایمر Hold تنظیم شد.'),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'همسایه‌های EIGRP را ببینید.', 'show ip eigrp neighbors', X(SH, 'ip', ab('eigrp', 3), ab('neighbors', 2)), 'R2 باید همسایه باشد. ⚙️')
  ] }
];
