const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 1, slug: 'cafe', icon: '☕', title: 'شبکه‌ی کافه', story: 'صاحب کافه یک روتر میکروتیک خریده. تا آخر ماموریت، لپ‌تاپ مدیر و موبایل مشتری‌ها باید به اینترنت وصل شوند.',
  nodes: [N('isp', 'اینترنت', 'cloud', 80, 160), N('r', 'روتر کافه', 'router', 270, 160), N('pc', 'لپ‌تاپ مدیر', 'pc', 480, 70), N('ph', 'موبایل مشتری', 'phone', 480, 250)],
  links: [['isp', 'r'], ['r', 'pc'], ['r', 'ph']], start: { nodes: ['r'], links: [] },
  steps: [
    { goal: 'به شبکه‌ی داخلی روتر آدرس 192.168.88.1/24 بدهید.', hint: '/ip address add address=192.168.88.1/24 interface=bridge', expect: '(?=.*interface=\\S+)(?:ip address add .*192\\.168\\.88\\.1/24)', say: 'عالی! حالا من دروازه‌ی شبکه هستم.', win: { nodes: ['pc'], links: [['r', 'pc']] } },
    { goal: 'سرور DHCP بسازید تا دستگاه‌ها خودکار آدرس بگیرند.', hint: '/ip dhcp-server setup', expect: 'ip dhcp-server (setup|add)', say: 'لپ‌تاپ آدرس گرفت!', win: { nodes: [], links: [] } },
    { goal: 'برای خروج به اینترنت، Masquerade روی ether1 را فعال کنید.', hint: '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade', expect: '(?=.*chain=\\S+)(?=.*out-interface=ether1)(?:nat add .*(masquerade))', say: 'آدرس‌های خصوصی را به IP عمومی تبدیل می‌کنم.', win: { nodes: ['isp'], links: [['isp', 'r']] } },
    { goal: 'Wi-Fi را با نام Cafe روشن کنید.', hint: '/interface wireless set wlan1 mode=ap-bridge ssid=Cafe disabled=no', expect: 'wireless set .*ssid=Cafe', say: 'موبایل مشتری وصل شد!', win: { nodes: ['ph'], links: [['r', 'ph']] } },
    { goal: 'اتصال را با Ping به 8.8.8.8 آزمایش کنید.', hint: '/ping 8.8.8.8', expect: '^/?ping 8\\.8\\.8\\.8', say: 'کافه آنلاین شد! 🎉', win: { nodes: [], links: [] } }
  ] },
{ order: 2, slug: 'office', icon: '🏢', title: 'شبکه‌ی شرکت کوچک', story: 'یک شرکت ۱۰ نفره: کاربران، سرور فایل، محدودیت پهنای‌باند و ایمن‌سازی روتر در برابر اینترنت.',
  nodes: [N('isp', 'اینترنت', 'cloud', 70, 160), N('r', 'روتر اصلی', 'router', 230, 160), N('sw', 'سوئیچ', 'router', 390, 160), N('pc', 'کارمندان', 'pc', 560, 60), N('srv', 'سرور فایل', 'server', 560, 260)],
  links: [['isp', 'r'], ['r', 'sw'], ['sw', 'pc'], ['sw', 'srv']], start: { nodes: ['r'], links: [] },
  steps: [
    { goal: 'یک Bridge به نام bridge1 بسازید.', hint: '/interface bridge add name=bridge1', expect: 'bridge add name=bridge1', say: 'پورت‌های LAN یک شبکه شدند.', win: { nodes: ['sw'], links: [['r', 'sw']] } },
    { goal: 'به bridge1 آدرس 10.10.0.1/24 بدهید.', hint: '/ip address add address=10.10.0.1/24 interface=bridge1', expect: '(?=.*interface=bridge1)(?:ip address add .*10\\.10\\.0\\.1/24)', say: 'دروازه‌ی شبکه‌ی شرکت آماده است.', win: { nodes: ['pc', 'srv'], links: [['sw', 'pc'], ['sw', 'srv']] } },
    { goal: 'NAT را برای دسترسی به اینترنت فعال کنید.', hint: '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade', expect: '(?=.*chain=\\S+)(?=.*out-interface=\\S+)(?:nat add .*masquerade)', say: 'شرکت به اینترنت وصل شد.', win: { nodes: ['isp'], links: [['isp', 'r']] } },
    { goal: 'پهنای‌باند کارمندان را با Simple Queue محدود کنید.', hint: '/queue simple add name=staff target=10.10.0.0/24 max-limit=10M/30M', expect: 'queue simple add .*max-limit', say: 'هیچ‌کس دیگر کل اینترنت را نمی‌بلعد.', win: { nodes: [], links: [] } },
    { goal: 'ورودی روتر از ether1 را ببندید (Drop).', hint: '/ip firewall filter add chain=input in-interface=ether1 action=drop', expect: '(?=.*in-interface=ether1)(?:filter add .*chain=input .*action=drop)', say: 'مهاجم‌ها پشت در می‌مانند. 🛡️', win: { nodes: [], links: [] } }
  ] }
];
