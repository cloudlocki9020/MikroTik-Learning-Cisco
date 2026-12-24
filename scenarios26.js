// ماموریت‌های آزمایشگاهی CCNP (سری جدید): همان سبک scenarios24 با prompt در هر مرحله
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
const hosts = h => ({ U: h + '>', P: h + '#', G: h + '(config)#', I: h + '(config-if)#', IR: h + '(config-if-range)#', SUB: h + '(config-subif)#', R: h + '(config-router)#', L: h + '(config-line)#', V: h + '(config-vlan)#', D: h + '(config-dhcp)#', RM: h + '(config-route-map)#', A: h + '(config-router-af)#' });
const base = { vendor: 'cisco' };
const R1 = hosts('R1'), R2 = hosts('R2'), SW1 = hosts('SW1');

module.exports = [
{ ...base, order: 155, slug: 'ccnp-vrf-lite', icon: '🧳', title: 'CCNP: VRF-Lite روی یک روتر', prompt: 'R1#',
  story: 'یک روتر باید دو مشتری (CUST-A و CUST-B) را با جدول مسیر جدا سرویس بدهد. VRF می‌سازید، اینترفیس‌ها را در VRF می‌گذارید و RDs و route-target‌ها را تعیین می‌کنید.',
  nodes: [N('a', 'CUST-A 192.168.10.0/24', 'pc', 70, 80), N('b', 'CUST-B 192.168.20.0/24', 'pc', 70, 250), N('r', 'R1 (VRF)', 'router', 330, 165), N('core', 'Core', 'cloud', 560, 165)],
  links: [['a', 'r'], ['b', 'r'], ['r', 'core']], start: { nodes: ['r'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'VRF مشتری اول را بسازید: CUST-A با RD 65001:10', 'ip vrf CUST-A', X('ip', 'vrf', 'CUST-A'), 'VRF ساخته شد.'),
    st(R1.P.replace('#', '(config-vrf)#'), 'RD آن را 65001:10 بگذارید.', 'rd 65001:10', X('rd', E('65001:10')), 'RD ثبت شد.'),
    st(R1.P.replace('#', '(config-vrf)#'), 'route-target export را 65001:10 کنید.', 'route-target export 65001:10', X(ab('route-target', 3), ab('export', 3), E('65001:10')), 'مسیرهای این VRF با این RT صادر می‌شوند.'),
    st(R1.P.replace('#', '(config-vrf)#'), 'route-target import را هم 65001:10 کنید.', 'route-target import 65001:10', X(ab('route-target', 3), ab('import', 3), E('65001:10')), 'مسیرهای دریافتی با همین RT پذیرفته می‌شوند.'),
    st(R1.P.replace('#', '(config-vrf)#'), 'از VRF خارج شوید.', 'exit', X(EXIT), 'برگشتیم به Global Configuration.'),
    st(R1.G, 'وارد اینترفیس g0/0 (سمت CUST-A) شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'اینترفیس مشتری اول.'),
    st(R1.I, 'اینترفیس را عضو VRF CUST-A کنید.', 'ip vrf forwarding CUST-A', X('ip', 'vrf', ab('forwarding', 4), 'CUST-A'), 'اینترفیس وارد VRF شد.'),
    st(R1.I, 'آدرس 192.168.10.1/24 را به آن بدهید.', 'ip address 192.168.10.1 255.255.255.0', X('ip', ab('address', 3), E('192.168.10.1'), E('255.255.255.0')), 'Gateway مشتری اول آماده است.', { nodes: ['a'], links: [['a', 'r']] }),
    st(R1.I, 'اینترفیس را روشن کنید.', 'no shutdown', X('no', SHUT), 'لینک بالا آمد.'),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی VRF تمام شد.'),
    st(R1.P, 'جدول مسیر VRF CUST-A را ببینید.', 'show ip route vrf CUST-A', X(SH, 'ip', ab('route', 1), 'vrf', 'CUST-A'), 'شبکه‌ی 192.168.10.0/24 در جدول این VRF است. 🧳')
  ] },

{ ...base, order: 156, slug: 'ccnp-bfd-ospf', icon: '⚡', title: 'CCNP: BFD روی همسایگی OSPF', prompt: 'R1#',
  story: 'قطع شدن لینک باید سریع‌تر از Hello OSPF فهمیده شود. BFD را روی اینترفیس‌ها روشن می‌کنید و به OSPF می‌گویید از آن استفاده کند.',
  nodes: [N('r1', 'R1', 'router', 120, 165), N('r2', 'R2', 'router', 380, 165), N('net', 'LAN', 'cloud', 570, 165)],
  links: [['r1', 'r2'], ['r2', 'net']], start: { nodes: ['r1', 'r2'], links: [['r1', 'r2']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'وارد اینترفیس g0/0 (لینک به R2) شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'اینترفیس همسایگی OSPF.'),
    st(R1.I, 'آدرس 10.0.12.1/30 را بدهید.', 'ip address 10.0.12.1 255.255.255.252', X('ip', ab('address', 3), E('10.0.12.1'), E('255.255.255.252')), 'آدرس لینک تنظیم شد.'),
    st(R1.I, 'BFD را روی اینترفیس روشن کنید.', 'bfd interval 100 min_rx 100 multiplier 3', X(ab('bfd', 3), ab('interval', 3), '100', ab('min_rx', 4), '100', ab('multiplier', 3), '3'), 'BFD با تایمر ۱۰۰ میلی‌ثانیه فعال شد.', W0),
    st(R1.I, 'از اینترفیس خارج شوید.', 'exit', X(EXIT), 'برگشتیم.'),
    st(R1.G, 'فرایند OSPF 1 را بسازید.', 'router ospf 1', X('router', ab('ospf', 1), '1'), 'وارد حالت (config-router)# شدیم.'),
    st(R1.R, 'شبکه‌ی 10.0.12.0/30 را در ناحیه 0 اعلام کنید.', 'network 10.0.12.0 0.0.0.3 area 0', X(ab('network', 2), E('10.0.12.0'), E('0.0.0.3'), ab('area', 1), '0'), 'اینترفیس در OSPF آمد.'),
    st(R1.R, 'Router-ID را 1.1.1.1 بگذارید.', 'router-id 1.1.1.1', X(ab('router-id', 3), E('1.1.1.1')), 'Router-ID تنظیم شد.'),
    st(R1.R, 'به Privileged EXEC برگردید.', 'end', X(END), 'آماده‌ی بررسی.'),
    st(R1.P, 'وضعیت BFD را ببینید.', 'show bfd neighbors', X(SH, ab('bfd', 3), ab('neighbors', 2)), 'همسایه‌ی BFD باید Up باشد. ⚡'),
    st(R1.P, 'همسایه‌های OSPF را ببینید.', 'show ip ospf neighbor', X(SH, 'ip', ab('ospf', 1), ab('neighbor', 2)), 'همسایه باید Full باشد.')
  ] },

{ ...base, order: 157, slug: 'ccnp-mpls-ldp', icon: '🏷️', title: 'CCNP: MPLS و LDP روی لینک هسته', prompt: 'R1#',
  story: 'روی لینک‌های هسته باید برچسب MPLS فعال شود. اینترفیس را با mpls ip روشن می‌کنید و LDP را می‌بینید.',
  nodes: [N('ce1', 'CE1', 'router', 70, 165), N('r', 'PE (R1)', 'router', 300, 165), N('p', 'P (R2)', 'router', 540, 165)],
  links: [['ce1', 'r'], ['r', 'p']], start: { nodes: ['r', 'p'], links: [['r', 'p']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'وارد اینترفیس g0/1 (لینک به P) شوید.', 'interface gigabitEthernet0/1', X(IFC, gi('0/1')), 'اینترفیس هسته.'),
    st(R1.I, 'آدرس 10.0.23.1/30 را بدهید.', 'ip address 10.0.23.1 255.255.255.252', X('ip', ab('address', 3), E('10.0.23.1'), E('255.255.255.252')), 'آدرس لینک هسته تنظیم شد.'),
    st(R1.I, 'MPLS را روی اینترفیس روشن کنید.', 'mpls ip', X('mpls', 'ip'), 'برچسب‌گذاری روی این لینک فعال شد.', W0, [w('^mpls label protocol', 'برای فعال کردن MPLS روی اینترفیس دستور mpls ip کافی است.')]),
    st(R1.I, 'اینترفیس را روشن کنید.', 'no shutdown', X('no', SHUT), 'لینک بالا آمد.'),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'همسایه‌های LDP را ببینید.', 'show mpls ldp neighbor', X(SH, 'mpls', ab('ldp', 3), ab('neighbor', 2)), 'همسایه‌ی LDP باید Up باشد. 🏷️'),
    st(R1.P, 'جدول برچسب‌ها را ببینید.', 'show mpls forwarding-table', X(SH, 'mpls', ab('forwarding-table', 4)), 'برچسب‌ها برای شبکه‌ها ثبت شده‌اند.')
  ] },

{ ...base, order: 158, slug: 'ccnp-ospf-summary', icon: '📦', title: 'CCNP: جمع‌بندی مسیرهای OSPF (Area Range)', prompt: 'R1#',
  story: 'چند شبکه‌ی /24 در ناحیه‌ی ۱ دارید. به‌جای اعلام همه، آن‌ها را در یک /22 جمع می‌کنید تا جدول مسیر سبک شود.',
  nodes: [N('a', 'ناحیه ۱ (چند /24)', 'cloud', 80, 165), N('r', 'R1 (ABR)', 'router', 330, 165), N('b', 'ناحیه ۰', 'cloud', 560, 165)],
  links: [['a', 'r'], ['r', 'b']], start: { nodes: ['r'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'فرایند OSPF 1 را بسازید.', 'router ospf 1', X('router', ab('ospf', 1), '1'), 'وارد حالت OSPF شدیم.'),
    st(R1.R, 'ناحیه‌ی ۱ را تعریف کنید.', 'area 1 range 192.168.0.0 255.255.252.0', X(ab('area', 1), '1', ab('range', 2), E('192.168.0.0'), E('255.255.252.0')), 'شبکه‌های ناحیه ۱ در یک /22 جمع شدند.', W0),
    st(R1.R, 'شبکه‌ی 192.168.4.0/24 را در ناحیه ۱ اعلام کنید.', 'network 192.168.4.0 0.0.0.255 area 1', X(ab('network', 2), E('192.168.4.0'), E('0.0.0.255'), ab('area', 1), '1'), 'این شبکه هم در ناحیه ۱ است.'),
    st(R1.R, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'جدول مسیر را ببینید؛ باید مسیر جمع‌شده را ببینید.', 'show ip route ospf', X(SH, 'ip', ab('route', 1), ab('ospf', 1)), 'مسیر 192.168.0.0/22 به‌جای چند /24 دیده می‌شود. 📦'),
    st(R1.P, 'خلاصه‌ی ناحیه‌ها را ببینید.', 'show ip ospf', X(SH, 'ip', ab('ospf', 1)), 'ناحیه‌ی ۱ به‌عنوان ABR شناخته شده است.')
  ] },

{ ...base, order: 159, slug: 'ccnp-bgp-local-pref', icon: '🎚️', title: 'CCNP: تنظیم BGP با Local Preference و AS-Path', prompt: 'R1#',
  story: 'دو مسیر به یک شبکه از دو ISP می‌رسد. با local-preference مسیر ISP اول را ترجیح می‌دهید و با prepend مسیر ISP دوم را کم‌جذاب‌تر می‌کنید.',
  nodes: [N('lan', 'LAN', 'pc', 70, 165), N('r', 'R1 (AS 65001)', 'router', 310, 165), N('isp1', 'ISP-1 (AS 65002)', 'cloud', 550, 80), N('isp2', 'ISP-2 (AS 65003)', 'cloud', 550, 250)],
  links: [['lan', 'r'], ['r', 'isp1'], ['r', 'isp2']], start: { nodes: ['r'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'یک ACL برای مسیرهای ISP-1 بسازید.', 'access-list 10 permit 203.0.113.0 0.0.0.255', X(ab('access-list', 4), '10', ab('permit', 1), E('203.0.113.0'), E('0.0.0.255')), 'مسیرهای ISP-1 انتخاب شدند.'),
    st(R1.G, 'یک route-map به نام PREF بسازید.', 'route-map PREF permit 10', X(ab('route-map', 3), 'PREF', ab('permit', 3), '10'), 'وارد حالت route-map شدیم.'),
    st(R1.RM, 'ACL 10 را به آن وصل کنید.', 'match ip address 10', X(ab('match', 3), 'ip', ab('address', 3), '10'), 'فقط مسیرهای ISP-1 مطابقت می‌کنند.'),
    st(R1.RM, 'local-preference را 200 بگذارید.', 'set local-preference 200', X(ab('set', 1), ab('local-preference', 4), '200'), 'این مسیرها ترجیح داده می‌شوند.', W0),
    st(R1.RM, 'از route-map خارج شوید.', 'exit', X(EXIT), 'برگشتیم.'),
    st(R1.G, 'BGP را با AS 65001 بسازید.', 'router bgp 65001', X('router', ab('bgp', 3), '65001'), 'فرایند BGP ساخته شد.'),
    st(R1.R, 'همسایه‌ی ISP-1 را معرفی کنید.', 'neighbor 10.0.1.2 remote-as 65002', X(ab('neighbor', 2), E('10.0.1.2'), ab('remote-as', 3), '65002'), 'همسایه‌ی اول ثبت شد.'),
    st(R1.R, 'route-map PREF را روی ورودی‌های این همسایه اعمال کنید.', 'neighbor 10.0.1.2 route-map PREF in', X(ab('neighbor', 2), E('10.0.1.2'), ab('route-map', 3), 'PREF', ab('in', 1)), 'مسیرهای ISP-1 با local-preference 200 می‌آیند.', { nodes: ['isp1'], links: [['r', 'isp1']] }),
    st(R1.R, 'همسایه‌ی ISP-2 را هم معرفی کنید.', 'neighbor 10.0.2.2 remote-as 65003', X(ab('neighbor', 2), E('10.0.2.2'), ab('remote-as', 3), '65003'), 'همسایه‌ی دوم ثبت شد.'),
    st(R1.R, 'با prepend مسیر ISP-2 را کم‌جذاب‌تر کنید.', 'neighbor 10.0.2.2 route-map PREPEND out', X(ab('neighbor', 2), E('10.0.2.2'), ab('route-map', 3), 'PREPEND', ab('out', 1)), 'AS-Path مسیرهای ISP-2 طولانی‌تر می‌شود.', { nodes: ['isp2'], links: [['r', 'isp2']] }),
    st(R1.R, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'مسیرهای BGP را ببینید.', 'show ip bgp', X(SH, 'ip', ab('bgp', 3)), 'مسیر ISP-1 باید بهترین (>) باشد. 🎚️')
  ] },

{ ...base, order: 160, slug: 'ccnp-qos-marking', icon: '🚦', title: 'CCNP: علامت‌گذاری DSCP و queue روی اینترفیس', prompt: 'R1#',
  story: 'ترافیک صوتی باید اول برود. با class-map و policy-map ترافیک را علامت می‌زنید و در اینترفیس اعمال می‌کنید.',
  nodes: [N('pc', 'کاربران', 'pc', 70, 165), N('r', 'R1', 'router', 310, 165), N('wan', 'WAN', 'cloud', 550, 165)],
  links: [['pc', 'r'], ['r', 'wan']], start: { nodes: ['pc', 'r'], links: [['pc', 'r']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'یک class-map برای ترافیک صوتی (UDP) بسازید.', 'class-map match-any VOICE', X(ab('class-map', 4), ab('match-any', 4), 'VOICE'), 'کلاس VOICE ساخته شد.'),
    st(R1.P.replace('#', '(config-cmap)#'), 'ترافیک UDP را به آن وصل کنید.', 'match access-group 100', X(ab('match', 3), ab('access-group', 3), '100'), 'ACL 100 معیار این کلاس است.'),
    st(R1.P.replace('#', '(config-cmap)#'), 'از class-map خارج شوید.', 'exit', X(EXIT), 'برگشتیم.'),
    st(R1.G, 'یک policy-map به نام WAN-QOS بسازید.', 'policy-map WAN-QOS', X(ab('policy-map', 3), 'WAN-QOS'), 'پالیسی ساخته شد.'),
    st(R1.P.replace('#', '(config-pmap)#'), 'کلاس VOICE را به پالیسی اضافه کنید.', 'class VOICE', X(ab('class', 1), 'VOICE'), 'کلاس وارد پالیسی شد.'),
    st(R1.P.replace('#', '(config-pmap-c)#'), 'DSCP را ef بگذارید (ترافیک صوتی).', 'set dscp ef', X(ab('set', 1), ab('dscp', 2), 'ef'), 'بسته‌های صوتی با DSCP EF علامت خوردند.'),
    st(R1.P.replace('#', '(config-pmap-c)#'), 'از پالیسی خارج شوید.', 'exit', X(EXIT), 'برگشتیم.'),
    st(R1.G, 'وارد اینترفیس WAN شوید.', 'interface gigabitEthernet0/1', X(IFC, gi('0/1')), 'اینترفیس خروجی.'),
    st(R1.I, 'پالیسی WAN-QOS را روی خروجی اعمال کنید.', 'service-policy output WAN-QOS', X(ab('service-policy', 3), ab('output', 3), 'WAN-QOS'), 'پالیسی روی ترافیک خروجی فعال شد.', { nodes: ['wan'], links: [['r', 'wan']] }),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'پالیسی‌ها را ببینید.', 'show policy-map interface', X(SH, ab('policy-map', 3), ab('interface', 3)), 'آمار کلاس VOICE باید دیده شود. 🚦')
  ] },

{ ...base, order: 161, slug: 'ccnp-dmvpn', icon: '🕸️', title: 'CCNP: DMVPN (mGRE و NHRP)', prompt: 'R1#',
  story: 'شعبه‌ها باید بدون IP ثابت با هم یک تونل مشترک بسازند. اینترفیس Tunnel با mode gre multipoint و NHRP را می‌سازید.',
  nodes: [N('hq', 'Hub', 'router', 300, 80), N('sp1', 'Spoke-1', 'router', 90, 250), N('sp2', 'Spoke-2', 'router', 520, 250)],
  links: [['hq', 'sp1'], ['hq', 'sp2']], start: { nodes: ['hq'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'اینترفیس Tunnel0 را بسازید.', 'interface tunnel 0', X(IFC, ab('tunnel', 2), '0'), 'وارد حالت (config-if)# شدیم.'),
    st(R1.I, 'آدرس تونل را 10.10.10.1/24 بدهید.', 'ip address 10.10.10.1 255.255.255.0', X('ip', ab('address', 3), E('10.10.10.1'), E('255.255.255.0')), 'آدرس تونل تنظیم شد.'),
    st(R1.I, 'حالت mGRE را فعال کنید.', 'tunnel mode gre multipoint', X(ab('tunnel', 2), ab('mode', 1), 'gre', ab('multipoint', 3)), 'تونل چندنقطه‌ای شد.', W0, [w('tunnel mode gre point-to-point', 'برای DMVPN باید multipoint باشد، نه point-to-point.')]),
    st(R1.I, 'NHRP network-id را 100 بگذارید.', 'ip nhrp network-id 100', X('ip', ab('nhrp', 2), ab('network-id', 4), '100'), 'شبکه‌ی NHRP مشخص شد.'),
    st(R1.I, 'NHRP را روی آدرس IP عمومی روتر ثبت کنید.', 'ip nhrp map 10.10.10.1 203.0.113.5', X('ip', ab('nhrp', 2), ab('map', 1), E('10.10.10.1'), E('203.0.113.5')), 'آدرس عمومی Hub ثبت شد.'),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'اینترفیس تونل را ببینید.', 'show interface tunnel 0', X(SH, IFC, ab('tunnel', 2), '0'), 'تونل بالا آمده و IP دارد. 🕸️'),
    st(R1.P, 'وضعیت NHRP را ببینید.', 'show ip nhrp', X(SH, 'ip', ab('nhrp', 2)), 'ثبت‌های NHRP باید دیده شوند.')
  ] },

