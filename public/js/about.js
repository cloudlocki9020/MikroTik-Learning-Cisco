// سرفصل‌های عمومی دوره‌ی MTCNA و پوشش آن‌ها در این سایت (full=درس یا ماموریت کامل، part=فقط اشاره یا سؤال آزمون، none=پوشش ندارد)
const SYLLABUS = [
  { t: 'مقدمه و دسترسی به روتر', icon: '🔑', items: [
    { n: 'Winbox و اولین اتصال', s: 'full', l: ['winbox-first-config'], m: ['secure-router', 'user-groups'] },
    { n: 'خط فرمان (CLI) و دسترسی با MAC', s: 'full', l: ['cli-mac-access', 'winbox-first-config', 'access-hardening'], m: ['cli-basics', 'final-secure', 'ssh-keys'] },
    { n: 'WebFig و Quick Set', s: 'part', l: ['webfig-quickset', 'access-hardening'], m: ['service-hardening'] },
    { n: 'بکاپ و Export', s: 'full', l: ['tools-backup', 'logging-scheduler'], m: ['final-office', 'backup-restore', 'scheduler-backup'] },
    { n: 'به‌روزرسانی، Netinstall و لایسنس', s: 'full', l: ['upgrade-license'], m: ['upgrade'] }] },
  { t: 'شبکه پایه', icon: '🧅', items: [
    { n: 'مدل OSI و TCP/IP', s: 'full', l: ['osi-tcpip'], m: ['ping-trace'] },
    { n: 'ARP', s: 'full', l: ['arp-dns', 'layer2-security'], m: ['arp-security'] },
    { n: 'مبانی IPv6', s: 'part', l: ['ipv6-intro'], m: ['ipv6-basic'] },
    { n: 'آدرس‌دهی IP و زیرشبکه', s: 'full', l: ['ip-dhcp', 'subnetting'], m: ['cafe', 'subnet-plan'] }] },
  { t: 'DHCP و DNS', icon: '📡', items: [
    { n: 'سرور DHCP', s: 'full', l: ['ip-dhcp', 'layer2-security'], m: ['dhcp-down', 'dhcp-static', 'wan-dhcp', 'rogue-dhcp'] },
    { n: 'DHCP Relay', s: 'full', l: ['dhcp-relay-branches'], m: ['dhcp-relay'] },
    { n: 'DNS روتر و رکورد ایستا', s: 'full', l: ['arp-dns'], m: ['family-dns'] }] },
  { t: 'Bridge و VLAN', icon: '🌉', items: [
    { n: 'Bridge و جدول MAC', s: 'full', l: ['bridge-switch'], m: ['office', 'bridge-setup', 'mac-filter'] },
    { n: 'STP و جلوگیری از حلقه', s: 'full', l: ['stp-bridge'], m: ['stp-loop'] },
    { n: 'VLAN', s: 'full', l: ['vlan'], m: ['vlan', 'vlan-trunk', 'final-vlan-routing'] }] },
  { t: 'مسیریابی', icon: '🛣️', items: [
    { n: 'مسیر ایستا و مسیر پیش‌فرض', s: 'full', l: ['static-routing'], m: ['troubleshoot', 'static-routes', 'wan-static'] },
    { n: 'اتصال به ISP (DHCP Client، PPPoE، IP ثابت)', s: 'full', l: ['wan-types'], m: ['wan-dhcp', 'pppoe-client', 'wan-static'] },
    { n: 'Failover دو ISP', s: 'full', l: ['failover', 'vrrp-basics', 'pcc-load-balance'], m: ['load-balance', 'vrrp-ha', 'pcc-balance', 'netwatch-failover'] }] },
  { t: 'وایرلس', icon: '📶', items: [
    { n: 'SSID، باند، کانال و WPA2', s: 'full', l: ['wireless', 'wifi-planning'], m: ['cafe', 'guest-wifi', 'wifi-channel'] },
    { n: 'حالت‌های وایرلس (AP، Station، Bridge)', s: 'full', l: ['wireless-modes'], m: ['wireless-station'] }] },
  { t: 'فایروال و NAT', icon: '🔥', items: [
    { n: 'Masquerade و قوانین filter', s: 'full', l: ['nat-firewall', 'firewall-advanced'], m: ['firewall-lock', 'office', 'firewall-ruleset', 'interface-lists'] },
    { n: 'Port Forward (dst-nat)', s: 'full', l: ['port-forward', 'nat-advanced'], m: ['port-forward', 'hairpin-nat', 'nat-1to1'] },
    { n: 'Address List و Connection Tracking', s: 'full', l: ['address-list-conntrack', 'firewall-advanced'], m: ['address-list', 'anti-dos', 'port-knocking', 'firewall-raw', 'fasttrack', 'time-block'] }] },
  { t: 'QoS و پهنای‌باند', icon: '🚦', items: [
    { n: 'Simple Queue و Burst', s: 'full', l: ['queue-qos'], m: ['office', 'queue-child', 'burst'] },
    { n: 'PCQ و تقسیم عادلانه', s: 'full', l: ['queue-tree-pcq'], m: ['pcq'] },
    { n: 'Queue Tree و Mangle برای QoS', s: 'full', l: ['queue-tree-pcq', 'mangle-marking'], m: ['queue-tree', 'mangle'] }] },
  { t: 'تونل و احراز هویت', icon: '🔐', items: [
    { n: 'WireGuard', s: 'full', l: ['vpn-wireguard'], m: ['branches', 'wg-roadwarrior', 'wg-keepalive'] },
    { n: 'PPPoE و Hotspot', s: 'full', l: ['hotspot-pppoe'], m: ['hotspot', 'pppoe', 'hotspot-walled', 'pppoe-client', 'hotspot-profiles', 'pppoe-plans'] },
    { n: 'PPTP، L2TP، SSTP و IPsec', s: 'part', l: ['tunnels-ppp'], m: ['l2tp-server'] }] },
  { t: 'ابزارها و متفرقه', icon: '🧰', items: [
    { n: 'Ping، Traceroute و Torch', s: 'full', l: ['tools-backup'], m: ['traffic-hunt'] },
    { n: 'لاگ و Syslog', s: 'full', l: ['tools-backup', 'logging-scheduler'], m: ['syslog'] },
    { n: 'Netwatch و ایمیل هشدار', s: 'full', l: ['netwatch-monitoring'], m: ['netwatch', 'netwatch-failover', 'email-alert'] },
    { n: 'NTP و ساعت', s: 'full', l: ['ntp-time'], m: ['ntp-clock', 'ntp-server'] },
    { n: 'Packet Sniffer، SNMP و Graphing', s: 'full', l: ['monitoring-tools'], m: ['monitoring-tools', 'bandwidth-test'] },
    { n: 'Profiler و The Dude', s: 'part', l: ['profiler-dude'], m: ['cpu-profile'] }] }
];

