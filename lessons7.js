const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 21, slug: 'queue-tree-pcq', title: 'PCQ و Queue Tree', level: 'MTCNA · بخش ۲۱',
  summary: 'تقسیم عادلانه‌ی پهنای‌باند بین کاربران و کنترل پیشرفته‌ی QoS با Queue Tree.',
  scene: { nodes: [pc('a', 'کاربر ۱', 70, 60), pc('b', 'کاربر ۲', 70, 240), rt('r', 'روتر', 320, 150), net('i', 'اینترنت', 560, 150)], links: [['a', 'r'], ['b', 'r'], ['r', 'i']] },
  steps: [
    { title: 'مشکل Simple Queue', text: 'با Simple Queue باید برای هر کاربر دستی سقف تعیین کنید. اگر کاربران کم و زیاد شوند، باید همه‌چیز را دوباره تنظیم کنید.', say: 'ده نفر؟ سی نفر؟ هر بار تنظیم دستی؟', cmd: '', hop: ['a', 'r', 'i'] },
    { title: 'PCQ', text: 'PCQ (Per Connection Queue) یک نوع صف است که پهنای‌باند را خودکار بین مبدأها یا مقصدها تقسیم می‌کند. برای دانلود dst-address و برای آپلود src-address را معیار قرار می‌دهیم.', say: 'سهم همه مساوی؛ خودکار!', cmd: '/queue type add name=pcq-down kind=pcq pcq-classifier=dst-address\n/queue type add name=pcq-up kind=pcq pcq-classifier=src-address\n/queue simple add name=all target=192.168.88.0/24 max-limit=20M/50M queue=pcq-up/pcq-down', hop: ['i', 'r', 'a'] },
    { title: 'Queue Tree', text: 'Queue Tree انعطاف بیشتری دارد: ابتدا بسته‌ها را با Mangle علامت می‌زنید و بعد برای هر علامت سقف یا اولویت می‌گذارید. برای QoS پیچیده مناسب است.', say: 'وب را با اولویت بالا بفرست!', cmd: '/ip firewall mangle add chain=forward action=mark-packet new-packet-mark=web protocol=tcp dst-port=80,443 passthrough=no\n/queue tree add name=web-q parent=global packet-mark=web max-limit=10M', hop: ['b', 'r', 'i'] }
  ],
  quiz: [{ q: 'PCQ برای دانلود کاربران کدام classifier را به‌کار می‌برد؟', options: ['dst-address', 'src-address', 'dst-port'], answer: 0, why: 'ترافیک دانلود به سمت کاربر می‌رود، پس مقصد (dst-address) معیار است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["PCQ و Queue Tree", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «PCQ و Queue Tree» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 22, slug: 'monitoring-tools', title: 'ابزارهای نظارت: Sniffer، SNMP و Graphing', level: 'MTCNA · بخش ۲۲',
  summary: 'بفهمید روی شبکه چه می‌گذرد: ضبط بسته‌ها، آمار با SNMP و نمودار مصرف.',
  scene: { nodes: [pc('n', 'مانیتور', 80, 150), rt('r', 'روتر', 320, 150), pc('u', 'دستگاه کاربر', 550, 150)], links: [['n', 'r'], ['r', 'u']] },
  steps: [
    { title: 'Packet Sniffer', text: 'Sniffer بسته‌های عبوری را ضبط می‌کند تا بتوانید مشکل را تحلیل کنید. حتماً با فیلتر (IP یا پورت) کارش کنید تا حافظه پر نشود.', say: 'من هر بسته‌ای که رد شود می‌بینم!', cmd: '/tool sniffer set filter-ip-address=192.168.88.50/32\n/tool sniffer start\n/tool sniffer packet print', hop: ['u', 'r'] },
    { title: 'SNMP و Graphing', text: 'SNMP به ابزارهای مانیتورینگ اجازه می‌دهد آمار روتر را بخوانند. Graphing هم نمودار مصرف اینترفیس‌ها را روی خود روتر می‌سازد.', say: 'مصرف ساعت ۳ شب چرا بالا بود؟', cmd: '/snmp set enabled=yes contact=admin location=office\n/tool graphing interface add interface=ether1', hop: ['r', 'n'] },
    { title: 'Bandwidth Test', text: 'برای سنجش سرعت واقعی بین دو روتر میکروتیک از Bandwidth Test استفاده می‌شود. توجه کنید خودش پهنای‌باند را پر می‌کند و نباید در ساعت شلوغی روی لینک اصلی اجرا شود.', say: 'سرعت واقعی را اندازه بگیر، نه حدس!', cmd: '/tool bandwidth-test address=10.0.0.2 direction=both', hop: ['r', 'u', 'r'] }
  ],
  quiz: [{ q: 'چرا Packet Sniffer را با فیلتر اجرا می‌کنیم؟', options: ['تا حافظه و نویز کمتر شود', 'تا سرعت اینترنت بالا برود', 'تا رمز عوض شود'], answer: 0, why: 'ضبط همه‌ی ترافیک حافظه را پر می‌کند و تحلیل را سخت می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Sniffer، SNMP و Graphing", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Sniffer، SNMP و Graphing» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 23, slug: 'tunnels-ppp', title: 'تونل‌های PPP: PPTP، SSTP و L2TP/IPsec', level: 'MTCNA · بخش ۲۳',
  summary: 'تفاوت پروتکل‌های رایج VPN و ساخت یک سرور L2TP/IPsec.',
  scene: { nodes: [pc('a', 'کارمند از خانه', 80, 150), net('i', 'اینترنت', 320, 150), rt('r', 'روتر شرکت', 560, 150)], links: [['a', 'i'], ['i', 'r']] },
  steps: [
    { title: 'چرا تونل PPP؟', text: 'کاربر راه‌دور با نام کاربری و رمز به شبکه‌ی داخلی وصل می‌شود و مثل یک کامپیوتر داخل شرکت کار می‌کند. در RouterOS چند پروتکل برای این کار هست.', say: 'از خانه به شبکه‌ی شرکت!', cmd: '', hop: ['a', 'i', 'r'] },
    { title: 'مقایسه‌ی پروتکل‌ها', text: 'PPTP قدیمی و ناامن است و نباید استفاده شود. SSTP روی TCP 443 و SSL کار می‌کند و از فایروال‌ها راحت‌تر رد می‌شود. L2TP همراه با IPsec رمزنگاری قوی می‌دهد. WireGuard هم گزینه‌ی مدرن‌تر و ساده‌تر است.', say: 'PPTP؟ هرگز! امنیتش ضعیف است.', cmd: '', hop: ['r', 'i', 'a'] },
    { title: 'سرور L2TP/IPsec', text: 'سرور L2TP را با IPsec فعال می‌کنید، یک پروفایل و حساب کاربری می‌سازید و بعد کلاینت با همان کلید مشترک (secret) وصل می‌شود. رمزها را در محیط واقعی قوی و یکتا انتخاب کنید.', say: 'با کلید مشترک وارد شو.', cmd: '/interface l2tp-server server set enabled=yes use-ipsec=yes ipsec-secret=CHANGE-ME default-profile=vpn-prof\n/ppp secret add name=vpn1 password=CHANGE-ME-TOO service=l2tp profile=vpn-prof', hop: ['a', 'i', 'r'] }
  ],
  quiz: [{ q: 'کدام پروتکل را به‌دلیل ضعف امنیتی نباید استفاده کرد؟', options: ['PPTP', 'WireGuard', 'L2TP/IPsec'], answer: 0, why: 'PPTP ضعف‌های امنیتی شناخته‌شده دارد و منسوخ است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["PPTP، SSTP و L2TP/IPsec", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «PPTP، SSTP و L2TP/IPsec» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] }
];
