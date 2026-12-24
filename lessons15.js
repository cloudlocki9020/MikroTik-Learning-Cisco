const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });
module.exports = [
{ order: 63, slug: 'tunnels-eoip-gre', title: 'تونل‌های EoIP، GRE و کلاینت L2TP', level: 'MTCNA · بخش ۴۲',
  summary: 'تفاوت تونل لایه ۲ (EoIP) و لایه ۳ (GRE/IPIP)، رمزنگاری و اتصال به سرور VPN.',
  scene: { nodes: [pc('a', 'LAN-A', 70, 150), rt('r', 'R-A', 250, 150), net('n', 'اینترنت', 400, 150), rt('b', 'R-B', 540, 150)], links: [['a', 'r'], ['r', 'n'], ['n', 'b']] },
  steps: [
    { title: 'EoIP: لایه ۲ روی IP', text: 'EoIP فریم‌های اترنت را روی یک لینک IP حمل می‌کند؛ دو شبکه‌ی دور مثل یک سوئیچ مشترک می‌شوند. برای این کار اینترفیس EoIP را با پورت LAN در یک Bridge می‌گذارند و tunnel-id دو سر یکسان است. EoIP رمزنگاری ندارد و Broadcast را هم می‌فرستد؛ حواستان به حلقه (Loop) باشد.', say: 'یک LAN، دو شهر.', cmd: '/interface eoip add name=eoip-b remote-address=198.51.100.2 tunnel-id=10\n/interface bridge add name=bridge-l2\n/interface bridge port add bridge=bridge-l2 interface=eoip-b\n/interface bridge port add bridge=bridge-l2 interface=ether2', hop: ['a', 'r', 'n', 'b'] },
    { title: 'GRE و IPIP: لایه ۳', text: 'GRE و IPIP بسته‌های IP را داخل IP می‌گذارند و بین دو شبکه‌ی جدا یک لینک مسیریابی‌شده می‌سازند. GRE می‌تواند پروتکل‌های مسیریابی (مثل OSPF) را هم حمل کند. هیچ‌کدام به‌تنهایی رمزنگاری ندارند؛ با ipsec-secret می‌توان IPsec روی آن‌ها اضافه کرد.', say: 'بدون IPsec، محتوا خوانا می‌رود.', cmd: '/interface gre add name=gre-b local-address=203.0.113.2 remote-address=198.51.100.2 ipsec-secret=CHANGE-ME\n/ip address add address=10.9.9.1/30 interface=gre-b\n/ip route add dst-address=192.168.20.0/24 gateway=10.9.9.2', hop: ['r', 'n', 'b'] },
    { title: 'روتر به‌عنوان کلاینت VPN', text: 'روتر شعبه می‌تواند خودش کلاینت L2TP/IPsec باشد و به سرور دفتر وصل شود. بعد از اتصال یک اینترفیس l2tp-out1 دارید که باید برایش مسیر و (در صورت نیاز) NAT بسازید. use-ipsec=yes رمزنگاری را فعال می‌کند.', say: 'کلاینت L2TP + مسیر + NAT.', cmd: '/interface l2tp-client add name=l2tp-out1 connect-to=203.0.113.5 user=vpn1 password=CHANGE-ME use-ipsec=yes ipsec-secret=CHANGE-ME disabled=no\n/ip route add dst-address=192.168.10.0/24 gateway=l2tp-out1', hop: ['r', 'n', 'b'] }
  ],
  quiz: [{ q: 'EoIP چه چیزی را روی لینک IP حمل می‌کند؟', options: ['فقط بسته‌های IP', 'فریم‌های اترنت (لایه ۲)', 'فقط DNS'], answer: 1, why: 'به همین دلیل با یک Bridge دو LAN را یکی می‌کند.' }] },

{ order: 64, slug: 'scripting-basics', title: 'مبانی اسکریپت‌نویسی RouterOS', level: 'پیشرفته · بخش ۴',
  summary: 'ساخت و اجرای اسکریپت، انتخاب موارد با find و زمان‌بندی خودکار.',
  scene: { nodes: [pc('a', 'مدیر', 90, 150), rt('r', 'روتر', 330, 150), net('t', 'Scheduler', 570, 150)], links: [['a', 'r'], ['r', 't']] },
  steps: [
    { title: 'ساخت و اجرای اسکریپت', text: 'اسکریپت در /system script با نام و متن (source) ذخیره می‌شود و با run اجرا می‌شود. هر دستوری که در ترمینال می‌زنید در اسکریپت هم کار می‌کند؛ پس اول دستور را دستی تست کنید و بعد آن را به اسکریپت تبدیل کنید.', say: 'اول دستی، بعد اسکریپت.', cmd: '/system script add name=clear-temp source="/ip firewall address-list remove [find list=temp]"\n/system script run clear-temp', hop: ['a', 'r'] },
    { title: 'انتخاب با find', text: 'کروشه [find شرط] همه‌ی موارد مطابق شرط را انتخاب می‌کند تا دستور روی آن‌ها اعمال شود؛ مثلاً remove [find list=temp]. قبل از remove همیشه همان find را با print تست کنید تا مطمئن شوید چه چیزی انتخاب می‌شود.', say: 'قبل از remove، print!', cmd: '/ip firewall address-list print where list=temp\n/ip firewall address-list remove [find list=temp]', hop: ['r'] },
    { title: 'زمان‌بندی', text: 'با Scheduler اسکریپت را در فاصله‌ی مشخص اجرا کنید: on-event نام اسکریپت (یا خود دستور) را می‌گیرد و interval فاصله‌ی تکرار را. اسکریپت‌های حساس را قبل از زمان‌بندی چند بار دستی امتحان کنید.', say: 'هر ساعت خودکار.', cmd: '/system scheduler add name=hourly-clean interval=1h on-event=clear-temp\n/system script print', hop: ['r', 't'] }
  ],
  quiz: [{ q: 'کروشه [find list=temp] در یک دستور چه کاری می‌کند؟', options: ['فایل را پیدا می‌کند', 'همه‌ی موارد مطابق شرط را انتخاب می‌کند تا دستور روی آن‌ها اجرا شود', 'بسته را ضبط می‌کند'], answer: 1, why: 'مثلاً remove [find list=temp] همه‌ی موارد آن لیست را پاک می‌کند.' }] }
];
