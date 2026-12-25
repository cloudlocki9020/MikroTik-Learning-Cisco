// دسته‌بندی درس‌ها و ماموریت‌ها + توابع خالص جستجو و فیلتر (بدون DOM تا قابل آزمون باشد)
const CATS = [
  { id: 'start', t: 'شروع و مدیریت روتر', icon: '🧰', lessons: ['winbox-first-config', 'cli-mac-access', 'webfig-quickset', 'upgrade-license', 'tools-backup', 'logging-scheduler', 'ntp-time', 'routeros-scripting', 'netinstall-upgrade', 'mtcna-packet-flow', 'mtcna-device-mode', 'mtcna-ro-mon', 'mtcna-back-to-home', 'mtcna-supout-support', 'mtcna-routeros-upgrade'] },
  { id: 'basics', t: 'شبکه و آدرس‌دهی', icon: '🌐', lessons: ['osi-tcpip', 'subnetting', 'arp-dns', 'ip-dhcp', 'dhcp-relay-branches', 'dhcp-server-options', 'ipv6-intro', 'bridge-switch', 'stp-bridge', 'vlan', 'mtcewe-switch-chip', 'mtcewe-bridge-vlan-switch', 'mtcewe-bonding-lacp', 'mtcewe-bridge-stp', 'mtcewe-port-isolation', 'mtcewe-switch-qos-port'] },
  { id: 'routing', t: 'مسیریابی و اتصال به ISP', icon: '🛣️', lessons: ['static-routing', 'wan-types', 'failover'] },
  { id: 'mtcre', t: 'مسیریابی حرفه‌ای (MTCRE)', icon: '🧭', lessons: ['routing-fundamentals', 'policy-routing-rules', 'ospf-intro', 'ospf-multiarea', 'ospf-redistribute', 'bgp-basics', 'switching-advanced', 'mangle-marking', 'vrrp-basics', 'pcc-load-balance', 'mtcre-ecmp-failover', 'mtcre-vrf-basics', 'mtcre-bgp-filter', 'mtcre-ospf-authentication'] },
  { id: 'security', t: 'فایروال، NAT و امنیت', icon: '🧱', lessons: ['nat-firewall', 'port-forward', 'nat-advanced', 'address-list-conntrack', 'firewall-advanced', 'access-hardening', 'layer2-security', 'firewall-mangle-basics', 'mtcse-hardening', 'mtcse-layer2-attack', 'mtcse-firewall-hardening', 'mtcse-vpn-security'] },
  { id: 'wifi', t: 'وایرلس', icon: '📶', lessons: ['wireless', 'wireless-modes', 'wifi-planning', 'mtcwe-wireless-ap-basic', 'mtcwe-wireless-nstreme', 'mtcwe-wireless-pmp', 'mtcwe-wireless-roam', 'mtcwe-wireless-bridge-client', 'mtcna-wireless-wps-acl', 'mtcna-wireless-80211ax'] },
  { id: 'vpn', t: 'VPN و تونل', icon: '🔐', lessons: ['vpn-wireguard', 'tunnels-ppp'] },
  { id: 'bw', t: 'پهنای‌باند، کاربران و نظارت', icon: '📊', lessons: ['queue-qos', 'queue-tree-pcq', 'hotspot-pppoe', 'monitoring-tools', 'netwatch-monitoring', 'profiler-dude', 'mtctce-mangle-mark', 'mtctce-queue-tree', 'mtctce-pcc-load-balance', 'mtctce-queue-simple-limit', 'mtcume-user-manager', 'mtcume-hotspot-profiles'] }
,
  { id: 'attack', t: 'حملات شبکه و امن‌سازی', icon: '🕷️', lessons: ['sec-attack-types', 'sec-recon-scanning', 'sec-password-attack', 'sec-mitm-arp', 'sec-dos-ddos', 'sec-l2-attacks', 'sec-dns-attack', 'sec-wireless-attack', 'sec-social-engineering', 'sec-exploit-malware', 'sec-hardening-checklist', 'sec-tls-crypto-attack', 'sec-wifi-wpa-attack', 'sec-web-attack', 'sec-email-spoof-dmarc', 'sec-privesc-pivoting', 'sec-ids-ips-suricata', 'sec-incident-response', 'sec-routing-attack', 'sec-vpn-attack', 'sec-cloud-container-attack', 'sec-ot-iot-attack', 'sec-red-team-blue-team'] },
  { id: 'cisco-base', t: 'مبانی IOS و سوئیچینگ', icon: '🔌', lessons: ['ccna-ios-basics', 'ccna-interfaces', 'ccna-vlans-trunks', 'ccna-stp-etherchannel', 'ccna-l3-switching', 'ccna-switch-security'] },
  { id: 'cisco-route', t: 'مسیریابی و کنترل ترافیک', icon: '🧭', lessons: ['ccna-static-routing', 'ccna-ospf', 'ccna-acl', 'ccna-nat'] },
  { id: 'cisco-svc', t: 'سرویس‌ها، امنیت و IPv6', icon: '🛡️', lessons: ['ccna-ip-services', 'ccna-device-security', 'ccna-ipv6', 'ccna-management', 'ccna-vlsm-troubleshoot', 'ccna-wireless-qos', 'ccna-wireless', 'ccna-qos', 'ccna-cdp-lldp', 'ccna-dhcp-server', 'ccna-port-security', 'ccna-hsrp', 'ccna-etherchannel-lacp', 'ccna-dhcp-snooping', 'ccna-ipv6-slaac', 'ccna-syslog-ntp', 'ccna-snmp-netflow', 'ccna-aaa-tacacs', 'ccna-automation-sdn', 'ccna-rest-api-json', 'ccna-ansible-terraform', 'ccna-ai-ml-networking', 'ccna-virtualization-vrf', 'ccna-spine-leaf-cabling'] }
,
  { id: 'cisco-pro', t: 'مسیریابی و دسترسی‌پذیری حرفه‌ای (Cisco)', icon: '🏢', lessons: ['ccnp-ospf-advanced', 'ccnp-eigrp', 'ccnp-hsrp', 'ccnp-bgp', 'ccnp-route-control', 'ccnp-vrf', 'ccnp-bfd', 'ccnp-mpls', 'ccnp-dmvpn', 'ccnp-vrrp', 'ccnp-qos', 'ccnp-ospf-nssa', 'ccnp-bgp-communities', 'ccnp-sdwan-sdaccess', 'ccnp-lisp-vxlan', 'ccnp-multicast', 'ccnp-netconf-restconf', 'ccnp-ipsla-span', 'ccnp-copp-trustsec'] }
];
const FINAL_CAT = { id: 'final', t: 'آزمون‌های پایانی', icon: '🏁' };
const OTHER_CAT = { id: 'other', t: 'سایر', icon: '📚' };

