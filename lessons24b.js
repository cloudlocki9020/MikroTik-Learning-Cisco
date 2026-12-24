// ===== سرفصل‌های جاافتاده CCNA (طبق Blueprint رسمی 200-301 v1.1) =====
const R = (id, label, x, y, type) => ({ id, label, x, y, type: type || 'router' });
const P = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const CL = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 204, slug: 'ccna-automation-sdn', title: 'CCNA: اتوماسیون، SDN و معماری Controller-Based', level: 'CCNA · ۶.۱ و ۶.۳',
  summary: 'تأثیر اتوماسیون بر مدیریت شبکه، تفاوت شبکه‌ی سنتی با Controller-Based، Overlay/Underlay و Fabric، Control Plane و Data Plane.',
  scene: { nodes: [P('a', 'مدیر', 90, 150), R('c', 'Controller', 330, 150), R('s1', 'SW1', 580, 80), R('s2', 'SW2', 580, 220)], links: [['a', 'c'], ['c', 's1'], ['c', 's2']] },
  steps: [
    { title: 'چرا اتوماسیون', text: 'در شبکه‌ی سنتی هر دستگاه را دستی تنظیم می‌کنید؛ در شبکه‌ی ۲۰۰ سوئیچ این کار کند و پر از خطای انسانی است. اتوماسیون یعنی تنظیمات را از یک جا تعریف و روی همه‌ی دستگاه‌ها اعمال کنید، تغییرات را نسخه‌بندی کنید و در ثانیه‌ها برگردانید. نتیجه: سرعت، یکنواختی، کمبود خطا و امکان تست خودکار.', say: 'اتوماسیون = یکنواختی و سرعت.', cmd: 'ansible-playbook deploy.yml', hop: ['a', 'c'] },
    { title: 'شبکه‌ی سنتی در برابر Controller', text: 'در شبکه‌ی سنتی هر دستگاه خودش تصمیم می‌گیرد (کنترل پلن توزیع‌شده) و مدیریت دستگاه‌به‌دستگاه است. در معماری Controller-Based یک کنترلر مرکزی (مثل Cisco Catalyst Center یا WLC) کل شبکه را می‌بیند و به دستگاه‌ها می‌گوید چه کنند. کنترلر از طریق API جنوبی (Southbound) با دستگاه‌ها حرف می‌زند و از طریق API شمالی (Northbound) با برنامه‌ها و مدیرها.', say: 'کنترلر مرکزی = یک دید از کل شبکه.', cmd: 'curl -X GET https://controller/api/v1/network-device', hop: ['c', 's1'] },
    { title: 'Control Plane و Data Plane', text: 'Control Plane همان جایی است که تصمیم گرفته می‌شود (مسیرها، همسایگی‌ها، سیاست‌ها) و Data Plane جایی که بسته‌ها واقعاً فوروارد می‌شوند. SDN این دو را جدا می‌کند: کنترلر تصمیم می‌گیرد و دستگاه‌ها فقط فوروارد می‌کنند. Overlay شبکه‌ای منطقی روی Underlay فیزیکی است (مثلاً VXLAN روی IP) و Fabric شبکه‌ی یکپارچه‌ای است که اینها را مدیریت می‌کند.', say: 'کنترل تصمیم، دیتا فوروارد.', cmd: 'show ip route', hop: ['s1', 'c'] },
    { title: 'مثال واقعی', text: 'SD-Access از Cisco: لایه‌ی Underlay (شبکه‌ی IP معمولی) + Overlay (VXLAN با LISP برای مسیریابی) + کنترلر Catalyst Center. مزیت‌ها: سگمنت‌بندی کاربران بر اساس نقش (نه پورت)، گسترش سریع، دید مرکزی. چالش‌ها: وابستگی به کنترلر و پیچیدگی یادگیری.', say: 'SD-Access = Underlay + Overlay + Controller.', cmd: 'show lisp session', hop: ['c', 's2'] }
  ],
  quiz: [{ q: 'API جنوبی (Southbound) در SDN چه می‌کند؟', options: ['کنترلر را به دستگاه‌های شبکه وصل می‌کند', 'برنامه‌ها را به کنترلر وصل می‌کند', 'کاربران را احراز هویت می‌کند'], answer: 0, why: 'Northbound برنامه‌ها را به کنترلر وصل می‌کند.' }] },