{ ...base, order: 162, slug: 'ccnp-port-security', icon: '🔒', title: 'CCNP: امنیت پورت سوئیچ (Port-Security)', prompt: 'SW1#',
  story: 'روی پورت کاربر نباید بیش از یک MAC بیاید. Port-Security را با sticky و violation restrict تنظیم می‌کنید.',
  nodes: [N('pc1', 'PC-1', 'pc', 80, 80), N('pc2', 'PC-2', 'pc', 80, 250), N('sw', 'SW1', 'switch', 340, 165), N('r', 'R1', 'router', 560, 165)],
  links: [['pc1', 'sw'], ['pc2', 'sw'], ['sw', 'r']], start: { nodes: ['sw'], links: [] },
  steps: [
    st(SW1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(SW1.G, 'وارد اینترفیس g0/1 (پورت کاربر) شوید.', 'interface gigabitEthernet0/1', X(IFC, gi('0/1')), 'پورت کاربر انتخاب شد.'),
    st(SW1.I, 'Port-Security را روشن کنید.', 'switchport port-security', X(ab('switchport', 3), ab('port-security', 4)), 'امنیت پورت فعال شد.', W0),
    st(SW1.I, 'حداکثر یک MAC مجاز کنید.', 'switchport port-security maximum 1', X(ab('switchport', 3), ab('port-security', 4), ab('maximum', 3), '1'), 'فقط یک دستگاه مجاز است.'),
    st(SW1.I, 'MAC مجاز را خودکار (sticky) یاد بگیرید.', 'switchport port-security mac-address sticky', X(ab('switchport', 3), ab('port-security', 4), ab('mac-address', 3), ab('sticky', 2)), 'MAC اولین دستگاه ذخیره می‌شود.'),
    st(SW1.I, 'در صورت تخلف، پورت را ببندید (restrict).', 'switchport port-security violation restrict', X(ab('switchport', 3), ab('port-security', 4), ab('violation', 3), ab('restrict', 3)), 'تخلف ثبت می‌شود و ترافیک بسته می‌شود.'),
    st(SW1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(SW1.P, 'وضعیت Port-Security را ببینید.', 'show port-security interface gigabitEthernet0/1', X(SH, ab('port-security', 4), IFC, gi('0/1')), 'MAC sticky و حداکثر ۱ ثبت شده است. 🔒'),
    st(SW1.P, 'آدرس‌های امن را ببینید.', 'show port-security address', X(SH, ab('port-security', 4), ab('address', 3)), 'لیست MACهای مجاز دیده می‌شود.')
  ] },

{ ...base, order: 163, slug: 'ccnp-vrrp-ipv6', icon: '🧿', title: 'CCNP: Gateway یدکی با HSRP نسخه ۲', prompt: 'R1#',
  story: 'Gateway مجازی با HSRPv2 و گروه 10: آدرس مجازی، اولویت و preempt را تنظیم می‌کنید و درستی آن را با show standby می‌بینید.',
  nodes: [N('pc', 'LAN', 'pc', 70, 165), N('r1', 'R1', 'router', 300, 80), N('r2', 'R2', 'router', 300, 250)],
  links: [['pc', 'r1'], ['pc', 'r2'], ['r1', 'r2']], start: { nodes: ['pc', 'r1', 'r2'], links: [['pc', 'r1'], ['pc', 'r2']] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'وارد اینترفیس g0/0 (LAN) شوید.', 'interface gigabitEthernet0/0', X(IFC, gi('0/0')), 'اینترفیس شبکه‌ی داخلی.'),
    st(R1.I, 'آدرس 192.168.30.2/24 را بدهید.', 'ip address 192.168.30.2 255.255.255.0', X('ip', ab('address', 3), E('192.168.30.2'), E('255.255.255.0')), 'آدرس واقعی R1 تنظیم شد.'),
    st(R1.I, 'نسخه‌ی HSRP را ۲ بگذارید.', 'standby version 2', X(ab('standby', 4), ab('version', 3), '2'), 'HSRPv2 فعال شد.'),
    st(R1.I, 'گروه 10 را با IP مجازی 192.168.30.1 بسازید.', 'standby 10 ip 192.168.30.1', X(ab('standby', 4), '10', ab('ip', 2), E('192.168.30.1')), 'Gateway مجازی ساخته شد.'),
    st(R1.I, 'اولویت را 120 بگذارید.', 'standby 10 priority 120', X(ab('standby', 4), '10', ab('priority', 3), '120'), 'R1 از R2 بالاتر است.'),
    st(R1.I, 'Preempt را روشن کنید.', 'standby 10 preempt', X(ab('standby', 4), '10', ab('preempt', 3)), 'R1 جای خود را پس می‌گیرد.'),
    st(R1.I, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'وضعیت HSRP را ببینید.', 'show standby brief', X(SH, ab('standby', 4), ab('brief', 1)), 'R1 باید Active باشد. 🧿'),
    st(R1.P, 'همسایه‌های HSRP را ببینید.', 'show standby neighbors', X(SH, ab('standby', 4), ab('neighbors', 2)), 'R2 باید به‌عنوان همسایه دیده شود.')
  ] },

{ ...base, order: 164, slug: 'ccnp-route-map-filter', icon: '🧹', title: 'CCNP: فیلتر مسیرهای OSPF با Distribute-List', prompt: 'R1#',
  story: 'یکی از شبکه‌های ناحیه نباید به هسته اعلام شود. با ACL و distribute-list آن را از OSPF بیرون می‌گذارید.',
  nodes: [N('a', 'شبکه‌ی داخلی', 'cloud', 80, 165), N('r', 'R1 (ABR)', 'router', 330, 165), N('b', 'هسته', 'cloud', 560, 165)],
  links: [['a', 'r'], ['r', 'b']], start: { nodes: ['r'], links: [] },
  steps: [
    st(R1.P, 'وارد Global Configuration شوید.', 'configure terminal', X(CONF), 'آماده‌ی پیکربندی.'),
    st(R1.G, 'ACL 20 را برای بستن شبکه‌ی 10.10.10.0/24 بسازید.', 'access-list 20 deny 10.10.10.0 0.0.0.255', X(ab('access-list', 4), '20', ab('deny', 2), E('10.10.10.0'), E('0.0.0.255')), 'این شبکه در ACL deny شد.'),
    st(R1.G, 'بقیه‌ی شبکه‌ها را اجازه بدهید.', 'access-list 20 permit any', X(ab('access-list', 4), '20', ab('permit', 1), 'any'), 'سایر شبکه‌ها آزادند.'),
    st(R1.G, 'فرایند OSPF 1 را بسازید.', 'router ospf 1', X('router', ab('ospf', 1), '1'), 'وارد حالت OSPF شدیم.'),
    st(R1.R, 'distribute-list را روی خروجی و ACL 20 اعمال کنید.', 'distribute-list 20 out', X(ab('distribute-list', 4), '20', ab('out', 1)), 'شبکه‌ی بسته‌شده اعلام نمی‌شود.', W0, [w('^distribute-list 20 in$', 'برای فیلتر در خروجی باید out باشد.')]),
    st(R1.R, 'شبکه‌ی 10.10.10.0/24 را اعلام کنید تا فیلتر آن را بگیرد.', 'network 10.10.10.0 0.0.0.255 area 0', X(ab('network', 2), E('10.10.10.0'), E('0.0.0.255'), ab('area', 1), '0'), 'این شبکه در ACL بسته می‌شود.'),
    st(R1.R, 'به Privileged EXEC برگردید.', 'end', X(END), 'پیکربندی تمام شد.'),
    st(R1.P, 'جدول مسیر OSPF را ببینید.', 'show ip route ospf', X(SH, 'ip', ab('route', 1), ab('ospf', 1)), 'شبکه‌ی 10.10.10.0/24 نباید در جدول باشد. 🧹')
  ] }
];
