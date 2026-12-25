const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 5, slug: 'dhcp-down', icon: '📡', title: 'عیب‌یابی: DHCP کار نمی‌کند', story: 'کامپیوترها و موبایل‌ها آدرس نمی‌گیرند و روی صفحه فقط «No Internet» می‌بینند. علت را پیدا کنید.',
  nodes: [N('isp', 'اینترنت', 'cloud', 80, 160), N('r', 'روتر', 'router', 290, 160), N('p1', 'کامپیوتر', 'pc', 500, 70), N('p2', 'موبایل', 'phone', 500, 250)],
  links: [['isp', 'r'], ['r', 'p1'], ['r', 'p2']], bad: [['r', 'p1'], ['r', 'p2']],
  start: { nodes: ['isp', 'r', 'p1', 'p2'], links: [['isp', 'r']] },
  steps: [
    { goal: 'وضعیت سرورهای DHCP را ببینید.', hint: '/ip dhcp-server print', expect: 'dhcp-server print', say: 'سرور DHCP با علامت X غیرفعال شده است.', win: { nodes: [], links: [] } },
    { goal: 'سرور DHCP را فعال کنید.', hint: '/ip dhcp-server enable dhcp1', expect: 'dhcp-server enable', wrong: [{ re: 'disable', msg: 'باید enable بزنید، نه disable.' }], say: 'فعال شد، اما هنوز کسی آدرس نمی‌گیرد.', win: { nodes: [], links: [] } },
    { goal: 'پر یا خالی بودن pool آدرس‌ها را بررسی کنید.', hint: '/ip pool print', expect: 'ip pool print', say: 'بازه‌ی pool تقریباً پر است؛ آدرسی برای دادن نمانده!', win: { nodes: [], links: [] } },
    { goal: 'بازه‌ی pool را به 192.168.88.10-192.168.88.200 تغییر دهید.', hint: '/ip pool set pool1 ranges=192.168.88.10-192.168.88.200', expect: 'ip pool set .*ranges=192\\.168\\.88\\.10-192\\.168\\.88\\.200', wrong: [{ re: 'pool set(?!.*ranges)', msg: 'پارامتر ranges را بنویسید.' }], say: 'آدرس‌ها پخش شدند! 📡', win: { nodes: [], links: [['r', 'p1'], ['r', 'p2']] } },
    { goal: 'lease‌ها را ببینید تا از گرفتن آدرس مطمئن شوید.', hint: '/ip dhcp-server lease print', expect: 'lease print', say: 'هر دو دستگاه آدرس گرفتند. مشکل حل شد.', win: { nodes: [], links: [] } }
  ] },
{ order: 6, slug: 'firewall-lock', icon: '🧱', title: 'عیب‌یابی: فایروال بیش از حد بسته', story: 'یک قانون عجولانه همه‌ی ترافیک عبوری را بسته است. آن را بردارید و فایروال را درست و امن بنویسید.',
  nodes: [N('isp', 'اینترنت', 'cloud', 80, 160), N('r', 'روتر', 'router', 290, 160), N('pc', 'کارمندان', 'pc', 500, 160)],
  links: [['isp', 'r'], ['r', 'pc']], bad: [['isp', 'r']],
  start: { nodes: ['isp', 'r', 'pc'], links: [['r', 'pc']] },
  steps: [
    { goal: 'قوانین فایروال را فهرست کنید.', hint: '/ip firewall filter print', expect: 'firewall filter print', say: 'قانون شماره ۰ همه‌ی ترافیک forward را drop می‌کند!', win: { nodes: [], links: [] } },
    { goal: 'قانون شماره‌ی 0 را حذف کنید.', hint: '/ip firewall filter remove 0', expect: 'filter remove', wrong: [{ re: 'nat remove', msg: 'اینجا قانون filter است، نه NAT.' }], say: 'اینترنت باز شد، ولی حالا روتر بی‌دفاع است.', win: { nodes: [], links: [['isp', 'r']] } },
    { goal: 'ترافیک established و related را در chain=forward مجاز کنید.', hint: '/ip firewall filter add chain=forward connection-state=established,related action=accept', expect: 'filter add .*chain=forward .*connection-state=established', wrong: [{ re: 'chain=input', msg: 'ترافیک عبوری کاربران در chain=forward است.' }], say: 'جواب اتصال‌های برقرارشده رد می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'بسته‌های invalid را در chain=forward دور بیندازید.', hint: '/ip firewall filter add chain=forward connection-state=invalid action=drop', expect: 'filter add .*chain=forward .*connection-state=invalid .*action=drop', say: 'بسته‌های مشکوک حذف می‌شوند. 🧱', win: { nodes: [], links: [] } },
    { goal: 'با Ping اینترنت را آزمایش کنید.', hint: '/ping 8.8.8.8', expect: '^/?ping 8\\.8\\.8\\.8', say: 'شبکه هم باز است هم امن.', win: { nodes: [], links: [] } }
  ] }
];