{ order: 205, slug: 'ccna-rest-api-json', title: 'CCNA: REST API، JSON و کدهای وضعیت HTTP', level: 'CCNA · ۶.۵ و ۶.۷',
  summary: 'ساختار REST، متدهای HTTP (GET/POST/PUT/DELETE)، کدهای پاسخ، JSON و خواندن پاسخ API.',
  scene: { nodes: [P('a', 'برنامه', 90, 150), R('c', 'Controller', 330, 150)], links: [['a', 'c']] },
  steps: [
    { title: 'REST چیست', text: 'REST یک سبک API روی HTTP است: هر منبع یک URL دارد و با متد HTTP روی آن کار می‌کنید. CRUD: Create (POST)، Read (GET)، Update (PUT/PATCH)، Delete (DELETE). احراز هویت معمولاً با Token (Bearer) یا Basic Auth انجام می‌شود. APIهای REST زبان‌مستقل‌اند؛ با curl، Python، Postman یا هر ابزار دیگری می‌شود صدا زد.', say: 'REST = منابع + متدهای HTTP.', cmd: 'curl -X GET https://controller/api/v1/devices', hop: ['a', 'c'] },
    { title: 'کدهای وضعیت', text: '۲۰۰ OK (موفق)، ۲۰۱ Created (ساخته شد)، ۲۰۴ No Content، ۴۰۰ Bad Request (درخواست غلط)، ۴۰۱ Unauthorized (احراز هویت نشد)، ۴۰۳ Forbidden (دسترسی ندارید)، ۴۰۴ Not Found، ۵۰۰ Internal Server Error. این کدها اولین چیزی هستند که در عیب‌یابی API نگاه می‌کنید.', say: '۴۰۱ = احراز هویت، ۴۰۳ = دسترسی.', cmd: 'curl -i https://controller/api/v1/devices', hop: ['c', 'a'] },
    { title: 'JSON', text: 'JSON داده را با آبجکت‌های {} و آرایه‌های [] و جفت‌های "کلید": "مقدار" نشان می‌دهد. انواعش: رشته، عدد، boolean (true/false)، null، آرایه، آبجکت. مثال: {"device":"SW1","interfaces":[{"name":"Gi0/1","status":"up"}],"up":true}. قبل از ارسال همیشه اعتبارسنجی کنید که JSON معتبر است (ساختار درست، کاما و کوتیشن درست).', say: 'JSON = آبجکت و آرایه.', cmd: 'python3 -c "import json;print(json.load(open(\'data.json\')))"', hop: ['a', 'c'] },
    { title: 'یک مثال کامل', text: 'ساخت دستگاه جدید: curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" -d \'{"hostname":"SW3","ip":"10.0.0.13"}\' https://controller/api/v1/devices. اگر ۲۰۱ برگشت یعنی ساخته شد. همیشه هدر Content-Type را بفرستید وگرنه سرور JSON را نمی‌فهمد.', say: 'Content-Type و Authorization را فراموش نکن.', cmd: 'curl -X POST -H "Content-Type: application/json" -d \'{"hostname":"SW3"}\' https://controller/api/v1/devices', hop: ['a', 'c'] }
  ],
  quiz: [{ q: 'کد HTTP ۴۰۱ به چه معناست؟', options: ['احراز هویت نشد (Unauthorized)', 'درخواست غلط است', 'منبع پیدا نشد'], answer: 0, why: '۴۰۳ یعنی احراز هویت شد ولی دسترسی ندارد.' }] },

