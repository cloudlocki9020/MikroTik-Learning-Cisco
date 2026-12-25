const Lesson = require('./models/Lesson');
const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

const lessons = [
{ order: 1, slug: 'osi-tcpip', title: 'مدل OSI و TCP/IP', level: 'MTCNA · بخش ۱',
  summary: 'داده‌ها مثل بسته‌های پستی از چند لایه رد می‌شوند. اول بفهمیم هر لایه چه کاری می‌کند.',
  scene: { nodes: [pc('a', 'کامپیوتر شما', 80, 150), rt('r', 'میکروتیک', 300, 150), net('i', 'اینترنت', 520, 150)], links: [['a', 'r'], ['r', 'i']] },
  steps: [
    { title: 'لایه ۱ و ۲: کابل و MAC', text: 'لایه فیزیکی سیگنال را روی کابل می‌فرستد. لایه دو (Data Link) با آدرس MAC بین دو دستگاه هم‌شبکه پیام را جابه‌جا می‌کند. سوئیچ‌ها در همین لایه کار می‌کنند.', say: 'من فقط همسایه‌ها را با MAC می‌شناسم!', cmd: '/interface ethernet print', hop: ['a', 'r'] },
    { title: 'لایه ۳: آدرس IP', text: 'لایه Network با آدرس IP تعیین می‌کند بسته از کدام شبکه به کدام شبکه برود. وظیفه‌ی اصلی روتر همین‌جاست: مسیریابی.', say: 'من روتر هستم؛ مسیر را من انتخاب می‌کنم.', cmd: '/ip route print', hop: ['a', 'r', 'i'] },
    { title: 'لایه ۴: TCP و UDP', text: 'TCP اتصال مطمئن می‌سازد (وب، SSH). UDP سریع است و تضمین تحویل ندارد (DNS، تماس صوتی). هر سرویس یک شماره‌ی پورت دارد؛ مثلاً HTTP پورت ۸۰.', say: 'پورت یعنی شماره‌ی در خانه‌ی مقصد.', cmd: '/ip service print', hop: ['i', 'r', 'a'] }
  ],
  quiz: [{ q: 'روتر بر اساس چه چیزی مسیریابی می‌کند؟', options: ['آدرس MAC', 'آدرس IP', 'رنگ کابل'], answer: 1, why: 'مسیریابی کار لایه ۳ و بر پایه‌ی IP است.' }] },

{ order: 2, slug: 'winbox-first-config', title: 'اتصال اول با Winbox', level: 'MTCNA · بخش ۲',
  summary: 'از ریست روتر تا ورود با Winbox و تنظیم رمز. اولین قدم هر مهندس شبکه.',
  scene: { nodes: [pc('a', 'لپ‌تاپ + Winbox', 100, 150), rt('r', 'RouterBOARD', 420, 150)], links: [['a', 'r']] },
  steps: [
    { title: 'اتصال کابل به ether2', text: 'کابل را به پورت ether2 (نه ether1 که معمولاً WAN است) وصل کنید. روتر با تنظیم پیش‌فرض آدرس 192.168.88.1 دارد.', say: 'سلام! آدرس من ۱۹۲.۱۶۸.۸۸.۱ است.', cmd: '', hop: ['a', 'r'] },
    { title: 'ورود با MAC', text: 'در Winbox روی تب Neighbors بزنید و روتر را با MAC انتخاب کنید. کاربر admin و رمز خالی است. این روش حتی بدون IP کار می‌کند.', say: 'با MAC هم می‌توانی مرا پیدا کنی.', cmd: '', hop: ['a', 'r'] },
    { title: 'رمز و نام دستگاه', text: 'اولین کار بعد از ورود: رمز قوی برای admin بگذارید و نام روتر را عوض کنید.', say: 'رمز خالی؟ هرگز!', cmd: '/user set admin password="رمز-قوی"\n/system identity set name=R1', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'روتر در تنظیم پیش‌فرض چه IP دارد؟', options: ['10.0.0.1', '192.168.88.1', '172.16.0.1'], answer: 1, why: 'پیش‌فرض میکروتیک 192.168.88.1 است.' }] },

{ order: 3, slug: 'ip-dhcp', title: 'آدرس‌دهی IP و DHCP', level: 'MTCNA · بخش ۳',
  summary: 'به روتر IP بدهیم و سرور DHCP بسازیم تا دستگاه‌ها خودکار آدرس بگیرند.',
  scene: { nodes: [pc('a', 'PC-1', 80, 80), pc('b', 'PC-2', 80, 230), rt('r', 'DHCP Server', 320, 150), net('i', 'اینترنت', 540, 150)], links: [['a', 'r'], ['b', 'r'], ['r', 'i']] },
  steps: [
    { title: 'IP روی اینترفیس LAN', text: 'برای شبکه‌ی 192.168.10.0/24 به bridge آدرس 192.168.10.1/24 بدهید. /24 یعنی ۲۴ بیت اول آدرس شبکه است.', say: 'این آدرس، دروازه‌ی همه‌ی کاربران می‌شود.', cmd: '/ip address add address=192.168.10.1/24 interface=bridge', hop: ['r'] },
    { title: 'ساخت DHCP', text: 'با یک دستور، pool آدرس و سرور DHCP می‌سازید. کلاینت‌ها در چهار مرحله (DORA) آدرس می‌گیرند: Discover، Offer، Request، Ack.', say: 'کسی IP می‌خواد؟ بیا بگیر!', cmd: '/ip dhcp-server setup', hop: ['a', 'r', 'a'] },
    { title: 'بررسی lease', text: 'لیست دستگاه‌هایی که آدرس گرفته‌اند را ببینید. می‌توانید یک lease را برای همیشه به یک MAC ثابت کنید (Static).', say: 'PC-2 هم آدرس گرفت.', cmd: '/ip dhcp-server lease print', hop: ['b', 'r', 'b'] }
  ],
  quiz: [{ q: 'ترتیب مراحل DHCP چیست؟', options: ['DORA', 'ARP', 'SYN'], answer: 0, why: 'Discover, Offer, Request, Acknowledge.' }] },

{ order: 4, slug: 'nat-firewall', title: 'NAT و فایروال', level: 'MTCNA · بخش ۴',
  summary: 'چطور چند کامپیوتر با یک IP عمومی به اینترنت می‌روند و چطور جلوی مهاجم را بگیریم.',
  scene: { nodes: [pc('a', 'LAN 192.168.10.x', 80, 150), rt('r', 'NAT + Firewall', 310, 150), net('i', 'اینترنت 8.8.8.8', 540, 150)], links: [['a', 'r'], ['r', 'i']] },
  steps: [
    { title: 'Masquerade', text: 'آدرس خصوصی کاربران هنگام خروج به IP عمومی روتر تبدیل می‌شود. این همان srcnat است.', say: 'من آدرس همه را عوض می‌کنم!', cmd: '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade', hop: ['a', 'r', 'i'] },
    { title: 'قانون connection state', text: 'ترافیک برگشتیِ اتصال‌های برقرارشده را مجاز کنید و بسته‌های invalid را بیندازید.', say: 'فقط جواب سؤال‌های خودمان را قبول می‌کنیم.', cmd: '/ip firewall filter add chain=input connection-state=established,related action=accept\n/ip firewall filter add chain=input connection-state=invalid action=drop', hop: ['i', 'r', 'a'] },
    { title: 'بستن ورودی از WAN', text: 'آخر زنجیره‌ی input بسته‌های ورودی از ether1 را drop کنید تا کسی از اینترنت به روتر نرسد.', say: 'از اینجا رد نمی‌شوی!', cmd: '/ip firewall filter add chain=input in-interface=ether1 action=drop', hop: ['i', 'r'] }
  ],
  quiz: [{ q: 'Masquerade در کدام chain است؟', options: ['dstnat', 'srcnat', 'forward'], answer: 1, why: 'برای خروج ترافیک LAN از srcnat استفاده می‌شود.' }] }
];

