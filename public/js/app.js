const app = document.getElementById('app');
const done = () => jget('done', []);
const markDone = slug => localStorage.setItem('done', JSON.stringify([...new Set([...done(), slug])]));

const PALETTE = ['#ffd23f', '#4cc9f0', '#ff9f43', '#8b7bff', '#2ed8a7', '#ff8fc7', '#3a86ff', '#ff5e7e'];
const isAdv = l => trackOf(l) !== 'core';   // هر مسیر غیر از MTCNA (پیشرفته، MTCRE، CCNA، CCNP)
// درس ← ماموریت(های) عملی مرتبط
const LAB_FOR = {
  'osi-tcpip': ['cafe', 'ping-trace'],
  'winbox-first-config': ['cafe', 'secure-router', 'user-groups'],
  'ip-dhcp': ['cafe', 'dhcp-down', 'dhcp-static', 'wan-dhcp', 'rogue-dhcp', 'dhcp-pool'],
  'nat-firewall': ['firewall-lock', 'office', 'firewall-ruleset', 'interface-lists', 'anti-dos', 'fasttrack', 'firewall-icmp'],
  'bridge-switch': ['office', 'bridge-setup', 'mac-filter'],
  'static-routing': ['troubleshoot', 'static-routes', 'wan-static'],
  'queue-qos': ['office', 'queue-child', 'burst', 'queue-simple-limit'],
  'wireless': ['cafe', 'guest-wifi', 'wifi-channel', 'wifi-access-list'],
  'arp-dns': ['family-dns', 'arp-security', 'dns-redirect', 'dns-server'],
  'vpn-wireguard': ['branches', 'wg-roadwarrior', 'final-network', 'wg-keepalive', 'vpn-wireguard-peer'],
  'tools-backup': ['final-office', 'ntp-clock', 'backup-restore', 'syslog', 'scheduler-backup', 'backup-export-restore'],
  'vlan': ['vlan', 'vlan-trunk', 'final-vlan-routing', 'bridge-vlan-filter'],
  'port-forward': ['port-forward', 'hairpin-nat', 'nat-1to1', 'upnp'],
  'hotspot-pppoe': ['hotspot', 'pppoe', 'hotspot-walled', 'pppoe-client', 'hotspot-profiles', 'pppoe-plans', 'hotspot-radius', 'hotspot-setup', 'pppoe-server', 'user-manager', 'hotspot-walled-garden'],
  'failover': ['load-balance', 'vrrp-ha', 'pcc-balance', 'netwatch-failover'],
  'stp-bridge': ['stp-loop'],
  'netwatch-monitoring': ['netwatch', 'netwatch-failover', 'email-alert', 'netwatch-host'],
  'dhcp-relay-branches': ['dhcp-relay'],
  'mangle-marking': ['mangle', 'pcc-balance', 'policy-routing', 'mangle-connection-mark'],
  'queue-tree-pcq': ['pcq', 'queue-tree'],
  'monitoring-tools': ['monitoring-tools', 'traffic-hunt', 'bandwidth-test', 'packet-sniffer', 'snmp-setup', 'graphing'],
  'ospf-intro': ['ospf', 'ospf-cost', 'ospf-multiarea', 'ospf-redistribute'],
  'cli-mac-access': ['cli-basics', 'final-secure', 'ssh-keys'],
  'upgrade-license': ['upgrade'],
  'subnetting': ['subnet-plan'],
  'address-list-conntrack': ['address-list', 'anti-dos', 'port-knocking', 'address-list-black'],
  'wireless-modes': ['wireless-station', 'wifi-channel'],
  'ntp-time': ['ntp-clock', 'scheduler-backup', 'ntp-server', 'time-block', 'ntp-client-setup'],
  'profiler-dude': ['cpu-profile'],
  'tunnels-ppp': ['l2tp-server', 'l2tp-client', 'vpn-l2tp-server', 'eoip-bridge', 'gre-tunnel'],
  'webfig-quickset': ['service-hardening', 'firewall-port-scan'],
  'wan-types': ['wan-dhcp', 'pppoe-client', 'wan-static', 'ip-cloud', 'dhcp-client-wan'],
  'access-hardening': ['user-groups', 'ssh-keys', 'service-hardening', 'final-secure', 'hide-discovery'],
  'layer2-security': ['arp-security', 'rogue-dhcp'],
  'firewall-advanced': ['firewall-ruleset', 'interface-lists', 'anti-dos', 'port-knocking', 'firewall-raw', 'fasttrack', 'time-block', 'port-scan'],
  'logging-scheduler': ['syslog', 'scheduler-backup', 'email-alert', 'script-cleanup'],
  'vrrp-basics': ['vrrp-ha'],
  'nat-advanced': ['hairpin-nat', 'nat-1to1'],
  'pcc-load-balance': ['pcc-balance'],
  'wifi-planning': ['guest-wifi', 'wifi-channel'],
  'ipv6-intro': ['ipv6-basic'],
  'routing-fundamentals': ['recursive-routes', 'ecmp'],
  'policy-routing-rules': ['policy-routing'],
  'ospf-multiarea': ['ospf-multiarea'],
  'ospf-redistribute': ['ospf-redistribute'],
  'bgp-basics': ['bgp-ebgp'],
  'mtcre-ecmp-failover': ['mtcre-failover-routes', 'mtcre-ecmp-two-links'],
  'mtcre-vrf-basics': ['mtcre-vrf-customers'],
  'mtcre-bgp-filter': ['mtcre-bgp-prefix-filter'],
  'mtcre-ospf-authentication': ['mtcre-ospf-auth'],
  'ccna-ios-basics': ['ccna-ios-basics'],
  'ccna-interfaces': ['ccna-interfaces', 'ccna-subinterface'],
  'ccna-vlans-trunks': ['ccna-vlans', 'ccna-trunk'],
  'ccna-stp-etherchannel': ['ccna-stp-etherchannel'],
  'ccna-static-routing': ['ccna-static-routes'],
  'ccna-ospf': ['ccna-ospf'],
  'ccna-acl': ['ccna-acl'],
  'ccna-nat': ['ccna-nat', 'ccna-nat-static'],
  'ccna-ip-services': ['ccna-dhcp-ntp', 'ccna-dhcp-relay', 'ccna-dhcp-exclude'],
  'ccna-device-security': ['ccna-ssh', 'ccna-port-security', 'ccna-ssh-v2', 'ccna-aaa-local'],
  'ccna-ipv6': ['ccna-ipv6'],
  'ccnp-ospf-advanced': ['ccnp-ospf-tuning', 'ccnp-ospf-v3', 'ccnp-bfd-ospf', 'ccnp-ospf-summary'],
  'ccnp-eigrp': ['ccnp-eigrp', 'ccnp-eigrp-tuning', 'ccnp-eigrp-config'],
  'ccnp-hsrp': ['ccnp-hsrp', 'ccnp-hsrp-basic', 'ccnp-vrrp-ipv6'],
  'ccnp-bgp': ['ccnp-bgp', 'ccnp-bgp-ebgp', 'ccnp-bgp-local-pref', 'ccnp-bgp-route-reflector'],
  'ccnp-route-control': ['ccnp-route-map', 'ccnp-pbr', 'ccnp-route-map-filter'],
  'ccnp-dmvpn': ['ccnp-dmvpn'],
  'ccnp-vrrp': ['ccnp-vrrp-ipv6'],
  'ccnp-qos': ['ccnp-qos-marking'],
  'routeros-scripting': ['script-cleanup'],
  'switching-advanced': ['bonding-lacp', 'mstp-regions', 'bonding-lacp2'],
  'ccna-l3-switching': ['ccna-cdp-lldp', 'ccna-svi'],
  'ccna-switch-security': ['ccna-dhcp-snooping', 'ccnp-port-security'],
  'ccna-management': ['ccna-snmp', 'ccna-vty-acl'],
  'ccna-vlsm-troubleshoot': ['ccna-vlsm', 'ccna-troubleshoot'],
  'mtcwe-wireless-ap-basic': ['wireless-ap-secure'],
  'mtcwe-wireless-nstreme': ['wireless-ptp-link'],
  'mtcwe-wireless-pmp': ['wireless-capsman'],
  'mtcwe-wireless-roam': ['wireless-roam-channel'],
  'mtcwe-wireless-bridge-client': ['wireless-station-bridge'],
  'mtcse-hardening': ['security-hardening-services'],
  'mtcse-layer2-attack': ['security-arp-hardening', 'security-dhcp-rogue'],
  'mtcse-firewall-hardening': ['security-firewall-order', 'security-address-list-mgmt'],
  'mtcse-vpn-security': ['security-wireguard-peer'],
  'mtctce-mangle-mark': ['tce-mangle-marks'],
  'mtctce-queue-tree': ['tce-queue-tree-priority'],
  'mtctce-pcc-load-balance': ['tce-pcc-balance'],
  'mtctce-queue-simple-limit': ['tce-simple-queue-time'],
  'mtcume-user-manager': ['ume-profile-user', 'ume-pppoe-profiles'],
  'mtcume-hotspot-profiles': ['ume-hotspot-profile'],
  'mtcewe-switch-chip': ['cewe-bridge-offload'],
  'mtcewe-bridge-vlan-switch': ['cewe-vlan-filtering'],
  'mtcewe-bonding-lacp': ['cewe-bonding-lacp', 'cewe-bonding-backup'],
  'mtcewe-bridge-stp': ['cewe-rstp-root'],
  'mtcewe-port-isolation': ['cewe-port-horizon', 'cewe-bridge-filter-isolate'],
  'mtcewe-switch-qos-port': ['cewe-switch-voip-priority'],
  'ccna-wireless-qos': [],
  'ccna-cdp-lldp': ['ccna-cdp-neighbors', 'ccna-lldp-neighbors'],
  'ccna-dhcp-server': ['ccna-dhcp-pool', 'ccna-dhcp-helper', 'ccna-dhcp-relay-config'],
  'ccna-port-security': ['ccna-port-security-basic', 'ccna-port-security-sticky'],
  'ccna-hsrp': ['ccna-hsrp-gateway', 'ccna-hsrp-verify', 'ccna-hsrp-config'],
  'sec-tls-crypto-attack': ['sec-hardening-tls-service', 'sec-hardening-tls-policy'],
  'sec-wifi-wpa-attack': ['sec-hardening-wifi-wpa3'],
  'sec-web-attack': ['sec-hardening-tls-service'],
  'sec-email-spoof-dmarc': ['sec-hardening-email-spoof'],
  'sec-privesc-pivoting': ['sec-hardening-quarantine'],
  'sec-ids-ips-suricata': ['sec-hardening-ids-logging'],
  'sec-incident-response': ['sec-hardening-quarantine', 'sec-hardening-backup-config'],
  'sec-routing-attack': ['sec-hardening-ssh-keys'],
  'sec-vpn-attack': ['sec-hardening-vpn-access'],
  'sec-cloud-container-attack': ['sec-hardening-backup-config'],
  'sec-ot-iot-attack': ['sec-hardening-dns-block'],
  'sec-red-team-blue-team': ['sec-hardening-ids-logging'],
  'sec-recon-scanning': ['attack-firewall-input-hardening'],
  'sec-password-attack': ['attack-bruteforce-block'],
  'sec-mitm-arp': ['attack-arp-reply-only'],
  'sec-dos-ddos': ['attack-syn-flood-defense', 'attack-forward-block-wan'],
  'mtcna-packet-flow': ['mtcna-fasttrack-conntrack'],
  'mtcna-device-mode': ['mtcna-device-mode-safe'],
  'mtcna-ro-mon': ['mtcna-romon-setup'],
  'mtcna-wireless-wps-acl': ['mtcna-wireless-acl-isolation'],
  'mtcna-wireless-80211ax': ['mtcna-wireless-acl-isolation'],
  'mtcna-back-to-home': ['mtcna-ip-cloud-ddns'],
  'mtcna-supout-support': ['mtcna-supout-report'],
  'mtcna-routeros-upgrade': ['mtcna-routeros-update'],
  'ccna-automation-sdn': ['ccna-sdn-controller-api'],
  'ccna-rest-api-json': ['ccna-sdn-controller-api'],
  'ccna-ansible-terraform': ['ccna-ansible-playbook'],
  'ccna-ai-ml-networking': ['ccna-sdn-controller-api'],
  'ccna-virtualization-vrf': ['ccna-sdn-controller-api'],
  'ccna-spine-leaf-cabling': ['ccna-ansible-playbook'],
  'ccnp-sdwan-sdaccess': ['ccna-sdn-controller-api'],
  'ccnp-lisp-vxlan': ['ccna-sdn-controller-api'],
  'ccnp-multicast': ['ccnp-multicast-pim'],
  'ccnp-netconf-restconf': ['ccna-netconf-restconf'],
  'ccnp-ipsla-span': ['ccnp-ipsla-tracking'],
  'ccnp-copp-trustsec': ['ccna-netconf-restconf'],
  'sec-l2-attacks': ['attack-dhcp-snooping-mk', 'attack-l2-port-hardening', 'sec-cisco-dhcp-snooping-attack', 'sec-cisco-dai-arp-inspection', 'sec-cisco-bpdu-guard', 'sec-cisco-port-security-violation', 'sec-cisco-vlan-hopping'],
  'sec-dns-attack': ['attack-dns-hardening'],
  'sec-wireless-attack': ['attack-wireless-hardening'],
  'sec-social-engineering': ['attack-log-monitoring'],
  'sec-exploit-malware': ['attack-service-audit'],
  'sec-hardening-checklist': ['attack-firewall-input-hardening', 'attack-log-monitoring', 'sec-cisco-storm-control', 'sec-cisco-aaa-login-attack', 'sec-cisco-dhcp-snooping-verify', 'sec-cisco-l2-hardening-summary'],
  'ccna-etherchannel-lacp': ['ccna-etherchannel-lacp', 'ccna-etherchannel-trunk'],
  'ccna-dhcp-snooping': ['ccna-dhcp-snooping-basic', 'ccna-dai-arp-inspection'],
  'ccna-ipv6-slaac': ['ccna-ipv6-addressing', 'ccna-ipv6-slaac-ra', 'ccna-ipv6-slaac-config'],
  'ccna-syslog-ntp': ['ccna-syslog-server', 'ccna-ntp-client'],
  'ccna-snmp-netflow': ['ccna-snmp-v3-config', 'ccna-netflow-export', 'ccna-snmp-config'],
  'ccna-aaa-tacacs': ['ccna-aaa-new-model'],
  'ccnp-ospf-nssa': ['ccnp-ospf-stub-area', 'ccnp-ospf-nssa-area', 'ccnp-ospf-nssa-config'],
  'ccnp-bgp-communities': ['ccnp-bgp-community-set', 'ccnp-bgp-community-match', 'ccnp-bgp-communities-config'],
  'ccnp-vrf': ['ccnp-vrf-lite', 'ccnp-vrf-lite-config'],
  'ccnp-bfd': ['ccnp-bfd-ospf', 'ccnp-bfd-config'],
  'ccnp-mpls': ['ccnp-mpls-ldp'],
  'ccna-qos': ['ccnp-qos-marking'],
  'ccnp-route-control': ['ccnp-route-map', 'ccnp-pbr', 'ccnp-route-map-filter', 'ccnp-dmvpn'],
  'ccnp-hsrp': ['ccnp-hsrp', 'ccnp-hsrp-basic', 'ccnp-vrrp-ipv6']
};
const MASCOT = `<svg viewBox="0 0 300 300" role="img" aria-label="اختاپوس میکرو">
<circle cx="150" cy="150" r="130" fill="#ffd96a" opacity=".45"/>
<g class="fl2"><rect x="30" y="60" width="38" height="26" rx="5" fill="#ff6b5b" stroke="#10263d" stroke-width="4"/><path d="M30 60 L49 76 L68 60" fill="none" stroke="#10263d" stroke-width="3"/></g>
<g class="fl"><rect x="232" y="196" width="38" height="26" rx="5" fill="#7cc4ff" stroke="#10263d" stroke-width="4"/><path d="M232 196 L251 212 L270 196" fill="none" stroke="#10263d" stroke-width="3"/></g>
<path d="M95 190 Q70 230 95 262 M125 200 Q112 240 128 270 M175 200 Q188 240 172 270 M205 190 Q230 230 205 262" fill="none" stroke="#0fa89a" stroke-width="14" stroke-linecap="round"/>
<path d="M105 70 L88 28 M195 70 L212 28" stroke="#10263d" stroke-width="6" stroke-linecap="round"/><circle cx="86" cy="24" r="9" fill="#ff6b5b" stroke="#10263d" stroke-width="4"/><circle cx="214" cy="24" r="9" fill="#ff6b5b" stroke="#10263d" stroke-width="4"/>
<rect x="60" y="64" width="180" height="138" rx="66" fill="#ffc93c" stroke="#10263d" stroke-width="6"/>
<circle cx="112" cy="124" r="20" fill="#fff" stroke="#10263d" stroke-width="4"/><circle cx="188" cy="124" r="20" fill="#fff" stroke="#10263d" stroke-width="4"/>
<circle cx="118" cy="127" r="9" fill="#10263d"/><circle cx="194" cy="127" r="9" fill="#10263d"/>
<path d="M120 166 Q150 194 180 166" fill="none" stroke="#10263d" stroke-width="6" stroke-linecap="round"/>
<circle cx="86" cy="158" r="9" fill="#ff8fab" opacity=".7"/><circle cx="214" cy="158" r="9" fill="#ff8fab" opacity=".7"/></svg>`;