{ order: 206, slug: 'ccna-ansible-terraform', title: 'CCNA: Ansible و Terraform و مدیریت پیکربندی', level: 'CCNA · ۶.۶',
  summary: 'Agentless در برابر Agent-based، Ansible (Playbook، YAML، Inventory) و Terraform (HCL، State، Provider).',
  scene: { nodes: [P('a', 'Ansible', 90, 150), R('s1', 'SW1', 330, 80), R('s2', 'SW2', 330, 220)], links: [['a', 's1'], ['a', 's2']] },
  steps: [
    { title: 'مدیریت پیکربندی', text: 'ابزارهای مدیریت پیکربندی (Configuration Management) وضعیت دلخواه شبکه را تعریف می‌کنند و ابزار آن را اعمال می‌کند (Declarative). مهم‌ترین‌ها: Ansible، Terraform، Puppet، Chef. دو دسته: Agent-based (نرم‌افزار عامل روی دستگاه نصب می‌شود مثل Puppet/Chef) و Agentless (به SSH/API نیاز دارد و چیزی نصب نمی‌کند مثل Ansible).', say: 'Agent یا Agentless.', cmd: 'ansible --version', hop: ['a', 's1'] },
    { title: 'Ansible', text: 'Ansible با YAML کار می‌کند و agentless است. اجزا: Inventory (لیست دستگاه‌ها)، Playbook (فایل YAML با وظایف)، Task (یک عمل مثل «configure interface»)، Module (واحد اجرا)، Role (بسته‌بندی playbook). مثال: فایل inventory.ini با [switches] و آدرس‌ها، و playbook که با ios_config اینترفیس را تنظیم می‌کند.', say: 'Ansible = YAML + SSH، بدون عامل.', cmd: 'ansible-playbook -i inventory.ini configure_vlan.yml', hop: ['a', 's2'] },
    { title: 'Terraform', text: 'Terraform از HashiCorp با زبان HCL کار می‌کند و بیشتر برای ساخت زیرساخت (Declarative) استفاده می‌شود: Provider (مثل AWS یا Cisco)، Resource، State (فایل وضعیت که می‌گوید چه چیزی ساخته شده). دستورها: terraform init، plan (نمایش تغییرات) و apply (اعمال). مزیت: پیش‌نمایش دقیق تغییرات قبل از اجرا.', say: 'Terraform = HCL + State.', cmd: 'terraform plan', hop: ['a', 's1'] },
    { title: 'کدام را کجا', text: 'Ansible برای پیکربندی دستگاه‌های موجود (سوئیچ، روتر) و کارهای روزمره خوب است؛ Terraform برای ساخت زیرساخت و منابع ابری. هر دو Idempotent هستند: اجرای دوباره‌ی همان playbook نباید چیزی را خراب کند. همین ویژگی است که آن‌ها را از اسکریپت‌های دستی متمایز می‌کند.', say: 'Ansible برای پیکربندی، Terraform برای زیرساخت.', cmd: 'terraform apply', hop: ['a', 's2'] }
  ],
  quiz: [{ q: 'کدام ابزار agentless است و با YAML کار می‌کند؟', options: ['Ansible', 'Puppet', 'Chef'], answer: 0, why: 'Ansible با SSH/API کار می‌کند و عاملی روی دستگاه نصب نمی‌کند.' }] },

{ order: 207, slug: 'ccna-ai-ml-networking', title: 'CCNA: هوش مصنوعی و یادگیری ماشین در شبکه', level: 'CCNA · ۶.۴',
  summary: 'AI Predictive (پیش‌بینی خرابی، تشخیص ناهنجاری) و Generative (خلاصه‌سازی لاگ، کمک به عیب‌یابی) در عملیات شبکه.',
  scene: { nodes: [P('a', 'مدیر', 90, 150), R('c', 'پلتفرم AI', 330, 150), R('s', 'شبکه', 580, 150)], links: [['a', 'c'], ['c', 's']] },
  steps: [
    { title: 'AI در شبکه چه می‌کند', text: 'شبکه‌های بزرگ روزانه میلیون‌ها لاگ و متریک تولید می‌کنند؛ آدم نمی‌تواند همه را بخواند. AI/ML الگوها را یاد می‌گیرد و کارهایی می‌کند که دستی سخت است: تشخیص ترافیک غیرعادی، پیش‌بینی خرابی، دسته‌بندی هشدارها و پاسخ خودکار به رخدادها.', say: 'AI = خواندن حجم عظیم داده.', cmd: 'show logging | include ERROR', hop: ['c', 's'] },
    { title: 'Predictive AI', text: 'AI پیش‌بینی‌کننده از داده‌های گذشته الگو می‌سازد و آینده را حدس می‌زند: مثلاً «این پورت در ۴۸ ساعت آینده خطای CRC زیاد می‌کند» یا «این لینک در ساعت ۱۸ پر می‌شود». این کار با مدل‌های آماری و یادگیری ماشین روی متریک‌ها (SNMP، NetFlow، Syslog) انجام می‌شود و به پیشگیری از خرابی کمک می‌کند.', say: 'پیش‌بینی خرابی از روی الگو.', cmd: 'show interfaces counters errors', hop: ['c', 's'] },
    { title: 'Generative AI', text: 'AI مولد (مثل مدل‌های زبانی) متن می‌سازد و خلاصه می‌کند: خلاصه‌ی لاگ‌ها، توضیح یک پیکربندی، پیشنهاد دستور عیب‌یابی، ترجمه‌ی هشدار به زبان ساده. در ابزارهایی مثل Catalyst Center Assistant دیده می‌شود. باید خروجی‌اش را همیشه بررسی کرد چون ممکن است اشتباه کند (Hallucination).', say: 'AI مولد = خلاصه و کمک.', cmd: 'show running-config | include hostname', hop: ['a', 'c'] },
    { title: 'محدودیت‌ها', text: 'AI جای مهندس را نمی‌گیرد: به داده‌ی باکیفیت نیاز دارد، خطاهای کاذب دارد و اگر داده‌ی آموزشی سوگیرانه باشد نتیجه هم سوگیرانه است. در امنیت هم مهاجم می‌تواند از AI برای حمله استفاده کند. پس ترکیب AI با دانش و تجربه‌ی مهندس، و بررسی همیشگی خروجی، ضروری است.', say: 'AI کمک می‌کند، تصمیم با مهندس.', cmd: 'show running-config', hop: ['s', 'c'] }
  ],
  quiz: [{ q: 'AI پیش‌بینی‌کننده در شبکه چه کاری انجام می‌دهد؟', options: ['از داده‌های گذشته خرابی‌های احتمالی را پیش‌بینی می‌کند', 'بسته‌ها را رمزنگاری می‌کند', 'پهنای باند را زیاد می‌کند'], answer: 0, why: 'با تحلیل متریک‌ها و الگوها.' }] },

