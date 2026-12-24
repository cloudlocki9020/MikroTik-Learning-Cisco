const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 3, slug: 'branches', icon: '🔐', title: 'اتصال دو شعبه با WireGuard', story: 'شعبه‌ی تهران و شیراز باید مثل یک شبکه‌ی واحد دیده شوند. بین دو روتر یک تونل رمزشده بسازید.',
  nodes: [N('isp', 'اینترنت', 'cloud', 320, 60), N('rA', 'R-Tehran', 'router', 150, 190), N('rB', 'R-Shiraz', 'router', 490, 190), N('pcA', 'کاربران تهران', 'pc', 70, 285), N('pcB', 'کاربران شیراز', 'pc', 570, 285)],
  links: [['pcA', 'rA'], ['pcB', 'rB'], ['rA', 'isp'], ['isp', 'rB'], ['rA', 'rB']], bad: [],
  start: { nodes: ['isp', 'rA', 'rB', 'pcA', 'pcB'], links: [['pcA', 'rA'], ['pcB', 'rB'], ['rA', 'isp'], ['isp', 'rB']] },
  steps: [
    { goal: 'روی R-Tehran اینترفیس WireGuard با نام wg1 و پورت 13231 بسازید.', hint: '/interface wireguard add name=wg1 listen-port=13231', expect: 'wireguard add (?=.*name=wg1)(?=.*listen-port=13231)', wrong: [{ re: 'wireguard add(?!.*listen-port)', msg: 'پورت را هم بدهید: listen-port=13231' }, { re: 'name=(?!wg1)', msg: 'نام اینترفیس باید wg1 باشد.' }], say: 'اینترفیس تونل ساخته شد و کلیدها خودکار تولید شدند.', win: { nodes: [], links: [] } },
    { goal: 'Peer شیراز را اضافه کنید؛ allowed-address باید 10.8.0.0/24 باشد.', hint: '/interface wireguard peers add interface=wg1 public-key="KEY" endpoint-address=5.6.7.8 allowed-address=10.8.0.0/24', expect: '(?=.*interface=\\S+)(?:peers add .*allowed-address=10\\.8\\.0\\.0/24)', wrong: [{ re: 'peers add(?!.*allowed-address)', msg: 'allowed-address فراموش شده؛ بدون آن بسته‌ای وارد تونل نمی‌شود.' }], say: 'روتر حالا می‌داند طرف مقابل کیست.', win: { nodes: [], links: [] } },
    { goal: 'به wg1 آدرس 10.8.0.1/24 بدهید.', hint: '/ip address add address=10.8.0.1/24 interface=wg1', expect: 'ip address add .*10\\.8\\.0\\.1/24 .*wg1', say: 'سر تونل آماده است.', win: { nodes: [], links: [] } },
    { goal: 'در فایروال، ورود UDP پورت 13231 را مجاز کنید.', hint: '/ip firewall filter add chain=input protocol=udp dst-port=13231 action=accept', expect: 'filter add (?=.*chain=input)(?=.*protocol=udp)(?=.*dst-port=13231)(?=.*action=accept)', wrong: [{ re: 'protocol=tcp', msg: 'WireGuard روی UDP کار می‌کند، نه TCP.' }], say: 'تونل بالا آمد! 🔐', win: { nodes: [], links: [['rA', 'rB']] } },
    { goal: 'با Ping به 10.8.0.2 تونل را آزمایش کنید.', hint: '/ping 10.8.0.2', expect: '^/?ping 10\\.8\\.0\\.2', say: 'دو شعبه حالا یک شبکه‌اند.', win: { nodes: [], links: [] } }
  ] },
{ order: 4, slug: 'troubleshoot', icon: '🔧', title: 'عیب‌یابی: اینترنت قطع شد', story: 'ساعت ۹ صبح است و همه‌ی کارمندان شاکی‌اند. تکنسین قبلی چیزی را خراب کرده. مثل یک کارآگاه دنبال مشکل بگردید.',
  nodes: [N('isp', 'اینترنت', 'cloud', 80, 160), N('r', 'روتر', 'router', 290, 160), N('p1', 'حسابداری', 'pc', 500, 70), N('p2', 'مدیر', 'pc', 500, 250)],
  links: [['isp', 'r'], ['r', 'p1'], ['r', 'p2']], bad: [['isp', 'r']],
  start: { nodes: ['isp', 'r', 'p1', 'p2'], links: [['r', 'p1'], ['r', 'p2']] },
  steps: [
    { goal: 'اول مشکل را ببینید: از روتر به 8.8.8.8 ping بزنید.', hint: '/ping 8.8.8.8', expect: '^/?ping 8\\.8\\.8\\.8', say: 'timeout! بسته‌ها به جایی نمی‌رسند.', win: { nodes: [], links: [] } },
    { goal: 'جدول مسیریابی را بررسی کنید.', hint: '/ip route print', expect: 'ip route print', say: 'مسیر پیش‌فرض 0.0.0.0/0 وجود ندارد!', win: { nodes: [], links: [] } },
    { goal: 'مسیر پیش‌فرض را با gateway اینترنت (192.168.1.1) اضافه کنید.', hint: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1', expect: 'route add .*dst-address=0\\.0\\.0\\.0/0 .*gateway=192\\.168\\.1\\.1', wrong: [{ re: 'gateway=(?!192\\.168\\.1\\.1)', msg: 'gateway باید آدرس ISP یعنی 192.168.1.1 باشد.' }, { re: 'route add(?!.*dst-address=0\\.0\\.0\\.0/0)', msg: 'مسیر پیش‌فرض یعنی dst-address=0.0.0.0/0.' }], say: 'روتر مسیر دارد، اما کاربران هنوز بیرون نمی‌روند.', win: { nodes: [], links: [] } },
    { goal: 'قوانین NAT را بررسی کنید.', hint: '/ip firewall nat print', expect: 'firewall nat print', say: 'قانون masquerade حذف شده؛ آدرس‌های خصوصی بیرون را گیج می‌کنند.', win: { nodes: [], links: [] } },
    { goal: 'Masquerade را روی ether1 دوباره اضافه کنید.', hint: '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade', expect: '(?=.*out-interface=ether1)(?:nat add (?=.*chain=srcnat)(?=.*action=masquerade))', wrong: [{ re: 'chain=dstnat', msg: 'برای خروج کاربران باید chain=srcnat باشد.' }], say: 'اینترنت برگشت! 🎉', win: { nodes: [], links: [['isp', 'r']] } },
    { goal: 'برای اطمینان دوباره ping بزنید.', hint: '/ping 8.8.8.8', expect: '^/?ping 8\\.8\\.8\\.8', say: 'مشکل حل شد؛ کارآگاه عالی بودید.', win: { nodes: [], links: [] } }
  ] }
];