// مسیرهای آموزشی. درس‌های هر مسیر به‌جز MTCNA با پیشوند level (مثلاً «MTCRE · بخش ۳») یا با فهرست TRACK_SLUGS مشخص می‌شوند
const TRACKS = [
  { id: 'core', t: 'MTCNA', icon: '🎓' },
  { id: 'adv', t: 'پیشرفته', icon: '🚀' },
  { id: 'mtcre', t: 'MTCRE', icon: '🛣️' },
  { id: 'ccna', t: 'CCNA', icon: '🌐' },
  { id: 'mtcwe', t: 'MTCWE', icon: '📶' },
  { id: 'mtcse', t: 'MTCSE', icon: '🛡️' },
  { id: 'mtctce', t: 'MTCTCE', icon: '🚦' },
  { id: 'mtcume', t: 'MTCUME', icon: '👤' },
  { id: 'mtcewe', t: 'MTCEWE', icon: '⚙️' },
  { id: 'ccnp', t: 'CCNP', icon: '🏢' },
  { id: 'attack', t: 'امنیت و حملات', icon: '🕷️' }
];
// درس‌هایی که قبلاً «پیشرفته» بودند ولی در برنامه‌ی MTCRE (مسیریابی) می‌گنجند؛ با slug مشخص می‌شوند تا دیتابیس‌های قدیمی هم درست شوند
const TRACK_SLUGS = { attack: ['sec-attack-types', 'sec-recon-scanning', 'sec-password-attack', 'sec-mitm-arp', 'sec-dos-ddos', 'sec-l2-attacks', 'sec-dns-attack', 'sec-wireless-attack', 'sec-social-engineering', 'sec-exploit-malware', 'sec-hardening-checklist', 'sec-tls-crypto-attack', 'sec-wifi-wpa-attack', 'sec-web-attack', 'sec-email-spoof-dmarc', 'sec-privesc-pivoting', 'sec-ids-ips-suricata', 'sec-incident-response', 'sec-routing-attack', 'sec-vpn-attack', 'sec-cloud-container-attack', 'sec-ot-iot-attack', 'sec-red-team-blue-team'], mtcre: ['switching-advanced', 'ospf-intro', 'mangle-marking', 'vrrp-basics', 'pcc-load-balance', 'routing-fundamentals', 'policy-routing-rules', 'ospf-multiarea', 'ospf-redistribute', 'bgp-basics', 'mtcre-ecmp-failover', 'mtcre-vrf-basics', 'mtcre-bgp-filter', 'mtcre-ospf-authentication'], mtcwe: ['mtcwe-wireless-ap-basic', 'mtcwe-wireless-nstreme', 'mtcwe-wireless-pmp', 'mtcwe-wireless-roam', 'mtcwe-wireless-bridge-client'], mtcse: ['mtcse-hardening', 'mtcse-layer2-attack', 'mtcse-firewall-hardening', 'mtcse-vpn-security'], mtctce: ['mtctce-mangle-mark', 'mtctce-queue-tree', 'mtctce-pcc-load-balance', 'mtctce-queue-simple-limit'], mtcume: ['mtcume-user-manager', 'mtcume-hotspot-profiles'], mtcewe: ['mtcewe-switch-chip', 'mtcewe-bridge-vlan-switch', 'mtcewe-bonding-lacp', 'mtcewe-bridge-stp', 'mtcewe-port-isolation', 'mtcewe-switch-qos-port'], ccna: ['ccna-ios-basics', 'ccna-interfaces', 'ccna-vlans-trunks', 'ccna-stp-etherchannel', 'ccna-static-routing', 'ccna-ospf', 'ccna-acl', 'ccna-nat', 'ccna-ip-services', 'ccna-device-security', 'ccna-ipv6', 'ccna-l3-switching', 'ccna-switch-security', 'ccna-management', 'ccna-vlsm-troubleshoot', 'ccna-wireless-qos', 'ccna-cdp-lldp', 'ccna-dhcp-server', 'ccna-port-security', 'ccna-hsrp', 'ccna-etherchannel-lacp', 'ccna-dhcp-snooping', 'ccna-ipv6-slaac', 'ccna-syslog-ntp', 'ccna-snmp-netflow', 'ccna-aaa-tacacs', 'ccna-automation-sdn', 'ccna-rest-api-json', 'ccna-ansible-terraform', 'ccna-ai-ml-networking', 'ccna-virtualization-vrf', 'ccna-spine-leaf-cabling'], ccnp: ['ccnp-ospf-advanced', 'ccnp-eigrp', 'ccnp-hsrp', 'ccnp-bgp', 'ccnp-route-control', 'ccnp-vrf', 'ccnp-bfd', 'ccnp-mpls', 'ccnp-dmvpn', 'ccnp-vrrp', 'ccnp-qos', 'ccnp-ospf-nssa', 'ccnp-bgp-communities', 'ccnp-sdwan-sdaccess', 'ccnp-lisp-vxlan', 'ccnp-multicast', 'ccnp-netconf-restconf', 'ccnp-ipsla-span', 'ccnp-copp-trustsec'] };
const trackOf = l => {
  for (const [t, slugs] of Object.entries(TRACK_SLUGS)) if (slugs.includes(l.slug)) return t;
  const m = /^(MTCRE|MTCWE|MTCSE|MTCTCE|MTCUME|MTCEWE|CCNA|CCNP|SEC|پیشرفته)/.exec(l.level || '');
  return m ? { MTCRE: 'mtcre', MTCWE: 'mtcwe', MTCSE: 'mtcse', MTCTCE: 'mtctce', MTCUME: 'mtcume', MTCEWE: 'mtcewe', CCNA: 'ccna', CCNP: 'ccnp', SEC: 'attack', 'پیشرفته': 'adv' }[m[1]] : 'core';
};

