const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 41, slug: 'ipv6-intro', title: 'مبانی IPv6', level: 'MTCNA · بخش ۴۱',
  summary: 'آدرس‌های ۱۲۸ بیتی، گرفتن پیشوند از ISP و فایروال IPv6 که ICMPv6 را باز می‌گذارد.',
  scene: { nodes: [pc('p', 'کاربران', 80, 150), rt('r', 'روتر', 320, 150), net('i', 'ISP (IPv6)', 560, 150)], links: [['p', 'r'], ['r', 'i']] },
  steps: [
    { title: 'IPv6 چه فرقی دارد؟', text: 'آدرس IPv6 ۱۲۸ بیتی و به‌صورت هگزادسیمال نوشته می‌شود (مثل 2001:db8:1::1). شبکه‌ی LAN استاندارد /64 است. چون آدرس‌ها بسیار زیادند، هر دستگاه آدرس عمومی خودش را دارد و معمولاً NAT لازم نیست؛ کنترل دسترسی با فایروال انجام می‌شود. آدرس‌هایی که با fe80:: شروع می‌شوند Link-local‌اند و فقط روی همان لینک معتبرند.', say: 'بدون NAT: هر دستگاه آدرس خودش را دارد.', cmd: '', hop: ['p', 'r', 'i'] },
    { title: 'گرفتن پیشوند از ISP', text: 'ISP معمولاً یک پیشوند بزرگ‌تر (مثل /56 یا /60) می‌دهد (Prefix Delegation). با DHCPv6 Client پیشوند را بگیرید و آن را در یک pool نگه دارید، بعد از همان pool به هر شبکه‌ی داخلی یک /64 بدهید. با advertise=yes کاربران پیشوند را از روتر یاد می‌گیرند و خودشان آدرس می‌سازند.', say: 'پیشوند را بگیر و تکه‌تکه کن.', cmd: '/ipv6 dhcp-client add interface=ether1 request=prefix pool-name=isp-prefix add-default-route=yes\n/ipv6 address add address=::1/64 from-pool=isp-prefix interface=bridge advertise=yes', hop: ['i', 'r', 'p'] },
    { title: 'فایروال IPv6', text: 'فایروال IPv6 جدا از IPv4 است (/ipv6 firewall). چون NAT ندارید، فایروال تنها سد دفاعی است: اتصال‌های برقرارشده مجاز، LAN مجاز و باقی Drop. ICMPv6 را هرگز کامل نبندید، چون کشف همسایه (ND) و بخش‌های اصلی کار IPv6 به آن وابسته است.', say: 'ICMPv6 را نبند!', cmd: '/ipv6 firewall filter add chain=input connection-state=established,related action=accept\n/ipv6 firewall filter add chain=input protocol=icmpv6 action=accept\n/ipv6 firewall filter add chain=input in-interface-list=LAN action=accept\n/ipv6 firewall filter add chain=input action=drop', hop: ['i', 'r'] }
  ],
  quiz: [{ q: 'چرا در IPv6 معمولاً NAT لازم نیست؟', options: ['چون IPv6 استفاده از NAT را ممنوع کرده است', 'چون تعداد آدرس‌ها بسیار زیاد است و هر دستگاه آدرس عمومی دارد', 'چون NAT سرعت را کم می‌کند'], answer: 1, why: 'آدرس‌ها آن‌قدر زیادند که نیازی به مخفی کردن چند دستگاه پشت یک آدرس نیست.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["مبانی IPv6", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «مبانی IPv6» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] }
];
