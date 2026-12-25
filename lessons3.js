const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 9, slug: 'arp-dns', title: 'ARP و DNS', level: 'MTCNA · بخش ۹',
  summary: 'دو سرویس نامرئی که هر ارتباطی به آن‌ها نیاز دارد: پیدا کردن MAC و تبدیل نام به IP.',
  scene: { nodes: [pc('a', 'PC', 80, 150), rt('r', 'روتر + DNS', 320, 150), net('i', 'سرور DNS', 550, 150)], links: [['a', 'r'], ['r', 'i']] },
  steps: [
    { title: 'ARP چیست؟', text: 'کامپیوتر IP همسایه را می‌داند ولی MAC او را نه. با ARP به همه می‌پرسد «صاحب این IP کیست؟» و جواب را در جدول ARP نگه می‌دارد.', say: 'کی صاحب ۱۹۲.۱۶۸.۸۸.۱ است؟', cmd: '/ip arp print', hop: ['a', 'r', 'a'] },
    { title: 'DNS روتر', text: 'روتر می‌تواند سؤال‌های DNS کاربران را جواب دهد و در cache نگه دارد. گزینه‌ی allow-remote-requests را فعال کنید.', say: 'google.com؟ جوابش را از قبل دارم!', cmd: '/ip dns set servers=8.8.8.8,1.1.1.1 allow-remote-requests=yes', hop: ['a', 'r', 'i', 'r', 'a'] },
    { title: 'رکورد ایستا', text: 'برای سرور داخلی یک نام دلخواه بسازید تا کاربران به‌جای IP از نام استفاده کنند.', say: 'nas.lan یعنی ۱۹۲.۱۶۸.۸۸.۱۰.', cmd: '/ip dns static add name=nas.lan address=192.168.88.10', hop: ['r'] }
  ],
  quiz: [{ q: 'ARP چه چیزی را پیدا می‌کند؟', options: ['MAC از روی IP', 'IP از روی نام', 'پورت از روی IP'], answer: 0, why: 'ARP آدرس MAC متناظر با یک IP را در همان شبکه می‌یابد.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["ARP و DNS", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «ARP و DNS» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 10, slug: 'vpn-wireguard', title: 'تونل و VPN با WireGuard', level: 'MTCNA · بخش ۱۰',
  summary: 'دو شبکه‌ی دور از هم را با یک تونل رمزشده مثل یک شبکه‌ی واحد کنیم.',
  scene: { nodes: [pc('a', 'شعبه', 70, 150), rt('r1', 'R-Office', 230, 150), net('i', 'اینترنت', 390, 150), rt('r2', 'R-Home', 540, 150)], links: [['a', 'r1'], ['r1', 'i'], ['i', 'r2']] },
  steps: [
    { title: 'ساخت اینترفیس', text: 'WireGuard با یک جفت کلید عمومی و خصوصی کار می‌کند. کلید خصوصی خودکار ساخته می‌شود و هرگز آن را به کسی ندهید.', say: 'کلید خصوصی من، راز من است!', cmd: '/interface wireguard add name=wg1 listen-port=13231', hop: ['r1'] },
    { title: 'تعریف Peer', text: 'کلید عمومی طرف مقابل، آدرس endpoint و شبکه‌هایی که از تونل رد می‌شوند (allowed-address) را بدهید.', say: 'فقط ۱۰.۸.۰.۰/۲۴ را از تونل بفرست.', cmd: '/interface wireguard peers add interface=wg1 public-key="کلید-عمومی-طرف-مقابل" endpoint-address=1.2.3.4 endpoint-port=13231 allowed-address=10.8.0.0/24', hop: ['r1', 'i', 'r2'] },
    { title: 'IP و فایروال', text: 'به تونل IP بدهید و پورت UDP 13231 را در فایروال روی WAN باز کنید.', say: 'تونل آماده است. بسته‌ها رمز می‌شوند.', cmd: '/ip address add address=10.8.0.1/24 interface=wg1\n/ip firewall filter add chain=input protocol=udp dst-port=13231 action=accept', hop: ['a', 'r1', 'i', 'r2'] }
  ],
  quiz: [{ q: 'WireGuard از چه پروتکلی در لایه ۴ استفاده می‌کند؟', options: ['TCP', 'UDP', 'ICMP'], answer: 1, why: 'WireGuard روی UDP کار می‌کند؛ پیش‌فرض MikroTik پورت 13231 است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["تونل و VPN با WireGuard", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «تونل و VPN با WireGuard» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 11, slug: 'tools-backup', title: 'ابزارها، لاگ و بکاپ', level: 'MTCNA · بخش ۱۱',
  summary: 'عیب‌یابی با Ping و Torch، خواندن لاگ و گرفتن بکاپ قبل از هر تغییر.',
  scene: { nodes: [pc('a', 'ادمین', 80, 150), rt('r', 'روتر', 320, 150), net('i', 'سرور مقصد', 550, 150)], links: [['a', 'r'], ['r', 'i']] },
  steps: [
    { title: 'Ping و Traceroute', text: 'Ping می‌گوید مقصد در دسترس است یا نه. Traceroute مسیر را قدم‌به‌قدم نشان می‌دهد تا بفهمید بسته کجا گیر می‌کند.', say: 'پینگ ۸.۸.۸.۸ را بزن!', cmd: '/ping 8.8.8.8 count=4\n/tool traceroute 8.8.8.8', hop: ['r', 'i', 'r'] },
    { title: 'Torch و Log', text: 'Torch ترافیک زنده‌ی یک اینترفیس را به تفکیک IP و پورت نشان می‌دهد. لاگ هم رویدادها و خطاها را نگه می‌دارد.', say: 'ببین چه کسی پهنای‌باند می‌خورد!', cmd: '/tool torch interface=ether1\n/log print where topics~"firewall"', hop: ['a', 'r'] },
    { title: 'بکاپ و Export', text: 'Backup باینری برای بازگردانی روی همان روتر است. Export متن خوانا می‌دهد و بین دستگاه‌ها قابل انتقال است. قبل از هر تغییر مهم یکی بگیرید.', say: 'اول بکاپ، بعد تغییر!', cmd: '/system backup save name=before-change\n/export file=config-export', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'کدام فایل برای انتقال تنظیمات بین دو مدل روتر بهتر است؟', options: ['Backup باینری', 'Export متنی', 'لاگ'], answer: 1, why: 'Export یک اسکریپت متنی است و بین مدل‌ها قابل استفاده است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["ابزارها، لاگ و بکاپ", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «ابزارها، لاگ و بکاپ» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] }
];