async function home() {
  app.innerHTML = skeleton(6);
  const [ls, ms] = await Promise.all([fetch('/api/lessons').then(r => r.json()).catch(() => null), fetch('/api/scenarios').then(r => r.json()).catch(() => null)]);
  if (!Array.isArray(ls) || !Array.isArray(ms)) return (app.innerHTML = '<h1>خطا</h1><p>اطلاعات بارگذاری نشد؛ اتصال را بررسی کنید و صفحه را دوباره باز کنید.</p>');
  const dn = done(), byTrack = Object.fromEntries(TRACKS.map(t => [t.id, ls.filter(l => trackOf(l) === t.id)]));
  const savedTrack = localStorage.getItem('track'), track = TRACKS.some(t => t.id === savedTrack && byTrack[t.id].length) ? savedTrack : 'core';
  const core = byTrack.core, list = byTrack[track];
  const firstCore = core.find(l => !dn.includes(l.slug)) || core[0];
  const nextInTrack = list.find(l => !dn.includes(l.slug));
  const stk = streakNow(), last = jget('streak', {}).last, next = (firstCore || {}).slug || '';
  const rem = !stk ? '' : last === tehranDay() ? `<div class="nudge ok">🔥 ${stk} روز پیاپی! امروز هم فعالیت داشتی.</div>`
    : `<div class="nudge">🔥 ${stk} روز پیاپی؛ امروز یک درس بخوان تا از دست نرود. <a href="#/${next}">ادامه‌ی یادگیری</a></div>`;
  document.getElementById('prog').textContent = `${dn.length} از ${ls.length} درس`;
  const known = new Set(CATS.flatMap(c => c.lessons)), other = list.filter(l => !known.has(l.slug));
  const groups = [...CATS.map(c => ({ c, items: list.filter(l => c.lessons.includes(l.slug)) })), { c: OTHER_CAT, items: other }].filter(g => g.items.length);
  const tile = l => `<a class="tile ${dn.includes(l.slug) ? 'done' : l === nextInTrack ? 'cur' : ''}" href="#/${l.slug}"><span class="tmark">${dn.includes(l.slug) ? '✓' : l === nextInTrack ? '▶' : ''}</span><small>${esc(l.level)}</small><b>${esc(l.title)}</b></a>`;
  app.innerHTML = `<section class="hero"><div><span class="chip">دوره‌ی MTCNA · تعاملی</span>
    <h1>شبکه را با ماجراجویی یاد بگیر</h1>
    <p>هر درس یک انیمیشن از مسیر بسته‌ها و دستورهای واقعی RouterOS دارد؛ بعد در آزمایشگاه همان را عملی تمرین می‌کنی.</p>
    <div class="cta"><a class="btn light" href="#/${next}">${dn.length ? 'ادامه‌ی یادگیری' : 'شروع یادگیری'}</a><a class="btn ghostw" href="#/lab">آزمایشگاه</a></div>
    <div class="stats"><div><b>${ls.length}</b><span>درس</span></div><div><b>${ms.length}</b><span>ماموریت</span></div><div><b>📝</b><span>آزمون MTCNA</span></div>${stk ? `<div><b>🔥 ${stk}</b><span>روز پیاپی</span></div>` : ''}</div></div>
    <div class="hero-art">${MASCOT}</div></section>
  ${rem}${tok() ? '' : '<div class="nudge">💡 برای ذخیره‌ی پیشرفت و گرفتن گواهی <a href="#/login">وارد شوید یا ثبت‌نام کنید</a></div>'}
  ${nextInTrack ? `<a class="continue" href="#/${nextInTrack.slug}"><span class="cico">📖</span><span class="cbody"><small>${dn.length ? 'ادامه‌ی یادگیری' : 'شروع از اینجا'} · ${esc(nextInTrack.level)}</small><b>${esc(nextInTrack.title)}</b><em>${esc(nextInTrack.summary)}</em></span><span class="go">برو ←</span></a>` : '<div class="nudge ok">🎉 همه‌ی درس‌های این مسیر را تمام کرده‌ای!</div>'}
  <div class="sect"><h2>درس‌ها بر اساس موضوع</h2><span class="muted">${list.filter(l => dn.includes(l.slug)).length} از ${list.length} تمام شد · <kbd>Ctrl</kbd> <kbd>K</kbd> برای جستجو</span></div>
  <div class="tabs" role="tablist">${TRACKS.filter(t => byTrack[t.id].length).map(t => `<button data-t="${t.id}" class="${track === t.id ? 'on' : ''}">${t.icon} ${t.t} (${byTrack[t.id].length})</button>`).join('')}</div>
  ${groups.map((g, gi) => { const d = g.items.filter(l => dn.includes(l.slug)).length;
    return `<details class="cat" ${d === g.items.length ? '' : 'open'} style="--c:${PALETTE[gi % 8]}"><summary><span class="ci">${g.c.icon}</span><b>${g.c.t}</b><span class="cprog" aria-hidden="true"><i style="width:${d / g.items.length * 100}%"></i></span><small>${d}/${g.items.length}</small></summary>
    <div class="tiles">${g.items.map(tile).join('')}</div></details>`; }).join('')}`;
  app.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { localStorage.setItem('track', b.dataset.t); home(); });
}

