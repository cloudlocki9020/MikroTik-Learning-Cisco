const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 15, slug: 'stp-loop', icon: '🔁', title: 'حلقه‌ی شبکه و STP', story: 'دو سوئیچ با دو مسیر به هم وصل شده‌اند و یک حلقه ساخته‌اند. بسته‌های Broadcast بی‌پایان می‌چرخند و شبکه قطع شده است. با STP حلقه را بشکنید.',
  nodes: [N('r', 'روتر', 'router', 105, 165), N('s1', 'سوئیچ ۱', 'switch', 305, 65), N('s2', 'سوئیچ ۲', 'switch', 305, 265), N('pc', 'کاربران', 'pc', 540, 165)],
  links: [['r', 's1'], ['r', 's2'], ['s1', 's2'], ['s1', 'pc']], threat: [['s1', 's2']], bad: [['s1', 's2']], labels: [{ link: ['s1', 's2'], text: 'حلقه!' }],
  start: { nodes: ['r', 's1', 's2'], links: [['r', 's1'], ['r', 's2'], ['s1', 's2']] },
  steps: [
    { goal: 'وضعیت Bridge را ببینید.', hint: '/interface bridge print', expect: 'interface bridge print', say: 'protocol-mode روی none است؛ STP خاموش و حلقه فعال.', win: { nodes: [], links: [] } },
    { goal: 'پروتکل RSTP را روی bridge1 فعال کنید.', hint: '/interface bridge set bridge1 protocol-mode=rstp', expect: 'bridge set .*protocol-mode=(rstp|stp)', wrong: [{ re: 'protocol-mode=none', msg: 'none یعنی STP خاموش؛ باید rstp باشد.' }], say: 'RSTP مسیر اضافه را مسدود کرد و حلقه شکست. 🔁', win: { nodes: [], links: [], off: { nodes: [], links: [['s1', 's2']] } } },
    { goal: 'روتر را Root Bridge کنید (priority=0x1000).', hint: '/interface bridge set bridge1 priority=0x1000', expect: 'bridge set .*priority=(0x1000|4096)', say: 'کمترین priority برنده‌ی انتخابات Root است.', win: { nodes: [], links: [] } },
    { goal: 'پورت کاربران (ether3) را edge کنید.', hint: '/interface bridge port set [find interface=ether3] edge=yes', expect: '(?=.*interface=\\S+)(?:bridge port set .*edge=yes)', say: 'پورت کاربران سریع بالا می‌آید.', win: { nodes: ['pc'], links: [['s1', 'pc']] } },
    { goal: 'وضعیت پورت‌های Bridge را ببینید.', hint: '/interface bridge port print', expect: 'bridge port print', say: 'یک پورت در حالت blocking است؛ شبکه پایدار شد.', win: { nodes: [], links: [] } }
  ] },
{ order: 16, slug: 'netwatch', icon: '👁️', title: 'مانیتورینگ با Netwatch', story: 'سرور شرکت گاهی قطع می‌شود و شما بعد از شکایت کاربران خبردار می‌شوید. روتر را طوری تنظیم کنید که خودش قطعی را ببیند و خبر بدهد.',
  nodes: [N('adm', 'مدیر', 'phone', 85, 165), N('r', 'روتر', 'router', 295, 165), N('srv', 'سرور', 'server', 520, 165)],
  links: [['adm', 'r'], ['r', 'srv']], bad: [['r', 'srv']], labels: [{ link: ['r', 'srv'], text: '192.168.88.10' }],
  start: { nodes: ['adm', 'r'], links: [['adm', 'r']] },
  steps: [
    { goal: 'Netwatch را برای میزبان 192.168.88.10 با interval=10s بسازید.', hint: '/tool netwatch add host=192.168.88.10 interval=10s timeout=1s', expect: 'netwatch add .*host=192\\.168\\.88\\.10', wrong: [{ re: 'netwatch add(?!.*host)', msg: 'آدرس را با host=... بدهید.' }], say: 'روتر هر ۱۰ ثانیه سرور را Ping می‌کند.', win: { nodes: ['srv'], links: [['r', 'srv']] } },
    { goal: 'برای حالت قطع، یک down-script بنویسید که لاگ هشدار بزند.', hint: '/tool netwatch set [find host=192.168.88.10] down-script="/log warning server-down"', expect: '(?=.*host=\\S+)(?:netwatch set .*down-script=)', say: 'هر بار سرور قطع شود، این دستور اجرا می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'برای وصل شدن دوباره هم یک up-script بگذارید.', hint: '/tool netwatch set [find host=192.168.88.10] up-script="/log info server-up"', expect: '(?=.*host=\\S+)(?:netwatch set .*up-script=)', say: 'برگشتن سرور هم ثبت می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'لاگ‌هایی را ببینید که کلمه‌ی server دارند.', hint: '/log print where message~"server"', expect: 'log print', say: 'سرور قطع شد! Netwatch ثبتش کرد. 👁️', win: { nodes: [], links: [], off: { nodes: [], links: [['r', 'srv']] } } },
    { goal: 'ایمیل هشدار برای مدیر بفرستید.', hint: '/tool e-mail send to=admin@example.com subject=ServerDown body=check-now', expect: 'tool e-mail send .*to=\\S+', wrong: [{ re: 'e-mail send(?!.*to=)', msg: 'گیرنده را با to=... بنویسید.' }], say: 'ایمیل هشدار برای مدیر رفت. 📧', win: { nodes: [], links: [] } }
  ] },
{ order: 17, slug: 'dhcp-relay', icon: '🌉', title: 'DHCP Relay بین دو شعبه', story: 'سرور DHCP فقط در مرکز است ولی کاربران شعبه هم باید از آن آدرس بگیرند. Relay را روی روتر شعبه بسازید.',
  nodes: [N('pc', 'کاربران شعبه', 'pc', 75, 165), N('r2', 'روتر شعبه', 'router', 235, 165), N('r1', 'روتر مرکز', 'router', 400, 165), N('srv', 'DHCP Server', 'server', 565, 165)],
  links: [['pc', 'r2'], ['r2', 'r1'], ['r1', 'srv']], bad: [], labels: [{ link: ['r2', 'r1'], text: '172.16.0.0/30' }, { link: ['r1', 'srv'], text: '10.0.0.10' }],
  start: { nodes: ['r2', 'r1', 'srv'], links: [['r2', 'r1'], ['r1', 'srv']] },
  steps: [
    { goal: 'به شبکه‌ی شعبه آدرس 192.168.20.1/24 بدهید.', hint: '/ip address add address=192.168.20.1/24 interface=bridge', expect: '(?=.*interface=\\S+)(?:ip address add .*192\\.168\\.20\\.1/24)', say: 'دروازه‌ی شعبه ساخته شد.', win: { nodes: [], links: [] } },
    { goal: 'Relay بسازید و آدرس سرور 10.0.0.10 را بدهید.', hint: '/ip dhcp-relay add name=relay1 interface=bridge dhcp-server=10.0.0.10 local-address=192.168.20.1', expect: '(?=.*interface=\\S+)(?:dhcp-relay add .*dhcp-server=10\\.0\\.0\\.10)', wrong: [{ re: 'dhcp-relay add(?!.*dhcp-server)', msg: 'آدرس سرور DHCP را با dhcp-server بدهید.' }], say: 'درخواست‌ها به مرکز فرستاده می‌شوند.', win: { nodes: ['pc'], links: [['pc', 'r2']] } },
    { goal: 'مسیر شبکه‌ی 10.0.0.0/24 را از طریق gateway=172.16.0.1 بسازید.', hint: '/ip route add dst-address=10.0.0.0/24 gateway=172.16.0.1', expect: '(?=.*gateway=172\.16\.0\.1)(?:route add .*dst-address=10\\.0\\.0\\.0/24)', wrong: [{ re: 'route add(?!.*dst-address=10\\.0\\.0\\.0/24)', msg: 'مقصد باید شبکه‌ی سرور یعنی 10.0.0.0/24 باشد.' }], say: 'روتر شعبه راه رسیدن به سرور را می‌داند.', win: { nodes: [], links: [] } },
    { goal: 'وضعیت Relay را ببینید.', hint: '/ip dhcp-relay print', expect: 'dhcp-relay print', say: 'کاربران شعبه از سرور مرکز آدرس گرفتند. 🌉', win: { nodes: [], links: [] } }
  ] }
];
