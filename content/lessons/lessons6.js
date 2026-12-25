const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 19, slug: 'mangle-marking', title: 'Mangle و مسیریابی بر اساس ترافیک', level: 'پیشرفته · بخش ۱۹',
  summary: 'ترافیک‌های مختلف را علامت بزنیم و هر کدام را از مسیر دلخواه بفرستیم.',
  scene: { nodes: [pc('p', 'کاربران', 80, 150), rt('r', 'روتر', 320, 150), net('a', 'ISP-A', 560, 60), net('b', 'ISP-B', 560, 240)], links: [['p', 'r'], ['r', 'a'], ['r', 'b']] },
  steps: [
    { title: 'چرا Mangle؟', text: 'مسیریابی معمولی فقط به مقصد نگاه می‌کند. با Mangle می‌توانید بسته را بر اساس پورت، مبدأ یا نوع ترافیک علامت بزنید و بعد برای هر علامت مسیر جداگانه بدهید.', say: 'برچسب بزن، مسیر را خودت انتخاب کن!', cmd: '', hop: ['p', 'r'] },
    { title: 'علامت‌گذاری', text: 'در chain=prerouting بسته‌ها را قبل از تصمیم مسیریابی علامت می‌زنیم. passthrough=no یعنی بعد از علامت‌گذاری قانون‌های بعدی بررسی نشوند.', say: 'پورت ۸۰ و ۴۴۳؟ برچسب via_a.', cmd: '/ip firewall mangle add chain=prerouting protocol=tcp dst-port=80,443 action=mark-routing new-routing-mark=via_a passthrough=no', hop: ['p', 'r'] },
    { title: 'مسیر برای علامت', text: 'در RouterOS نسخه‌ی ۷ اول یک جدول مسیریابی می‌سازیم و بعد مسیر پیش‌فرض را با routing-table روی آن می‌گذاریم.', say: 'برچسب via_a؟ از ISP-A برو.', cmd: '/routing table add name=via_a fib\n/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 routing-table=via_a', hop: ['p', 'r', 'a'] }
  ],
  quiz: [{ q: 'Mangle برای علامت‌گذاری مسیر در کدام chain نوشته می‌شود؟', options: ['forward', 'prerouting', 'input'], answer: 1, why: 'قبل از تصمیم مسیریابی باید علامت زده شود؛ یعنی prerouting.' }, { q: "mark-routing برای چه کاری استفاده می‌شود؟", options: ["انتخاب جدول مسیر یا مسیر خاص", "افزایش سرعت", "رمزنگاری"], answer: 0, why: "با Policy Routing." }] },

{ order: 20, slug: 'ospf-intro', title: 'OSPF: مسیریابی پویا', level: 'پیشرفته · بخش ۲۰',
  summary: 'به‌جای مسیر ایستا، بگذاریم روترها خودشان مسیرها را به هم یاد بدهند.',
  scene: { nodes: [rt('r1', 'R1', 90, 150), rt('r2', 'R2', 310, 60), rt('r3', 'R3', 310, 240), pc('b', 'LAN-B', 550, 60)], links: [['r1', 'r2'], ['r1', 'r3'], ['r2', 'r3'], ['r2', 'b']] },
  steps: [
    { title: 'مسیر پویا چیست؟', text: 'با مسیر ایستا باید روی هر روتر دستی مسیر بنویسید. OSPF روترها را وادار می‌کند خودشان همسایه‌ها را پیدا کنند، مسیرها را تبادل کنند و با قطع یک لینک مسیر جدیدی بسازند.', say: 'سلام همسایه! تو کدام شبکه‌ها را می‌شناسی؟', cmd: '', hop: ['r1', 'r2', 'r1'] },
    { title: 'Instance و Area', text: 'ابتدا یک Instance با router-id یکتا بسازید. شبکه‌های OSPF در Areaها گروه می‌شوند و Area صفر (backbone) مرکز است.', say: 'من R1 هستم و در Area صفر کار می‌کنم.', cmd: '/routing ospf instance add name=ospf1 version=2 router-id=1.1.1.1\n/routing ospf area add name=backbone area-id=0.0.0.0 instance=ospf1', hop: ['r1'] },
    { title: 'اعلام شبکه‌ها', text: 'با Interface Template مشخص می‌کنید روی کدام شبکه‌ها OSPF اجرا شود. شبکه‌ی کاربران را passive کنید تا روی آن Hello فرستاده نشود. با neighbor print وضعیت Full را ببینید.', say: 'همه‌ی همسایه‌ها Full شدند!', cmd: '/routing ospf interface-template add area=backbone networks=10.0.12.0/30\n/routing ospf neighbor print', hop: ['r1', 'r2', 'b'] }
  ],
  quiz: [{ q: 'Area صفر در OSPF چه نام دیگری دارد؟', options: ['backbone', 'edge', 'stub'], answer: 0, why: 'Area 0.0.0.0 را backbone می‌نامند و همه‌ی Areaها باید به آن وصل باشند.' }, { q: "OSPF چه نوع پروتکل است؟", options: ["Link-State", "Distance-Vector", "Path-Vector"], answer: 0, why: "EIGRP distance-vector و BGP path-vector است." }] }
];