{ order: 208, slug: 'ccna-virtualization-vrf', title: 'CCNA: مجازی‌سازی، Hypervisor و VRF', level: 'CCNA · ۱.۱۲',
  summary: 'Hypervisor Type 1 و 2، ماشین مجازی، Virtual Switching و VRF (جدول مسیر جدا).',
  scene: { nodes: [R('s', 'سرور', 200, 150), R('vm1', 'VM1', 450, 80), R('vm2', 'VM2', 450, 220)], links: [['s', 'vm1'], ['s', 'vm2']] },
  steps: [
    { title: 'Hypervisor', text: 'Hypervisor نرم‌افزاری است که ماشین‌های مجازی را اجرا می‌کند. Type 1 (Bare-metal) مستقیم روی سخت‌افزار نصب می‌شود مثل VMware ESXi و Hyper-V؛ کارایی بالاتر برای دیتاسنتر. Type 2 روی سیستم‌عامل میزبان نصب می‌شود مثل VirtualBox و VMware Workstation؛ برای آزمایش و دسکتاپ.', say: 'Type 1 روی سخت‌افزار، Type 2 روی سیستم‌عامل.', cmd: 'esxcli system version get', hop: ['s', 'vm1'] },
    { title: 'ماشین مجازی و سوئیچ مجازی', text: 'هر VM مثل یک کامپیوتر مستقل با CPU، RAM، دیسک و کارت شبکه‌ی مجازی است. کارت‌های مجازی به یک vSwitch (سوئیچ مجازی روی هایپر‌وایزر) وصل می‌شوند که ترافیک VMها را با هم و با دنیای بیرون وصل می‌کند (NIC فیزیکی uplink آن است). VLAN و policy را می‌شود روی vSwitch تعریف کرد.', say: 'VM + vSwitch = شبکه‌ی مجازی.', cmd: 'show vswitch', hop: ['vm1', 's'] },
    { title: 'VRF', text: 'VRF (Virtual Routing and Forwarding) چند جدول مسیر مستقل روی یک روتر می‌سازد؛ یعنی یک دستگاه فیزیکی می‌تواند چند شبکه‌ی جدا (مثلاً مشتری A و B) را با آدرس‌های تکراری سرویس بدهد. در Cisco: ip vrf یا vrf definition و بعد interface VRF forwarding. در MikroTik هم VRF داریم. کاربرد اصلی: جداسازی و Multi-tenancy.', say: 'VRF = چند جدول مسیر جدا.', cmd: 'show vrf', hop: ['s', 'vm2'] },
    { title: 'کانتینر', text: 'کانتینر سبک‌تر از VM است: هسته‌ی سیستم‌عامل مشترک است و فقط برنامه و کتابخانه‌ها جدا هستند (Docker). سرعت راه‌اندازی بالاتر و منابع کمتری می‌خواهد ولی جداسازی امنیتی‌اش از VM کمتر است. در RouterOS v7 هم container اضافه شده (با device-mode کنترل می‌شود).', say: 'کانتینر سبک‌تر، VM جدا‌تر.', cmd: 'docker ps', hop: ['vm1', 'vm2'] }
  ],
  quiz: [{ q: 'VRF چه چیزی می‌سازد؟', options: ['چند جدول مسیر مستقل روی یک روتر', 'چند VLAN روی یک پورت', 'چند SSID روی یک AP'], answer: 0, why: 'برای جداسازی شبکه‌ها و multi-tenancy استفاده می‌شود.' }] },