// کارتون: هر دستگاه یک شخصیت با چشم است و بسته‌ها روی لینک‌ها حرکت می‌کنند
function device(n) {
  const c = { pc: '#7cc4ff', router: '#ffc93c', cloud: '#e6e0ff' }[n.type];
  const body = n.type === 'cloud'
    ? `<ellipse cx="0" cy="0" rx="62" ry="38" fill="${c}" stroke="#0f2a43" stroke-width="4"/>`
    : `<rect x="-52" y="-34" width="104" height="68" rx="${n.type === 'router' ? 30 : 12}" fill="${c}" stroke="#0f2a43" stroke-width="4"/>
       ${n.type === 'router' ? '<path d="M-26 -34 L-34 -62 M26 -34 L34 -62" stroke="#0f2a43" stroke-width="4"/><circle cx="-34" cy="-64" r="5" fill="#ff6b5b"/><circle cx="34" cy="-64" r="5" fill="#ff6b5b"/>' : ''}`;
  return `<g transform="translate(${n.x} ${n.y})">${body}
    <circle cx="-16" cy="-6" r="7" fill="#fff" stroke="#0f2a43" stroke-width="2"/><circle cx="16" cy="-6" r="7" fill="#fff" stroke="#0f2a43" stroke-width="2"/>
    <circle cx="-14" cy="-5" r="3" fill="#0f2a43"/><circle cx="18" cy="-5" r="3" fill="#0f2a43"/>
    <path d="M-12 12 Q0 22 12 12" fill="none" stroke="#0f2a43" stroke-width="3" stroke-linecap="round"/>
    <text y="60" text-anchor="middle" font-size="15" font-weight="700" fill="#0f2a43">${n.label}</text></g>`;
}
function scene(sc, hop) {
  const N = Object.fromEntries(sc.nodes.map(n => [n.id, n]));
  const links = sc.links.map(([a, b]) => `<line x1="${N[a].x}" y1="${N[a].y}" x2="${N[b].x}" y2="${N[b].y}" stroke="#0f2a43" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>`).join('');
  const path = hop.length > 1 ? 'M' + hop.map(id => `${N[id].x},${N[id].y}`).join(' L') : '';
  const pkt = path ? `<g><rect x="-14" y="-10" width="28" height="20" rx="4" fill="#ff6b5b" stroke="#0f2a43" stroke-width="3"/><path d="M-14 -10 L0 2 L14 -10" fill="none" stroke="#0f2a43" stroke-width="2"/>
    <animateMotion dur="${hop.length * 1.4}s" repeatCount="indefinite" path="${path}"/></g>` : '';
  return `<svg viewBox="0 0 620 300" role="img" aria-label="انیمیشن مسیر بسته‌ها">${links}${sc.nodes.map(device).join('')}${pkt}</svg>`;
}