const catOfLesson = slug => CATS.find(c => c.lessons.includes(slug)) || null;
// دسته‌ی ماموریت: آزمون پایانی، وگرنه دسته‌ی اولین درسی که آن را به‌عنوان تمرین معرفی می‌کند
const catOfMission = (m, labFor) => {
  if (/آزمون پایانی|ماموریت نهایی/.test(m.title || '')) return FINAL_CAT;
  for (const [lesson, list] of Object.entries(labFor || {})) if (list.includes(m.slug)) { const c = catOfLesson(lesson); if (c) return c; }
  return null;
};

// نرمال‌سازی فارسی برای جستجو: ی و ک عربی، نیم‌فاصله و حروف بزرگ و کوچک
const norm = s => String(s || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u064b-\u065f]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
// نسخه‌ی بی‌فاصله: برای وقتی کاربر «امن‌سازی» یا «امن سازی» می‌نویسد ولی عنوان «امنسازی» است (و برعکس)
const squash = s => norm(s).replace(/ /g, '');
const missionLen = n => (n <= 4 ? 'کوتاه' : n <= 7 ? 'متوسط' : 'طولانی');

// معادل‌های لاتین برای املای فارسی اصطلاح‌ها (عنوان‌ها معمولاً لاتین‌اند: «وایرگارد» ← wireguard)
const ALIAS = [['وایرگارد', 'wireguard'], ['اوسپیاف', 'ospf'], ['وی پی ان', 'vpn'], ['وی لن', 'vlan'], ['ان ای تی', 'nat'], ['دی اچ سی پی', 'dhcp'],
  ['پی پی پی او ای', 'pppoe'], ['وای فای', 'wi-fi'], ['وایفای', 'wi-fi'], ['میکروتیک', 'mikrotik'], ['آی پی', 'ip'], ['ای پی', 'ip']].map(([a, b]) => [norm(a), b]);