async function aboutPage() {
  const custom = await fetch('/api/syllabus').then(r => r.json()).catch(() => ({ value: null }));
  const S = custom.value || SYLLABUS;
  const [ls, ms] = await Promise.all([fetch('/api/lessons').then(r => r.json()).catch(() => []), fetch('/api/scenarios').then(r => r.json()).catch(() => [])]);
  const L = Object.fromEntries(ls.map(l => [l.slug, l])), M = Object.fromEntries(ms.map(m => [m.slug, m])), dn = done();
  const items = S.flatMap(m => m.items), w = { full: 1, part: .5, none: 0 };
  const pct = Math.round(items.reduce((t, i) => t + w[i.s], 0) / items.length * 100);
  const cnt = k => items.filter(i => i.s === k).length;
  const ST = { full: ['پوشش کامل', 'ok'], part: ['پوشش جزئی', 'part'], none: ['پوشش ندارد', 'none'] };
  app.innerHTML = `<h1>📋 سرفصل‌های دوره</h1>
  <p class="lead">این فهرست بر پایه‌ی سرفصل‌های عمومی دوره‌ی MTCNA نوشته شده و نشان می‌دهد هر موضوع در این سایت کجا آموزش داده می‌شود. برای نسخه‌ی رسمی و به‌روز به سایت MikroTik مراجعه کنید.</p>
  <section class="prof"><div class="ring"><svg viewBox="0 0 120 120"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" cx="60" cy="60" r="54" stroke-dasharray="${pct * 3.393} 339.3" transform="rotate(-90 60 60)"/></svg><b>${pct}٪</b></div>
  <div><h2 style="margin:0">پوشش سرفصل‌ها</h2><p class="muted">${cnt('full')} موضوع کامل · ${cnt('part')} جزئی · ${cnt('none')} بدون پوشش</p>
  <p class="muted">موضوع‌های بدون پوشش را در منابع رسمی MikroTik بخوانید.</p></div></section>
  ${S.map(m => `<section class="syl"><h2>${esc(m.icon || '')} ${esc(m.t)}</h2>${m.items.map(i => `<div class="syl-row"><span class="stdot ${ST[i.s][1]}" title="${ST[i.s][0]}"></span><div><b>${esc(i.n)}</b> <small class="muted">${ST[i.s][0]}</small>
    <div class="chips">${(i.l || []).filter(s => L[s]).map(s => `<a class="pchip ${dn.includes(s) ? 'ok' : ''}" href="#/${s}">${dn.includes(s) ? '✓' : '📖'} ${esc(L[s].title)}</a>`).join('')}${(i.m || []).filter(s => M[s]).map(s => `<a class="pchip" href="#/lab/${s}">${M[s].icon} ${esc(M[s].title)}</a>`).join('')}</div></div></div>`).join('')}</section>`).join('')}
  <p class="muted" style="margin-top:20px">درس‌ها و ماموریت‌های «پیشرفته» (Mangle، OSPF) از سرفصل MTCNA بیرون‌اند و جداگانه به‌عنوان تکمیل آمده‌اند.</p>`;
}
