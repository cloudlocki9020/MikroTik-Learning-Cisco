const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 7, slug: 'hotspot', icon: '🏨', title: 'Hotspot هتل', story: 'مهمان‌های هتل باید با نام کاربری و رمز وارد شوند و سرعت هر نفر محدود باشد.',
  nodes: [N('isp', 'اینترنت', 'cloud', 80, 160), N('r', 'روتر هتل', 'router', 290, 160), N('ph', 'موبایل مهمان', 'phone', 500, 70), N('pc', 'لپ‌تاپ مهمان', 'pc', 500, 255)],
  links: [['isp', 'r'], ['r', 'ph'], ['r', 'pc']], bad: [], start: { nodes: ['isp', 'r'], links: [['isp', 'r']] },
  steps: [
    { goal: 'ویزارد Hotspot را اجرا کنید.', hint: '/ip hotspot setup', expect: 'ip hotspot setup', say: 'صفحه‌ی ورود مهمان‌ها فعال شد.', win: { nodes: [], links: [] } },
    { goal: 'کاربر guest1 با رمز 1234 بسازید.', hint: '/ip hotspot user add name=guest1 password=1234', expect: 'hotspot user add .*name=guest1 .*password=', wrong: [{ re: 'user add(?!.*password)', msg: 'رمز عبور را هم بدهید: password=...' }], say: 'موبایل با guest1 وارد شد.', win: { nodes: ['ph'], links: [['r', 'ph']] } },
    { goal: 'سرعت پروفایل پیش‌فرض را روی 2M/5M محدود کنید.', hint: '/ip hotspot user profile set default rate-limit=2M/5M', expect: 'profile set .*rate-limit=2M/5M', say: 'هر مهمان حداکثر ۵ مگابیت دانلود دارد.', win: { nodes: [], links: [] } },
    { goal: 'کاربران فعال و متصل را ببینید.', hint: '/ip hotspot active print', expect: 'hotspot active print', say: 'لپ‌تاپ هم وارد شد. هتل آنلاین است! 🏨', win: { nodes: ['pc'], links: [['r', 'pc']] } }
  ] },
{ order: 8, slug: 'pppoe', icon: '🏠', title: 'سرور PPPoE', story: 'شما یک ISP محلی هستید و هر مشترک باید با نام کاربری و رمز اختصاصی به اینترنت وصل شود.',
  nodes: [N('c', 'مشترک', 'pc', 80, 160), N('r', 'PPPoE Server', 'router', 290, 160), N('isp', 'اینترنت', 'cloud', 510, 160)],
  links: [['c', 'r'], ['r', 'isp']], bad: [], start: { nodes: ['r', 'isp'], links: [['r', 'isp']] },
  steps: [
    { goal: 'یک pool به نام pppoe-pool با بازه‌ی 10.20.0.10-10.20.0.200 بسازید.', hint: '/ip pool add name=pppoe-pool ranges=10.20.0.10-10.20.0.200', expect: 'ip pool add .*name=pppoe-pool', say: 'آدرس‌هایی برای دادن به مشترک‌ها آماده شد.', win: { nodes: [], links: [] } },
    { goal: 'پروفایل pppoe-prof را با local-address=10.20.0.1 و remote-address=pppoe-pool بسازید.', hint: '/ppp profile add name=pppoe-prof local-address=10.20.0.1 remote-address=pppoe-pool', expect: 'ppp profile add .*remote-address=pppoe-pool', say: 'پروفایل آماده است.', win: { nodes: [], links: [] } },
    { goal: 'برای مشترک user1 یک secret با service=pppoe بسازید.', hint: '/ppp secret add name=user1 password=pass1 service=pppoe profile=pppoe-prof', expect: 'ppp secret add .*service=pppoe', wrong: [{ re: 'service=(?!pppoe)', msg: 'برای این ماموریت service باید pppoe باشد.' }], say: 'حساب مشترک ساخته شد.', win: { nodes: [], links: [] } },
    { goal: 'سرور PPPoE را روی ether2 فعال کنید.', hint: '/interface pppoe-server server add interface=ether2 service-name=isp default-profile=pppoe-prof disabled=no', expect: 'pppoe-server server add .*interface=ether2', wrong: [{ re: 'pppoe-server server add(?!.*interface)', msg: 'اینترفیس سمت مشترک‌ها را مشخص کنید: interface=ether2' }], say: 'مشترک وصل شد! 🏠', win: { nodes: ['c'], links: [['c', 'r']] } },
    { goal: 'اتصال‌های فعال PPP را ببینید.', hint: '/ppp active print', expect: 'ppp active print', say: 'user1 با آدرس 10.20.0.10 آنلاین است.', win: { nodes: [], links: [] } }
  ] },
{ order: 9, slug: 'load-balance', icon: '⚖️', title: 'دو ISP و Failover', story: 'شرکت دو خط اینترنت دارد. اگر خط اصلی قطع شد، ترافیک باید خودکار به خط پشتیبان برود.',
  nodes: [N('i1', 'ISP اصلی', 'cloud', 90, 70), N('i2', 'ISP پشتیبان', 'cloud', 90, 255), N('r', 'روتر', 'router', 310, 160), N('pc', 'کاربران', 'pc', 530, 160)],
  links: [['i1', 'r'], ['i2', 'r'], ['r', 'pc']], bad: [], start: { nodes: ['r'], links: [] },
  steps: [
    { goal: 'روی ether1 آدرس 192.168.1.2/24 (خط اصلی) بدهید.', hint: '/ip address add address=192.168.1.2/24 interface=ether1', expect: '(?=.*interface=ether1)(?:ip address add .*192\\.168\\.1\\.2/24)', say: 'خط اصلی وصل شد.', win: { nodes: ['i1'], links: [['i1', 'r']] } },
    { goal: 'روی ether2 آدرس 192.168.2.2/24 (خط پشتیبان) بدهید.', hint: '/ip address add address=192.168.2.2/24 interface=ether2', expect: '(?=.*interface=ether2)(?:ip address add .*192\\.168\\.2\\.2/24)', say: 'خط پشتیبان هم وصل شد.', win: { nodes: ['i2'], links: [['i2', 'r']] } },
    { goal: 'مسیر پیش‌فرض اصلی: gateway=192.168.1.1 با distance=1.', hint: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1', expect: 'route add .*gateway=192\\.168\\.1\\.1 .*distance=1', wrong: [{ re: 'route add(?!.*distance)', msg: 'بدون distance، اولویت مسیرها مشخص نیست.' }], say: 'اینترنت از خط اصلی می‌رود.', win: { nodes: ['pc'], links: [['r', 'pc']] } },
    { goal: 'مسیر پشتیبان: gateway=192.168.2.1 با distance=2.', hint: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=2', expect: 'route add .*gateway=192\\.168\\.2\\.1 .*distance=2', wrong: [{ re: 'gateway=192\\.168\\.2\\.1 .*distance=1', msg: 'دو مسیر با distance برابر؛ برای پشتیبان عدد بزرگ‌تر بدهید.' }], say: 'مسیر پشتیبان آماده است.', win: { nodes: [], links: [] } },
    { goal: 'روی مسیر اصلی check-gateway=ping را فعال کنید تا قطعی تشخیص داده شود.', hint: '/ip route set [find gateway=192.168.1.1] check-gateway=ping', expect: '(?=.*gateway=\\S+)(?:route set .*check-gateway=ping)', say: 'اگر خط اصلی قطع شود، به پشتیبان می‌رویم. ⚖️', win: { nodes: [], links: [] } }
  ] }
];