async function lesson(slug) {
  const r = await fetch('/api/lessons/' + slug);
  if (!r.ok) return (app.innerHTML = '<h1>درس پیدا نشد</h1><a href="#/">بازگشت</a>');
  const L = await r.json();
  document.title = L.title + ' · آکادمی میکروتیک';
  const ls = await (await fetch('/api/lessons')).json();
  // «درس بعدی» باید در همان مسیر (MTCNA یا پیشرفته) باشد؛ ترتیب order دو مسیر در هم می‌آمیزد
  const me = ls.find(x => x.slug === slug), sameTrack = ls.filter(x => me && trackOf(x) === trackOf(me));
  const nxt = sameTrack[sameTrack.findIndex(x => x.slug === slug) + 1];
  const ms = await fetch('/api/scenarios').then(r => r.json()).catch(() => []);
  const labs = (LAB_FOR[slug] || []).map(s => ms.find(m => m.slug === s)).filter(Boolean);
  let i = 0, finishSent = false;
  const passed = new Set();
  const draw = () => {
    const s = L.steps[i], n = L.steps.length;
    app.innerHTML = `<a class="back" href="#/">→ مسیر یادگیری</a><h1>${esc(L.title)}</h1><p class="lead">${esc(L.summary)}</p>
    <div class="split"><div class="col-scene"><div class="stage">${scene(L.scene, s.hop)}</div><div class="bubble">🐙 ${s.say}</div></div>
    <div class="col-steps"><div class="bar" aria-label="پیشرفت درس"><i style="width:${(i + 1) / n * 100}%"></i></div>
    ${L.steps.map((x, k) => `<div class="stp ${k === i ? 'on' : ''} ${k < i ? 'past' : ''}"><button class="stpbtn" data-k="${k}"><span class="dot">${k < i ? '✓' : k + 1}</span>${x.title}</button>
      ${k === i ? `<div class="stpbody"><p>${x.text}</p>${x.cmd ? `<pre>${x.cmd}</pre><button class="copy">کپی دستور</button>` : ''}
      <div class="nav"><button class="btn ghost" id="prev" ${i === 0 ? 'disabled' : ''}>قبلی</button><button class="btn" id="next" ${i === n - 1 ? 'disabled' : ''}>مرحله‌ی بعد</button></div></div>` : ''}</div>`).join('')}</div></div>
    <h2>آزمون کوتاه</h2>${L.quiz.map((q, qi) => `<p>${q.q}</p>${q.options.map((o, oi) => `<button class="opt" data-q="${qi}" data-o="${oi}">${o}</button>`).join('')}<p id="why${qi}"></p>`).join('')}
    ${labs.length ? `<h2>🧪 حالا تمرین کن</h2><div class="labrow">${labs.map(m => `<a class="labcta" href="#/lab/${m.slug}"><span>${m.icon}</span><b>${m.title}</b><em>شروع ماموریت ←</em></a>`).join('')}</div>` : ''}`;
    app.insertAdjacentHTML('beforeend', feedbackHTML()); bindFeedback('lesson', slug);
    app.querySelectorAll('.stpbtn').forEach(b => b.onclick = () => { i = +b.dataset.k; draw(); });
    app.querySelector('#prev').onclick = () => { i--; draw(); };
    app.querySelector('#next').onclick = () => { i++; draw(); };
    const cp = app.querySelector('.copy');
    if (cp) cp.onclick = () => copyText(s.cmd).then(() => (cp.textContent = 'کپی شد ✓'));
    app.querySelectorAll('.opt').forEach(b => b.onclick = async () => {
      const qi = +b.dataset.q, why = document.getElementById('why' + qi);
      const r = await fetch(`/api/lessons/${slug}/check`, { method: 'POST', headers: hdr(), body: JSON.stringify({ q: qi, option: +b.dataset.o }) }).catch(() => null);
      const d = r && r.ok ? await r.json().catch(() => null) : null;
      if (!d) { why.textContent = 'ارتباط با سرور برقرار نشد؛ دوباره تلاش کنید.'; return; }
      b.classList.add(d.ok ? 'ok' : 'no');
      why.innerHTML = d.ok ? '✅ درست! ' + esc(d.why || '') + (nxt ? ` <a href="#/${nxt.slug}">درس بعدی: ${esc(nxt.title)}</a>` : ' 🎉 این مسیر تمام شد!') : '❌ دوباره امتحان کن.';
      if (d.ok) { passed.add(qi); if (passed.size >= L.quiz.length) markDone(slug); }
    });
    // درسی که آزمون کوتاه ندارد، با رسیدن به آخرین مرحله تمام‌شده حساب می‌شود (سرور هم مطلع می‌شود)
    if (!L.quiz.length && i === n - 1 && !finishSent) { finishSent = true; markDone(slug); fetch(`/api/lessons/${slug}/check`, { method: 'POST', headers: hdr(), body: JSON.stringify({ finish: true }) }).catch(() => {}); }
  };
  draw();
}

const route = () => { document.title = 'آکادمی میکروتیک'; const s = location.hash.slice(2); document.querySelectorAll('nav a').forEach(x => x.classList.toggle('cur', x.getAttribute('href') === '#/' + s.split('/')[0])); s === 'about' ? aboutPage() : s === 'project' ? projectPage() : s === 'sandbox' ? sandboxPage() : s === 'profile' ? profilePage() : s === 'cert' ? certPage() : s === 'admin' ? adminPage() : s === 'exam' ? examPage() : s === 'login' ? loginPage() : s === 'board' ? board() : s === 'lab' ? labHome() : s.startsWith('lab/') ? labRun(s.slice(4)) : s ? lesson(s) : home(); window.scrollTo(0, 0); };
addEventListener('hashchange', route); route();
