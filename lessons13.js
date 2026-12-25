// مسیر CCNA (Cisco IOS). متن و دستورها اصلی و برای یادگیری نوشته شده‌اند؛ سرفصل رسمی آزمون Cisco را از سایت Cisco ببینید.
const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 47, slug: 'ccna-ios-basics', title: 'مبانی Cisco IOS: حالت‌ها و تنظیم اولیه', level: 'CCNA · بخش ۱',
  summary: 'حالت‌های خط فرمان IOS، نام و رمز، بنر و ذخیره‌ی تنظیمات.',
  scene: { nodes: [pc('c', 'کنسول', 90, 150), rt('r', 'روتر Cisco', 330, 150), net('n', 'NVRAM', 570, 150)], links: [['c', 'r'], ['r', 'n']] },
  steps: [
    { title: 'حالت‌های خط فرمان', text: 'اعلان Router> یعنی User EXEC (دسترسی محدود). با enable به Privileged EXEC (علامت #) می‌روید که همه‌ی دستورهای show را دارد. با configure terminal وارد Global Configuration می‌شوید و از آنجا به حالت‌های فرعی (اینترفیس، خط، پروتکل مسیریابی). با exit یک سطح و با end مستقیم به # برمی‌گردید.', say: '> کاربر، # مدیر، (config)# تنظیم.', cmd: 'enable\nconfigure terminal\ninterface gigabitEthernet0/0\nend', hop: ['c', 'r'] },
    { title: 'نام، رمز و بنر', text: 'با hostname نام روتر را بگذارید. enable secret رمز را هش می‌کند و بر enable password (متن ساده) ارجحیت دارد. service password-encryption رمزهای متن ساده‌ی پیکربندی (مثل کنسول) را سبک رمز می‌کند و banner motd پیام هشدار نشان می‌دهد.', say: 'همیشه secret، نه password.', cmd: 'hostname R1\nenable secret Cisco123\nservice password-encryption\nbanner motd #Authorized access only#', hop: ['c', 'r'] },
    { title: 'ذخیره‌ی تنظیمات', text: 'تنظیمات جاری در running-config (RAM) هستند و با ریبوت می‌پرند. با copy running-config startup-config آن‌ها را در NVRAM (startup-config) ذخیره کنید. با show running-config می‌توانید پیکربندی فعلی را ببینید.', say: 'ذخیره نکنی، ریبوت همه را می‌برد!', cmd: 'copy running-config startup-config\nshow running-config', hop: ['r', 'n'] }
  ],
  quiz: [{ q: 'کدام دستور تنظیمات جاری را در NVRAM ذخیره می‌کند؟', options: ['copy running-config startup-config', 'copy startup-config running-config', 'reload'], answer: 0, why: 'از running-config (RAM) به startup-config (NVRAM) کپی می‌شود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["حالت‌ها و تنظیم اولیه", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «حالت‌ها و تنظیم اولیه» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 48, slug: 'ccna-interfaces', title: 'اینترفیس‌ها و آدرس‌دهی IPv4 در IOS', level: 'CCNA · بخش ۲',
  summary: 'آدرس دادن، روشن کردن اینترفیس و خواندن خروجی show ip interface brief.',
  scene: { nodes: [pc('l', 'LAN', 90, 150), rt('r', 'R1', 330, 150), net('i', 'ISP', 570, 150)], links: [['l', 'r'], ['r', 'i']] },
  steps: [
    { title: 'آدرس و ماسک', text: 'در حالت اینترفیس با ip address آدرس و ماسک (به‌صورت 255.255.255.0، نه /24) می‌دهید. اینترفیس‌های روتر به‌طور پیش‌فرض خاموش‌اند و باید با no shutdown روشن شوند.', say: 'بدون no shutdown هیچ‌چیز کار نمی‌کند.', cmd: 'interface gigabitEthernet0/0\nip address 192.168.10.1 255.255.255.0\nno shutdown', hop: ['l', 'r'] },
    { title: 'توضیح و دستور show', text: 'با description برای هر اینترفیس توضیح بنویسید. show ip interface brief خلاصه‌ی آدرس و وضعیت (Status و Protocol) همه‌ی اینترفیس‌ها را نشان می‌دهد.', say: 'up/up یعنی همه‌چیز سالم.', cmd: 'description LAN-Users\nend\nshow ip interface brief', hop: ['r', 'l'] },
    { title: 'عیب‌یابی سریع وضعیت‌ها', text: 'administratively down یعنی با shutdown خاموش شده؛ down/down معمولاً کابل یا دستگاه مقابل مشکل دارد؛ up/down معمولاً مشکل لایه‌ی ۲ مثل encapsulation یا clock است.', say: 'دو کلمه‌ی Status و Protocol را جدا بخوان.', cmd: 'show interfaces gigabitEthernet0/0', hop: ['r', 'i'] }
  ],
  quiz: [{ q: 'وضعیت «administratively down» یعنی چه؟', options: ['کابل قطع است', 'اینترفیس با shutdown خاموش شده است', 'IP ندارد'], answer: 1, why: 'با no shutdown باید روشن شود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["اینترفیس‌ها و آدرس‌دهی IPv4 در IOS", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «اینترفیس‌ها و آدرس‌دهی IPv4 در IOS» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 49, slug: 'ccna-vlans-trunks', title: 'VLAN، Trunk و Router on a Stick', level: 'CCNA · بخش ۳',
  summary: 'ساخت VLAN، پورت Access، Trunk با 802.1Q و مسیریابی بین VLANها با Sub-interface.',
  scene: { nodes: [pc('a', 'VLAN 10', 80, 60), pc('b', 'VLAN 20', 80, 240), rt('s', 'سوئیچ', 320, 150), rt('r', 'روتر', 560, 150)], links: [['a', 's'], ['b', 's'], ['s', 'r']] },
  steps: [
    { title: 'VLAN و پورت Access', text: 'VLAN یک شبکه‌ی منطقی لایه ۲ است. با vlan 10 ساخته می‌شود و با switchport mode access و switchport access vlan 10 پورت کاربر به آن اختصاص می‌یابد. با interface range می‌توان چند پورت را یک‌جا تنظیم کرد.', say: 'یک پورت Access، یک VLAN.', cmd: 'vlan 10\nname Sales\ninterface range fastEthernet0/1 - 5\nswitchport mode access\nswitchport access vlan 10\nend\nshow vlan brief', hop: ['a', 's'] },
    { title: 'Trunk و 802.1Q', text: 'پورت Trunk چند VLAN را با برچسب 802.1Q روی یک لینک حمل می‌کند. ترافیک بدون برچسب در Native VLAN قرار می‌گیرد؛ آن را عوض کنید (مثلاً 99) و VLANهای مجاز را محدود کنید.', say: 'یک لینک، چند VLAN.', cmd: 'interface gigabitEthernet0/1\nswitchport mode trunk\nswitchport trunk native vlan 99\nswitchport trunk allowed vlan 10,20,99', hop: ['s', 'r'] },
    { title: 'Router on a Stick', text: 'VLANها در لایه ۲ از هم جدا هستند و ارتباطشان به مسیریابی نیاز دارد. روی یک اینترفیس روتر برای هر VLAN یک Sub-interface با encapsulation dot1Q می‌سازیم و روی هر کدام آدرس Gateway آن VLAN را می‌دهیم.', say: 'هر VLAN یک Sub-interface.', cmd: 'interface gigabitEthernet0/0.10\nencapsulation dot1Q 10\nip address 192.168.10.1 255.255.255.0', hop: ['a', 's', 'r', 's', 'b'] }
  ],
  quiz: [{ q: 'استاندارد 802.1Q چه کاری می‌کند؟', options: ['پورت را خاموش می‌کند', 'برچسب VLAN را به فریم اضافه می‌کند', 'آدرس IP می‌دهد'], answer: 1, why: 'با برچسب، چند VLAN روی یک Trunk حمل می‌شوند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["VLAN، Trunk و Router on a Stick", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «VLAN، Trunk و Router on a Stick» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 50, slug: 'ccna-stp-etherchannel', title: 'STP، PortFast و EtherChannel', level: 'CCNA · بخش ۴',
  summary: 'جلوگیری از حلقه در لایه ۲، تسریع پورت کاربر و ترکیب چند لینک.',
  scene: { nodes: [rt('a', 'SW1 (Root)', 100, 150), rt('b', 'SW2', 360, 150), pc('p', 'کاربر', 570, 150)], links: [['a', 'b'], ['b', 'p']] },
  steps: [
    { title: 'STP و Root Bridge', text: 'STP حلقه‌ی لایه ۲ را با مسدود کردن مسیرهای اضافه می‌شکند. سوئیچی که کمترین Bridge ID (اولویت و بعد MAC) را دارد Root Bridge می‌شود. با rapid-pvst همگرایی سریع‌تر است و با root primary سوئیچ مورد نظر را Root کنید.', say: 'کمترین Bridge ID، Root می‌شود.', cmd: 'spanning-tree mode rapid-pvst\nspanning-tree vlan 1 root primary', hop: ['a', 'b'] },
    { title: 'PortFast و BPDU Guard', text: 'PortFast پورت کاربر نهایی را بی‌درنگ به حالت فوروارد می‌برد. چون چنین پورتی نباید سوئیچ دیگری ببیند، BPDU Guard را هم بگذارید تا اگر BPDU دریافت شد پورت خاموش (err-disabled) شود.', say: 'پورت کاربر: PortFast + BPDU Guard.', cmd: 'interface fastEthernet0/10\nswitchport mode access\nspanning-tree portfast\nspanning-tree bpduguard enable', hop: ['b', 'p'] },
    { title: 'EtherChannel', text: 'EtherChannel چند لینک فیزیکی را یک لینک منطقی (Port-channel) می‌کند تا هم پهنای‌باند بیشتر شود و هم STP آن‌ها را یک لینک ببیند. با LACP حالت‌های active و passive مذاکره می‌کنند؛ on بدون مذاکره است.', say: 'دو لینک، یک Port-channel.', cmd: 'interface range gigabitEthernet0/1 - 2\nchannel-group 1 mode active\ninterface port-channel 1\nswitchport mode trunk\nshow etherchannel summary', hop: ['a', 'b'] }
  ],
  quiz: [{ q: 'PortFast روی چه پورتی استفاده می‌شود؟', options: ['Trunk بین سوئیچ‌ها', 'پورت متصل به کاربر نهایی', 'پورت بین روترها'], answer: 1, why: 'پورت کاربر نهایی نیازی به انتظار برای STP ندارد.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["STP، PortFast و EtherChannel", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «STP، PortFast و EtherChannel» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 51, slug: 'ccna-static-routing', title: 'مسیریابی ایستا در IOS', level: 'CCNA · بخش ۵',
  summary: 'مسیر ایستا، مسیر پیش‌فرض، AD و Floating Static.',
  scene: { nodes: [pc('l', 'LAN-A', 70, 150), rt('a', 'R1', 230, 150), rt('b', 'R2', 410, 150), pc('m', 'LAN-B', 570, 150)], links: [['l', 'a'], ['a', 'b'], ['b', 'm']] },
  steps: [
    { title: 'مسیر ایستا', text: 'ip route شبکه‌ی مقصد، ماسک و next-hop (یا اینترفیس خروجی) را می‌گیرد. next-hop آدرس روتر مقابل است، نه آدرس خود روتر. مسیر پیش‌فرض 0.0.0.0 0.0.0.0 است.', say: 'شبکه، ماسک، next-hop.', cmd: 'ip route 192.168.20.0 255.255.255.0 10.0.0.2\nip route 0.0.0.0 0.0.0.0 203.0.113.1', hop: ['l', 'a', 'b', 'm'] },
    { title: 'AD و Floating Static', text: 'Administrative Distance (AD) اعتبار منبع مسیر را نشان می‌دهد: مستقیم 0، ایستا 1، OSPF 110. اگر به یک مسیر ایستا AD بزرگ‌تر (مثلاً 150) بدهید، فقط وقتی مسیر بهتر از جدول حذف شود فعال می‌شود؛ به آن Floating Static می‌گویند.', say: 'AD بزرگ‌تر = یدک.', cmd: 'ip route 192.168.20.0 255.255.255.0 10.0.1.2 150', hop: ['a', 'b'] },
    { title: 'خواندن جدول', text: 'show ip route کدها را نشان می‌دهد: C مستقیم، L آدرس خود اینترفیس، S ایستا، S* پیش‌فرض ایستا و O مسیر OSPF. مسیر یدک تا خرابی مسیر اصلی در جدول دیده نمی‌شود.', say: 'S یعنی Static.', cmd: 'show ip route', hop: ['a'] }
  ],
  quiz: [{ q: 'AD پیش‌فرض مسیر ایستا چند است؟', options: ['110', '1', '120'], answer: 1, why: 'مسیر ایستا AD برابر 1 دارد.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["مسیریابی ایستا در IOS", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «مسیریابی ایستا در IOS» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 52, slug: 'ccna-ospf', title: 'OSPFv2 تک‌ناحیه', level: 'CCNA · بخش ۶',
  summary: 'پیکربندی OSPF با router-id، wildcard mask، passive-interface و بررسی همسایه‌ها.',
  scene: { nodes: [pc('l', 'LAN', 70, 150), rt('a', 'R1', 240, 150), rt('b', 'R2', 430, 150), pc('m', 'LAN-B', 570, 60)], links: [['l', 'a'], ['a', 'b'], ['b', 'm']] },
  steps: [
    { title: 'شروع OSPF', text: 'با router ospf 1 فرایند شروع می‌شود (شماره‌ی فرایند فقط محلی است). router-id شناسه‌ی روتر است؛ اگر نگذارید از بالاترین آدرس Loopback وگرنه بالاترین آدرس اینترفیس فعال استفاده می‌شود.', say: 'router-id: هویت من در OSPF.', cmd: 'router ospf 1\nrouter-id 1.1.1.1', hop: ['a'] },
    { title: 'دستور network با wildcard', text: 'در دستور network از wildcard mask استفاده می‌شود (معکوس ماسک): برای /24 مقدار 0.0.0.255 و برای /30 مقدار 0.0.0.3. هر اینترفیسی که آدرسش در آن محدوده بیفتد در OSPF شرکت می‌کند و Area مشخص می‌شود.', say: 'wildcard یعنی معکوس ماسک.', cmd: 'network 10.0.12.0 0.0.0.3 area 0\nnetwork 192.168.10.0 0.0.0.255 area 0', hop: ['a', 'b'] },
    { title: 'Passive و بررسی', text: 'اینترفیس LAN را passive کنید تا شبکه اعلام شود ولی Hello فرستاده نشود. بعد همسایه‌ها (باید FULL باشند) و مسیرهای O را ببینید.', say: 'FULL یعنی همسایگی کامل.', cmd: 'passive-interface gigabitEthernet0/0\nend\nshow ip ospf neighbor\nshow ip route ospf', hop: ['b', 'm'] }
  ],
  quiz: [{ q: 'در دستور network OSPF از چه نوع ماسکی استفاده می‌شود؟', options: ['ماسک شبکه (255.255.255.0)', 'wildcard mask (0.0.0.255)', 'طول پیشوند (/24)'], answer: 1, why: 'OSPF در دستور network از wildcard mask استفاده می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["OSPFv2 تک‌ناحیه", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «OSPFv2 تک‌ناحیه» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 53, slug: 'ccna-acl', title: 'ACL استاندارد و گسترده', level: 'CCNA · بخش ۷',
  summary: 'فیلتر ترافیک با ACL، ترتیب و محل اعمال و deny ضمنی انتها.',
  scene: { nodes: [pc('a', 'LAN', 80, 150), rt('r', 'روتر', 320, 150), net('i', 'ISP', 570, 150)], links: [['a', 'r'], ['r', 'i']] },
  steps: [
    { title: 'ACL استاندارد', text: 'ACL استاندارد (شماره 1 تا 99) فقط آدرس مبدأ را بررسی می‌کند و آدرس‌ها را با wildcard mask می‌نویسد. معمولاً نزدیک مقصد اعمال می‌شود. با ip access-group روی اینترفیس و در جهت in یا out اعمال می‌شود.', say: 'استاندارد: فقط مبدأ، نزدیک مقصد.', cmd: 'access-list 10 permit 192.168.10.0 0.0.0.255\ninterface gigabitEthernet0/1\nip access-group 10 out', hop: ['a', 'r', 'i'] },
    { title: 'ACL گسترده و نام‌دار', text: 'ACL گسترده مبدأ، مقصد، پروتکل و پورت را بررسی می‌کند و نزدیک مبدأ اعمال می‌شود. ACL نام‌دار ویرایش ساده‌تری دارد. ترتیب خطوط مهم است: اولین تطابق اعمال می‌شود.', say: 'گسترده: همه‌ی جزئیات، نزدیک مبدأ.', cmd: 'ip access-list extended BLOCK-GUEST\ndeny ip 192.168.20.0 0.0.0.255 192.168.10.0 0.0.0.255\npermit ip any any', hop: ['r'] },
    { title: 'deny ضمنی', text: 'در انتهای هر ACL یک deny any ضمنی هست؛ هر ترافیکی که با هیچ خط permit مطابقت نکند بسته می‌شود. پس معمولاً آخر ACL یک permit برای بقیه‌ی ترافیک لازم است. با show access-lists شمارنده‌ی تطابق هر خط را ببینید.', say: 'اگر permit نگذاری، همه‌چیز بسته می‌شود!', cmd: 'interface gigabitEthernet0/0.20\nip access-group BLOCK-GUEST in\nshow access-lists', hop: ['a', 'r'] }
  ],
  quiz: [{ q: 'در انتهای هر ACL چه قانونی به‌طور ضمنی وجود دارد؟', options: ['permit any', 'deny any', 'هیچ قانونی'], answer: 1, why: 'ترافیکی که با هیچ خطی تطابق نکند رد می‌شود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["ACL استاندارد و گسترده", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «ACL استاندارد و گسترده» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 54, slug: 'ccna-nat', title: 'NAT ایستا و PAT (overload)', level: 'CCNA · بخش ۸',
  summary: 'ترجمه‌ی آدرس خصوصی به عمومی با inside/outside، PAT و NAT ایستا.',
  scene: { nodes: [pc('l', 'LAN', 80, 150), rt('r', 'R1', 320, 150), net('i', 'اینترنت', 570, 150)], links: [['l', 'r'], ['r', 'i']] },
  steps: [
    { title: 'inside و outside', text: 'اول مشخص می‌کنیم کدام اینترفیس سمت شبکه‌ی داخلی (ip nat inside) و کدام سمت بیرون (ip nat outside) است. ACL تعیین می‌کند چه آدرس‌هایی ترجمه شوند.', say: 'اینترفیس‌ها را برچسب بزن.', cmd: 'access-list 1 permit 192.168.10.0 0.0.0.255\ninterface gigabitEthernet0/0\nip nat inside\ninterface gigabitEthernet0/1\nip nat outside', hop: ['l', 'r', 'i'] },
    { title: 'PAT با overload', text: 'PAT (Port Address Translation) با کلمه‌ی overload چند آدرس داخلی را با یک آدرس عمومی و پورت‌های متفاوت ترجمه می‌کند. بدون overload هر آدرس داخلی یک آدرس عمومی جدا می‌خواهد.', say: 'یک آدرس عمومی برای همه.', cmd: 'ip nat inside source list 1 interface gigabitEthernet0/1 overload', hop: ['l', 'r', 'i'] },
    { title: 'NAT ایستا و بررسی', text: 'برای سرور داخلی که باید از بیرون در دسترس باشد، NAT ایستا یک‌به‌یک آدرس داخلی را به یک آدرس عمومی ثابت نگاشت می‌کند. با show ip nat translations ترجمه‌های فعال را ببینید.', say: 'سرور من، آدرس عمومی من.', cmd: 'ip nat inside source static 192.168.10.10 203.0.113.10\nshow ip nat translations', hop: ['i', 'r', 'l'] }
  ],
  quiz: [{ q: 'کلمه‌ی overload در NAT چه معنایی دارد؟', options: ['NAT یک‌به‌یک', 'PAT: چند آدرس داخلی با یک آدرس عمومی و پورت‌های متفاوت', 'خاموش کردن NAT'], answer: 1, why: 'PAT با تفاوت پورت‌ها چند میزبان را روی یک آدرس عمومی ترجمه می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["NAT ایستا و PAT (overload)", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «NAT ایستا و PAT (overload)» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 55, slug: 'ccna-ip-services', title: 'سرویس‌های IP: DHCP، NTP و Syslog', level: 'CCNA · بخش ۹',
  summary: 'سرور DHCP روی روتر، ساعت با NTP و ارسال لاگ به سرور.',
  scene: { nodes: [pc('p', 'کاربران', 80, 150), rt('r', 'R1', 330, 150), net('n', 'NTP / Syslog', 570, 150)], links: [['p', 'r'], ['r', 'n']] },
  steps: [
    { title: 'سرور DHCP', text: 'اول آدرس‌هایی را که نباید توزیع شوند (Gateway و سرورها) با excluded-address کنار بگذارید، بعد یک Pool با network، default-router و dns-server بسازید. Leaseها را با show ip dhcp binding ببینید.', say: 'اول Excluded، بعد Pool.', cmd: 'ip dhcp excluded-address 192.168.10.1 192.168.10.10\nip dhcp pool LAN\nnetwork 192.168.10.0 255.255.255.0\ndefault-router 192.168.10.1\ndns-server 8.8.8.8', hop: ['p', 'r'] },
    { title: 'DHCP Relay', text: 'درخواست DHCP یک Broadcast است و از روتر رد نمی‌شود. اگر سرور در شبکه‌ی دیگری باشد، روی اینترفیس کاربران ip helper-address آدرس سرور را می‌گیرد و درخواست را به‌صورت Unicast می‌فرستد.', say: 'helper-address: پیک DHCP.', cmd: 'interface gigabitEthernet0/0\nip helper-address 10.0.0.10', hop: ['p', 'r', 'n'] },
    { title: 'NTP و Syslog', text: 'NTP ساعت روتر را همگام می‌کند (برای لاگ‌های معتبر ضروری است) و logging host لاگ‌ها را به یک سرور Syslog می‌فرستد تا با ریبوت از بین نروند.', say: 'ساعت درست، لاگ ماندگار.', cmd: 'ntp server 203.0.113.123\nlogging host 192.168.10.50', hop: ['r', 'n'] }
  ],
  quiz: [{ q: 'ip helper-address چه کاری می‌کند؟', options: ['DHCP را خاموش می‌کند', 'درخواست DHCP Broadcast را به سرور راه‌دور هدایت می‌کند', 'DNS می‌دهد'], answer: 1, why: 'Broadcast از روتر رد نمی‌شود؛ helper آن را Unicast می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["DHCP، NTP و Syslog", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «DHCP، NTP و Syslog» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 56, slug: 'ccna-device-security', title: 'امنیت دستگاه: SSH و Port Security', level: 'CCNA · بخش ۱۰',
  summary: 'مدیریت امن با SSH به‌جای Telnet و محدود کردن MAC روی پورت سوئیچ.',
  scene: { nodes: [pc('a', 'مدیر', 80, 150), rt('r', 'روتر', 320, 150), pc('x', 'دستگاه غیرمجاز', 570, 150)], links: [['a', 'r'], ['r', 'x']] },
  steps: [
    { title: 'SSH به‌جای Telnet', text: 'Telnet همه‌چیز را متن ساده می‌فرستد. برای SSH لازم است hostname و نام دامنه باشد، کلید RSA (حداقل 2048 بیت) ساخته شود، کاربر محلی ساخته شود و خطوط VTY فقط SSH بپذیرند و با login local کاربر محلی را بخواهند.', say: 'کلید RSA، کاربر محلی، فقط SSH.', cmd: 'ip domain-name lab.local\ncrypto key generate rsa modulus 2048\nusername admin secret Str0ngPass\nline vty 0 4\ntransport input ssh\nlogin local', hop: ['a', 'r'] },
    { title: 'Port Security', text: 'Port Security روی پورت Access تعداد MAC مجاز را محدود می‌کند. با sticky MACهای اول خودکار یاد گرفته می‌شوند. violation سه حالت دارد: protect و restrict فقط بسته‌ها را دور می‌ریزند و shutdown پورت را err-disabled می‌کند.', say: 'تخلف؟ پورت خاموش!', cmd: 'interface fastEthernet0/1\nswitchport mode access\nswitchport port-security\nswitchport port-security maximum 2\nswitchport port-security mac-address sticky\nswitchport port-security violation shutdown', hop: ['x', 'r'] },
    { title: 'بررسی و بازیابی', text: 'با show port-security interface وضعیت و شمارنده‌ی تخلف را ببینید. پورتی که err-disabled شده را بعد از رفع مشکل با shutdown و سپس no shutdown دوباره روشن کنید.', say: 'اول مشکل را حل کن، بعد پورت را روشن کن.', cmd: 'show port-security interface fastEthernet0/1', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'حالت violation shutdown در Port Security چه می‌کند؟', options: ['فقط لاگ می‌نویسد', 'پورت را err-disabled می‌کند', 'بسته‌ها را عبور می‌دهد'], answer: 1, why: 'پورت خاموش می‌شود تا با دست دوباره روشن شود.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["SSH و Port Security", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «SSH و Port Security» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 57, slug: 'ccna-ipv6', title: 'مبانی IPv6 در IOS', level: 'CCNA · بخش ۱۱',
  summary: 'روشن کردن مسیریابی IPv6، آدرس‌دهی /64 و مسیر پیش‌فرض.',
  scene: { nodes: [pc('p', 'LAN', 80, 150), rt('r', 'R1', 320, 150), net('i', 'ISP', 570, 150)], links: [['p', 'r'], ['r', 'i']] },
  steps: [
    { title: 'روشن کردن IPv6', text: 'روتر Cisco به‌طور پیش‌فرض بسته‌های IPv6 را مسیریابی نمی‌کند؛ ابتدا ipv6 unicast-routing را بنویسید. آدرس‌ها با طول پیشوند (/64) نوشته می‌شوند، نه ماسک.', say: 'ipv6 unicast-routing را فراموش نکن.', cmd: 'ipv6 unicast-routing\ninterface gigabitEthernet0/0\nipv6 address 2001:db8:10::1/64\nno shutdown', hop: ['p', 'r'] },
    { title: 'انواع آدرس', text: 'آدرس‌هایی که با FE80:: شروع می‌شوند Link-local‌اند و فقط روی همان لینک معتبرند و روتر آن‌ها را مسیریابی نمی‌کند. آدرس عمومی (Global Unicast) با 2000::/3 شروع می‌شود. شبکه‌ی LAN استاندارد /64 است.', say: 'Link-local از لینک بیرون نمی‌رود.', cmd: 'show ipv6 interface brief', hop: ['r', 'p'] },
    { title: 'مسیر پیش‌فرض', text: 'مسیر ایستای پیش‌فرض IPv6 به‌صورت ::/0 نوشته می‌شود.', say: '::/0 یعنی هر مقصدی.', cmd: 'ipv6 route ::/0 2001:db8:ffff::2', hop: ['p', 'r', 'i'] }
  ],
  quiz: [{ q: 'قبل از مسیریابی IPv6 روی روتر Cisco چه دستوری لازم است؟', options: ['ip routing', 'ipv6 unicast-routing', 'ipv6 enable'], answer: 1, why: 'بدون آن روتر IPv6 را مسیریابی نمی‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["مبانی IPv6 در IOS", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «مبانی IPv6 در IOS» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

// ===== افزوده‌های تکمیلی CCNA =====
// ===== افزوده‌های تکمیلی CCNA =====
{ order: 126, slug: 'ccna-wireless', title: 'وایرلس Cisco: مفاهیم WLC و کانال‌ها', level: 'CCNA · بخش ۱۷',
  summary: 'AP سبک و کنترلر WLC، انتخاب کانال و امنیت WPA2/WPA3.',
  scene: { nodes: [pc('a', 'لپ‌تاپ', 80, 150), rt('w', 'AP', 300, 150), net('n', 'WLC', 530, 150)], links: [['a', 'w'], ['w', 'n']] },
  steps: [
    { title: 'AP سبک و کنترلر', text: 'در معماری Lightweight، APها تنظیمات را از کنترلر مرکزی (WLC) می‌گیرند و با تونل CAPWAP ارتباط دارند. در معماری Autonomous هر AP مستقل تنظیم می‌شود. کنترلر مدیریت متمرکز و roaming را ساده می‌کند.', say: 'یک کنترلر برای همه‌ی APها.', cmd: '', hop: ['a', 'w', 'n'] },
    { title: 'کانال‌ها', text: 'در باند 2.4GHz کانال‌های ۱، ۶ و ۱۱ هم‌پوشانی ندارند (کانال‌ها ۵MHz فاصله دارند ولی پهنای کانال ۲۰MHz است). در 5GHz کانال‌های زیادی هست و هم‌پوشانی کمتر است.', say: 'در ۲.۴ گیگ فقط ۱ و ۶ و ۱۱.', cmd: '', hop: ['w'] },
    { title: 'امنیت', text: 'WPA2-PSK حداقل امنیت قابل قبول است و WPA3 بهتر. مخفی کردن SSID امنیت نیست. برای شبکه‌ی مهمان، SSID جدا با VLAN جدا و محدودیت پهنای‌باند بگذارید.', say: 'رمز قوی و شبکه‌ی مهمان جدا.', cmd: '', hop: ['w', 'n'] }
  ],
  quiz: [{ q: 'کدام کانال‌ها در 2.4GHz هم‌پوشانی ندارند؟', options: ['۱، ۶، ۱۱', '۱، ۲، ۳', '۵، ۱۰، ۱۵'], answer: 0, why: 'این سه کانال با فاصله‌ی ۲۵MHz هم‌پوشانی ندارند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["مفاهیم WLC و کانال‌ها", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «مفاهیم WLC و کانال‌ها» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 127, slug: 'ccna-qos', title: 'QoS در IOS: Policing، Shaping و DSCP', level: 'CCNA · بخش ۱۸',
  summary: 'اولویت‌بندی ترافیک، علامت‌گذاری DSCP و تفاوت Policing و Shaping.',
  scene: { nodes: [pc('a', 'تلفن VoIP', 80, 150), rt('r', 'R1', 300, 150), net('n', 'WAN', 530, 150)], links: [['a', 'r'], ['r', 'n']] },
  steps: [
    { title: 'علامت‌گذاری', text: 'DSCP اولویت بسته را در هدر IP مشخص می‌کند؛ EF (46) برای صدا و AF41 برای ویدیو. با policy-map و class-map می‌توانید ترافیک را دسته‌بندی و علامت‌گذاری کنید.', say: 'صدا را EF علامت می‌زنم.', cmd: 'class-map match-any VOICE\nmatch dscp ef', hop: ['a', 'r'] },
    { title: 'Policing و Shaping', text: 'Policing ترافیک اضافه را دور می‌ریزد یا علامت می‌زند؛ Shaping آن را صف می‌کند و به تأخیر می‌اندازد. برای صدا تأخیر و jitter مهم‌تر از پهنای‌باند است.', say: 'صف بکن، ولی دور نریز.', cmd: 'policy-map WAN\nclass VOICE\npriority 500', hop: ['r', 'n'] },
    { title: 'اعمال', text: 'policy-map را روی اینترفیس خروجی با service-policy اعمال کنید.', say: 'روی اینترفیس WAN اعمالش کن.', cmd: 'interface gigabitEthernet0/1\nservice-policy output WAN', hop: ['r'] }
  ],
  quiz: [{ q: 'کدام مقدار DSCP برای صداست؟', options: ['EF (46)', 'AF11', 'CS0'], answer: 0, why: 'EF یعنی Expedited Forwarding و برای ترافیک حساس به تأخیر مثل صداست.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Policing، Shaping و DSCP", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Policing، Shaping و DSCP» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },
];