const all = lessons.concat(require('./content/lessons/lessons2'), require('./content/lessons/lessons3'), require('./content/lessons/lessons4'), require('./content/lessons/lessons5'), require('./content/lessons/lessons6'), require('./content/lessons/lessons7'), require('./content/lessons/lessons8'), require('./content/lessons/lessons9'), require('./content/lessons/lessons10'), require('./content/lessons/lessons11'), require('./content/lessons/lessons12'), require('./content/lessons/lessons13'), require('./content/lessons/lessons14'), require('./content/lessons/lessons15'), require('./content/lessons/lessons16'), require('./content/lessons/lessons18'), require('./content/lessons/lessons19'), require('./content/lessons/lessons20'), require('./content/lessons/lessons21'), require('./content/lessons/lessons22'), require('./content/lessons/lessons22b'), require('./content/lessons/lessons23'), require('./content/lessons/lessons23b'), require('./content/lessons/lessons24'), require('./content/lessons/lessons24b'), require('./content/lessons/lessons24c'));
module.exports = async () => {
  await Lesson.bulkWrite(all.map(l => ({ updateOne: { filter: { slug: l.slug }, update: { $set: Object.assign({}, l, { scene: l.scene, steps: l.steps, quiz: l.quiz }) }, upsert: true } })));
  console.log('Lessons synced:', all.length);
};
module.exports.all = all;
