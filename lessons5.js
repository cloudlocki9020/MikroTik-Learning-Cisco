const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });

module.exports = [
{ order: 16, slug: 'stp-bridge', title: 'STP و جلوگیری از حلقه', level: 'MTCNA · بخش ۱۶',
  summary: 'چرا یک کابل اضافه می‌تواند کل شبکه را از کار بیندازد و STP چطور جلوی آن را می‌گیرد.',
  scene: { nodes: [rt('r', 'روتر', 90, 150), rt('s1', 'سوئیچ ۱', 300, 60), rt('s2', 'سوئیچ ۲', 300, 240), pc('p', 'کاربران', 540, 150)], links: [['r', 's1'], ['r', 's2'], ['s1', 's2'], ['s1', 'p']] },
  steps: [
    { title: 'حلقه چه می‌کند؟', text: 'اگر دو سوئیچ با دو مسیر به هم وصل باشند، پیام‌های Broadcast بی‌پایان دور می‌چرخند و پهنای‌باند را پر می‌کنند. به آن Broadcast Storm می‌گویند و شبکه قطع می‌شود.', say: 'این بسته هیچ‌وقت تمام نمی‌شود!', cmd: '/interface bridge print', hop: ['s1', 's2', 'r', 's1'] },
    { title: 'RSTP و Root Bridge', text: 'STP یکی از مسیرهای اضافه را مسدود می‌کند. دستگاهی که کمترین priority را دارد Root Bridge می‌شود و مسیرها نسبت به آن محاسبه می‌شوند. RSTP نسخه‌ی سریع‌تر است.', say: 'یک مسیر را می‌بندم، شبکه سالم می‌ماند.', cmd: '/interface bridge set bridge1 protocol-mode=rstp priority=0x1000', hop: ['r', 's1', 'p'] },
    { title: 'پورت Edge', text: 'پورتی که فقط به کامپیوتر وصل است را edge کنید تا برای تبادل STP معطل نشود و سریع بالا بیاید.', say: 'این پورت مستقیم به کاربر می‌رسد.', cmd: '/interface bridge port set [find interface=ether3] edge=yes', hop: ['s1', 'p'] }
  ],
  quiz: [{ q: 'STP برای چه کاری استفاده می‌شود؟', options: ['جلوگیری از حلقه‌ی لایه ۲', 'افزایش سرعت اینترنت', 'ساخت NAT'], answer: 0, why: 'STP مسیرهای تکراری را مسدود می‌کند تا حلقه ایجاد نشود.' }] },

{ order: 17, slug: 'netwatch-monitoring', title: 'Netwatch و مانیتورینگ', level: 'MTCNA · بخش ۱۷',
  summary: 'روتر خودش سرورها را زیر نظر بگیرد و در صورت قطعی خبر بدهد.',
  scene: { nodes: [pc('a', 'مدیر', 80, 150), rt('r', 'روتر', 320, 150), pc('s', 'سرور', 550, 150)], links: [['a', 'r'], ['r', 's']] },
  steps: [
    { title: 'Ping مداوم', text: 'Netwatch هر چند ثانیه یک میزبان را Ping می‌کند. اگر جواب نیامد، وضعیت آن down می‌شود و اگر آمد، up.', say: 'سرور هنوز زنده است؟', cmd: '/tool netwatch add host=192.168.88.10 interval=10s timeout=1s', hop: ['r', 's', 'r'] },
    { title: 'اسکریپت قطع و وصل', text: 'برای هر وضعیت می‌توانید یک دستور تعریف کنید؛ مثلاً ثبت لاگ، فعال کردن مسیر پشتیبان یا ارسال هشدار.', say: 'قطع شد؟ همین الان یک لاگ می‌زنم!', cmd: '/tool netwatch set [find host=192.168.88.10] down-script="/log warning server-down"', hop: ['r'] },
    { title: 'هشدار با ایمیل', text: 'با ابزار e-mail می‌توانید هشدار را برای مدیر بفرستید. قبلش سرور SMTP را در /tool e-mail تنظیم کنید.', say: 'مدیر بیدار شو، سرور قطع شد!', cmd: '/tool e-mail send to=admin@example.com subject=ServerDown body=check-now', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'Netwatch چطور وضعیت یک میزبان را می‌فهمد؟', options: ['با Ping مداوم', 'با خواندن لاگ سرور', 'با اسکن پورت‌ها'], answer: 0, why: 'Netwatch میزبان را به‌صورت دوره‌ای Ping می‌کند.' }] },

{ order: 18, slug: 'dhcp-relay-branches', title: 'DHCP Relay برای چند شعبه', level: 'MTCNA · بخش ۱۸',
  summary: 'وقتی سرور DHCP در شبکه‌ی دیگری است، Relay درخواست‌ها را به آنجا می‌رساند.',
  scene: { nodes: [pc('p', 'کاربران شعبه', 70, 150), rt('r2', 'روتر شعبه', 240, 150), rt('r1', 'روتر مرکز', 410, 150), pc('s', 'DHCP Server', 570, 150)], links: [['p', 'r2'], ['r2', 'r1'], ['r1', 's']] },
  steps: [
    { title: 'مشکل Broadcast', text: 'کلاینت DHCP یک Broadcast می‌فرستد و روتر Broadcast را عبور نمی‌دهد. پس سرور DHCP که در شبکه‌ی دیگری است درخواست را نمی‌بیند.', say: 'Broadcast از روتر رد نمی‌شود!', cmd: '', hop: ['p', 'r2'] },
    { title: 'ساخت Relay', text: 'روی روتر شعبه، Relay درخواست را به‌صورت Unicast مستقیم به سرور می‌فرستد. باید آدرس سرور و آدرس محلی روتر را بدهید.', say: 'من پیک هستم: درخواست را به مرکز می‌برم.', cmd: '/ip dhcp-relay add name=relay1 interface=bridge dhcp-server=10.0.0.10 local-address=192.168.20.1', hop: ['p', 'r2', 'r1', 's'] },
    { title: 'مسیر برگشت', text: 'سرور باید بتواند به شبکه‌ی شعبه برگردد؛ پس مسیر مناسب در روترها لازم است. سرور هم باید برای شبکه‌ی شعبه یک pool تعریف کرده باشد.', say: 'جواب سرور هم باید راه برگشت داشته باشد.', cmd: '/ip route add dst-address=10.0.0.0/24 gateway=172.16.0.1', hop: ['s', 'r1', 'r2', 'p'] }
  ],
  quiz: [{ q: 'DHCP Relay چه زمانی لازم است؟', options: ['وقتی سرور DHCP در شبکه‌ی دیگری است', 'وقتی IP ثابت است', 'برای رمز Wi-Fi'], answer: 0, why: 'Relay درخواست Broadcast را به سرور راه‌دور می‌رساند.' }] }
];