{ order: 209, slug: 'ccna-spine-leaf-cabling', title: 'CCNA: معماری Spine-Leaf، دو/سه‌لایه و کابل‌کشی', level: 'CCNA · ۱.۲ و ۱.۳',
  summary: 'معماری‌های Two-tier، Three-tier، Spine-Leaf، SOHO، WAN و On-prem/Cloud؛ فیبر SM/MM، مسی و مشکلات لایه ۱.',
  scene: { nodes: [R('sp1', 'Spine1', 300, 70), R('sp2', 'Spine2', 500, 70), R('lf1', 'Leaf1', 180, 240), R('lf2', 'Leaf2', 340, 240), R('lf3', 'Leaf3', 500, 240)], links: [['sp1', 'lf1'], ['sp1', 'lf2'], ['sp2', 'lf2'], ['sp2', 'lf3']] },
  steps: [
    { title: 'دو و سه لایه', text: 'شبکه‌ی Two-tier (Collapsed Core) دو لایه دارد: Access و Core/Distribution؛ مناسب شبکه‌های کوچک و متوسط. Three-tier سه لایه دارد: Access (اتصال کاربر)، Distribution (سیاست و مسیریابی بین VLANها)، Core (انتقال پرسرعت بین بخش‌ها). هر چه شبکه بزرگ‌تر و بحرانی‌تر، سه‌لایه منطقی‌تر است.', say: 'Access / Distribution / Core.', cmd: 'show interfaces status', hop: ['lf1', 'sp1'] },
    { title: 'Spine-Leaf', text: 'معماری مدرن دیتاسنتر: چند Spine در بالا و چند Leaf در پایین، و هر Leaf به همه‌ی Spineها وصل است (Full Mesh). مزیت: همه‌ی مسیرها یکسان (Equal-Cost)، تأخیر قابل پیش‌بینی و مقیاس‌پذیری. برعکس Tree، ترافیک از یک لینک بالا‌تنه رد نمی‌شود چون همه‌ی لینک‌ها هم‌زمان کار می‌کنند.', say: 'هر Leaf به همه‌ی Spineها وصل است.', cmd: 'show ip route', hop: ['sp1', 'lf2'] },
    { title: 'انواع کابل', text: 'کابل مسی (Cat5e/6/6a) تا ۱۰۰ متر با سرعت تا ۱۰ گیگ روی Cat6a. فیبر نوری دو نوع: Multimode (MM، با LED/VCSEL، برای مسافت‌های کوتاه تا چند صد متر، ارزان‌تر) و Singlemode (SM، با لیزر، برای مسافت‌های طولانی تا کیلومترها). رنگ و سرور کانکتور (SC/LC) در کاربردهای مختلف فرق دارد. سرعت‌ها: 1G، 10G، 25G، 40G، 100G.', say: 'SM برای مسافت طولانی، MM برای کوتاه.', cmd: 'show interface transceiver', hop: ['lf2', 'sp2'] },
    { title: 'مشکلات لایه ۱', text: 'رایج‌ترین علت خرابی شبکه‌ی فیزیکی: Duplex Mismatch (یک طرف full و طرف دیگر half → خطای late collision و کندی شدید)، سرعت ناهم‌خوان، کابل معیوب، کانکتور کثیف، CRC Error زیاد، و فاصله‌ی بیشتر از حد. با «show interfaces» ستون‌های errors و CRC و با «show interfaces counters errors» می‌شود اینها را دید. تنظیم دستی سرعت و duplex روی لینک‌های مهم توصیه می‌شود.', say: 'CRC و Duplex Mismatch را چک کن.', cmd: 'show interfaces counters errors', hop: ['sp2', 'lf3'] }
  ],
  quiz: [{ q: 'فیبر Singlemode برای چه چیزی مناسب است؟', options: ['مسافت‌های طولانی', 'مسافت‌های خیلی کوتاه', 'اتصال مسی'], answer: 0, why: 'با لیزر و تلفات کم، تا کیلومترها کار می‌کند.' }] }
];
