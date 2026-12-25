const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 14, slug: 'final-office', icon: '🏁', title: 'ماموریت نهایی: شبکه‌ی کامل شرکت', story: 'یک شرکت از صفر: روتر خام، بدون هیچ تنظیمی. همه‌ی آموخته‌هایتان را کنار هم بگذارید و شبکه‌ی کامل را بسازید.',
  nodes: [N('isp', 'اینترنت', 'cloud', 70, 165), N('r', 'روتر', 'router', 235, 165), N('sw', 'سوئیچ', 'switch', 395, 165), N('pc', 'کارمندان', 'pc', 565, 60), N('srv', 'وب‌سرور', 'server', 565, 165), N('ph', 'Wi-Fi مهمان', 'phone', 565, 265)],
  links: [['isp', 'r'], ['r', 'sw'], ['sw', 'pc'], ['sw', 'srv'], ['sw', 'ph']], labels: [{ link: ['sw', 'srv'], text: '192.168.88.10' }, { link: ['r', 'sw'], text: '192.168.88.0/24' }],
  bad: [], start: { nodes: ['r'], links: [] },
  steps: [
    { goal: 'به bridge آدرس 192.168.88.1/24 بدهید.', hint: '/ip address add address=192.168.88.1/24 interface=bridge', expect: '(?=.*interface=bridge)(?:ip address add .*192\\.168\\.88\\.1/24)', say: 'شبکه‌ی داخلی ساخته شد.', win: { nodes: ['sw'], links: [['r', 'sw']] } },
    { goal: 'سرور DHCP بسازید.', hint: '/ip dhcp-server setup', expect: 'ip dhcp-server (setup|add)', say: 'کارمندان آدرس گرفتند.', win: { nodes: ['pc'], links: [['sw', 'pc']] } },
    { goal: 'Masquerade را برای اینترنت فعال کنید.', hint: '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade', expect: '(?=.*chain=\\S+)(?=.*out-interface=\\S+)(?:nat add .*masquerade)', say: 'اینترنت وصل شد.', win: { nodes: ['isp'], links: [['isp', 'r']] } },
    { goal: 'Wi-Fi مهمان را با SSID و security-profile بسازید.', hint: '/interface wireless set wlan1 ssid=Office security-profile=sec disabled=no', expect: 'wireless set (?=.*ssid=)(?=.*security-profile=)', wrong: [{ re: 'wireless set(?!.*security-profile)', msg: 'بدون security-profile شبکه‌ی Wi-Fi باز می‌ماند!' }], say: 'Wi-Fi رمزدار روشن شد.', win: { nodes: ['ph'], links: [['sw', 'ph']] } },
    { goal: 'پورت 80 را به وب‌سرور 192.168.88.10 هدایت کنید.', hint: '/ip firewall nat add chain=dstnat protocol=tcp dst-port=80 in-interface=ether1 action=dst-nat to-addresses=192.168.88.10', expect: '(?=.*protocol=\\S+)(?=.*dst-port=80)(?=.*in-interface=\\S+)(?=.*action=\\S+)(?:nat add .*chain=dstnat .*to-addresses=192\\.168\\.88\\.10)', wrong: [{ re: 'chain=srcnat', msg: 'ورودی از اینترنت با chain=dstnat است.' }], say: 'وب‌سرور از اینترنت در دسترس است.', win: { nodes: ['srv'], links: [['sw', 'srv']] } },
    { goal: 'ورودی روتر از ether1 را Drop کنید.', hint: '/ip firewall filter add chain=input in-interface=ether1 action=drop', expect: 'filter add .*chain=input .*in-interface=ether1 .*action=drop', say: 'روتر محافظت شد.', win: { nodes: [], links: [] } },
    { goal: 'سرعت کل شبکه را با Queue محدود کنید.', hint: '/queue simple add name=all target=192.168.88.0/24 max-limit=20M/50M', expect: 'queue simple add .*max-limit', say: 'پهنای‌باند عادلانه شد.', win: { nodes: [], links: [] } },
    { goal: 'قبل از پایان، بکاپ بگیرید.', hint: '/system backup save name=final', expect: 'system backup save', say: 'اول بکاپ، همیشه! شبکه‌ی کامل شما آماده است. 🏁', win: { nodes: [], links: [] } }
  ] }
];