// فهرست «جمله‌های جستجو»: خود پرسش و نسخه‌هایی که اصطلاح فارسی در آن‌ها با معادل لاتین عوض شده است
const variants = q => {
  const n = norm(q), out = [n];
  for (const [a, b] of ALIAS) if (n.includes(a)) out.push(n.replace(a, b));
  return [...new Set(out)].map(v => v.split(' ').filter(Boolean)).filter(t => t.length);
};

const filterMissions = (list, f, stars, catOf) => {
  const vs = variants(f.q);
  return list.filter(m => {
    if (f.st === 'todo' && stars[m.slug]) return false;
    if (f.st === 'done' && !stars[m.slug]) return false;
    if (f.cat && f.cat !== 'all') { const c = catOf(m); if (!c || c.id !== f.cat) return false; }
    if (vs.length) { const hay = norm(m.title + ' ' + (m.story || '')), hay2 = squash(m.title + ' ' + (m.story || '')); if (!vs.some(toks => toks.every(t => hay.includes(t)) || hay2.includes(toks.join('')))) return false; }
    return true;
  });
};

// جستجوی سریع (Ctrl+K): همه‌ی کلمه‌ها باید در عنوان یا توضیح باشند؛ تطابق عنوان بالاتر می‌نشیند
const palFilter = (items, q, max = 12) => {
  const vs = variants(q);
  if (!vs.length) return items.slice(0, max);
  const scored = [];
  items.forEach((it, i) => {
    const t = norm(it.t), all = t + ' ' + norm(it.sub) + ' ' + norm(it.x);
    let best = 9;
    for (const toks of vs) {
      if (!toks.every(k => all.includes(k))) continue;
      best = Math.min(best, toks.every(k => t.startsWith(k) || t.includes(' ' + k)) ? 0 : toks.every(k => t.includes(k)) ? 1 : 2);
    }
    if (best < 9) scored.push([best, i, it]);
  });
  return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, max).map(x => x[2]);
};

const skeleton = n => `<div class="skel-wrap" aria-busy="true" aria-label="در حال بارگذاری">${'<div class="skel"></div>'.repeat(n)}</div>`;
