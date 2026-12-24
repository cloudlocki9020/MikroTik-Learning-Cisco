// ===== درس‌های تازه‌ی Cisco، از آسان به سخت =====
const R = (id, label, x, y, type) => ({ id, label, x, y, type: type || 'router' });
const P = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });

module.exports = [
{ order: 161, slug: 'ccna-cdp-lldp', title: 'CCNA: کشف همسایه با CDP و LLDP', level: 'CCNA · بخش ۱۹',
  summary: 'دیدن همسایه‌های مستقیم و اطلاعات آن‌ها با CDP (سیسکو) و LLDP (استاندارد).',
  scene: { nodes: [R('sw', 'SW1', 200, 150), R('r', 'R1', 430, 150), P('l', 'PC', 90, 150)], links: [['l', 'sw'], ['sw', 'r']] },
  steps: [
    { title: 'CDP چیست', text: 'CDP یک پروتکل اختصاصی سیسکو است که هر دستگاه با آن خودش را به همسایه‌های مستقیم معرفی می‌کند: نام دستگاه، پلتفرم، اینترفیس و آدرس IP. با show cdp neighbors می‌بینید چه چیزی به هر پورت وصل است — اولین قدم عیب‌یابی هر شبکه.', say: 'کدام دستگاه به این پورت وصل است؟', cmd: 'show cdp neighbors\nshow cdp neighbors detail', hop: ['sw', 'r'] },
    { title: 'LLDP برای دستگاه‌های غیرسیسکو', text: 'LLDP استاندارد باز است و روی دستگاه‌های غیرسیسکو (مثل سوئیچ‌های دیگر یا تلفن‌های VoIP) هم کار می‌کند. به‌صورت پیش‌فرض در سیسکو خاموش است و باید با lldp run روشن شود. برای امنیت می‌توان CDP را روی پورت‌های رو به کاربر خاموش کرد.', say: 'CDP برای سیسکو، LLDP برای بقیه.', cmd: 'lldp run\nshow lldp neighbors\nno cdp enable', hop: ['sw', 'l'] },
    { title: 'بررسی', text: 'با show cdp interface ببینید CDP روی کدام اینترفیس‌ها فعال است و هر چند ثانیه فرستاده می‌شود. توجه: CDP اطلاعات شبکه را لو می‌دهد، پس روی پورت‌های بیرونی (WAN یا پورت مهمان) آن را خاموش کنید.', say: 'روی پورت بیرونی خاموشش کن.', cmd: 'show cdp interface\nshow lldp neighbors detail', hop: ['sw', 'r'] }
  ],
  quiz: [{ q: 'کدام پروتکل برای کشف همسایه‌ها استاندارد باز است؟', options: ['LLDP', 'CDP', 'STP'], answer: 0, why: 'CDP اختصاصی سیسکو است و LLDP استاندارد باز.' }] },

{ order: 162, slug: 'ccna-dhcp-server', title: 'CCNA: راه‌اندازی DHCP Server و Relay', level: 'CCNA · بخش ۲۰',
  summary: 'ساخت استخر DHCP، تنظیم ip helper-address برای عبور از روتر و بررسی اجاره‌ها.',
  scene: { nodes: [P('l', 'LAN', 90, 150), R('r', 'R1', 330, 150), R('s', 'سرور DHCP', 570, 150)], links: [['l', 'r'], ['r', 's']] },
  steps: [
    { title: 'استخر DHCP', text: 'روتر می‌تواند خودش DHCP server باشد: یک pool با محدوده‌ی آدرس، gateway و DNS تعریف می‌کنید. با excluded-address آدرس‌های ثابت (مثل روتر و سرور) را از استخر بیرون می‌گذارید تا پخش نشوند.', say: 'آدرس ثابت‌ها را کنار بگذار.', cmd: 'ip dhcp excluded-address 192.168.10.1 192.168.10.10\nip dhcp pool LAN\nnetwork 192.168.10.0 255.255.255.0\ndefault-router 192.168.10.1\ndns-server 8.8.8.8', hop: ['r', 'l'] },
    { title: 'DHCP Relay', text: 'اگر سرور DHCP در شبکه‌ی دیگری باشد، broadcast کلاینت از روتر رد نمی‌شود. با ip helper-address روی اینترفیس کلاینت، روتر بسته‌های DHCP را به‌صورت unicast به سرور می‌فرستد و جواب را برمی‌گرداند.', say: 'broadcast از روتر رد نمی‌شود؛ relay لازم است.', cmd: 'interface GigabitEthernet0/1\nip helper-address 10.0.0.10\nip dhcp pool BRANCH\nnetwork 192.168.20.0 255.255.255.0\ndefault-router 192.168.20.1', hop: ['r', 's'] },
    { title: 'بررسی', text: 'با show ip dhcp binding لیست اجاره‌های فعال و با show ip dhcp pool آمار استخر را ببینید. اگر کلاینتی IP نگرفت، با show ip dhcp conflict تضاد آدرس‌ها را چک کنید و مطمئن شوید سرویس DHCP روی روتر با service dhcp فعال است.', say: 'کی چه IP گرفته؟', cmd: 'show ip dhcp binding\nshow ip dhcp pool\nshow ip dhcp conflict', hop: ['r', 'l'] }
  ],
  quiz: [{ q: 'ip helper-address چه کاری انجام می‌دهد؟', options: ['بسته‌های DHCP را به‌صورت unicast به سرور دیگر می‌فرستد', 'آدرس IP اینترفیس را عوض می‌کند', 'DHCP را خاموش می‌کند'], answer: 0, why: 'broadcast کلاینت از روتر عبور نمی‌کند و relay آن را تبدیل می‌کند.' }] },

{ order: 163, slug: 'ccna-port-security', title: 'CCNA: امنیت پورت سوئیچ', level: 'CCNA · بخش ۲۱',
  summary: 'محدود کردن تعداد MAC روی هر پورت، حالت‌های violation و sticky MAC.',
  scene: { nodes: [P('a', 'PC-A', 90, 80), P('b', 'PC-B', 90, 240), R('sw', 'SW1', 340, 160)], links: [['a', 'sw'], ['b', 'sw']] },
  steps: [
    { title: 'محدود کردن MAC', text: 'با port-security روی هر پورت مشخص می‌کنید چند آدرس MAC اجازه‌ی ورود دارند. switchport port-security maximum 1 یعنی فقط یک MAC روی آن پورت پذیرفته می‌شود و اگر دستگاه دیگری وصل شود واکنش نشان می‌دهد. اول باید port-security را فعال و حالت violation را تعیین کنید.', say: 'یک پورت، یک دستگاه.', cmd: 'interface FastEthernet0/1\nswitchport mode access\nswitchport port-security\nswitchport port-security maximum 1\nswitchport port-security violation restrict', hop: ['sw', 'a'] },
    { title: 'Sticky MAC', text: 'با sticky، سوئیچ اولین MAC دیده‌شده را خودکار یاد می‌گیرد و در running-config می‌نویسد. این کار تنظیم دستی را ساده می‌کند، ولی برای اینکه بعد از ری‌استارت هم بماند باید در startup-config ذخیره شود.', say: 'خودش MAC را یاد بگیرد.', cmd: 'interface FastEthernet0/1\nswitchport port-security mac-address sticky\nswitchport port-security aging time 10', hop: ['sw'] },
    { title: 'حالت‌های violation و بررسی', text: 'سه حالت داریم: shutdown پورت را کامل می‌بندد (پیش‌فرض)، restrict ترافیک MAC متخلف را دور می‌ریزد و شمارنده‌ی violation را بالا می‌برد، protect همان کار را می‌کند ولی شمارنده ندارد. با show port-security و show port-security interface fa0/1 وضعیت را ببینید؛ بعد از shutdown باید پورت را دستی shut/no shut کنید.', say: 'violation چه حالتی دارد؟', cmd: 'show port-security\nshow port-security interface FastEthernet0/1\nshow port-security address', hop: ['sw', 'b'] }
  ],
  quiz: [{ q: 'کدام حالت violation پورت را کامل غیرفعال می‌کند؟', options: ['shutdown', 'restrict', 'protect'], answer: 0, why: 'shutdown پیش‌فرض است و باید دستی پورت را دوباره باز کنید.' }] },

{ order: 164, slug: 'ccna-hsrp', title: 'CCNA: Redundancy با HSRP', level: 'CCNA · بخش ۲۲',
  summary: 'ساخت gateway مجازی با HSRP، تعیین Active/Standby و بررسی وضعیت با show standby.',
  scene: { nodes: [P('l', 'LAN', 90, 150), R('a', 'R1 (Active)', 300, 90), R('b', 'R2 (Standby)', 300, 250), R('w', 'WAN', 560, 150)], links: [['l', 'a'], ['l', 'b'], ['a', 'w'], ['b', 'w']] },
  steps: [
    { title: 'چرا HSRP', text: 'اگر روتر gateway از کار بیفتد، همه‌ی کلاینت‌های LAN اینترنتشان قطع می‌شود. HSRP یک آدرس IP مجازی می‌سازد که دو روتر در آن شریک‌اند: یکی Active و یکی Standby. کلاینت‌ها gateway را همان IP مجازی می‌گذارند و متوجه قطعی نمی‌شوند.', say: 'یک IP مجازی، دو روتر.', cmd: 'interface GigabitEthernet0/0\nip address 192.168.10.2 255.255.255.0\nstandby 10 ip 192.168.10.1\nstandby 10 priority 110\nstandby 10 preempt', hop: ['a', 'b'] },
    { title: 'Priority و Preempt', text: 'روتری که priority بیشتری دارد Active می‌شود (پیش‌فرض ۱۰۰). اگر روتر اصلی بالا بیاید ولی preempt نداشته باشد، روتر فعلی Active می‌ماند؛ پس preempt را روی روتر اصلی روشن کنید. اگر priority را از روتر اصلی کم کنید، backup نقش Active را می‌گیرد.', say: 'preempt: برگردان به من.', cmd: 'interface GigabitEthernet0/0\nstandby 10 priority 110\nstandby 10 preempt delay minimum 30\nstandby 10 track FastEthernet0/0 20', hop: ['a', 'w'] },
    { title: 'بررسی', text: 'با show standby ببینید کدام روتر Active است، IP مجازی و priority چقدر است. با show standby brief خلاصه‌ی وضعیت را می‌بینید. در track، اگر اینترفیس بالا قطع شود priority کم می‌شود و روتر دیگر Active می‌شود.', say: 'کی Active است؟', cmd: 'show standby\nshow standby brief', hop: ['a', 'b'] }
  ],
  quiz: [{ q: 'کلاینت‌های LAN در HSRP کدام آدرس را به‌عنوان gateway تنظیم می‌کنند؟', options: ['آدرس IP مجازی HSRP', 'آدرس IP روتر Active', 'آدرس IP روتر Standby'], answer: 0, why: 'آدرس مجازی با جابه‌جایی Active/Standby ثابت می‌ماند.' }] },

{ order: 165, slug: 'ccnp-ospf-nssa', title: 'CCNP: OSPF NSSA و Stub', level: 'CCNP · بخش ۱۲',
  summary: 'تفاوت Stub، Totally Stubby و NSSA؛ وارد کردن مسیر خارجی در ناحیه‌ی NSSA با Type 7.',
  scene: { nodes: [R('ab', 'ABR', 200, 150), R('r', 'R2 (Area 1)', 430, 150), P('l', 'LAN', 600, 150)], links: [['ab', 'r'], ['r', 'l']] },
  steps: [
    { title: 'Stub و Totally Stubby', text: 'در ناحیه‌ی Stub مسیرهای External (Type 5) وارد نمی‌شوند و ABR به‌جای آن‌ها یک مسیر پیش‌فرض (Type 3) اعلام می‌کند. در Totally Stubby (با no-summary) مسیرهای بین‌ناحیه‌ای هم حذف می‌شوند و فقط مسیر پیش‌فرض می‌ماند. این‌ها بار جدول مسیر روترهای شعبه را کم می‌کنند.', say: 'شعبه فقط پیش‌فرض را می‌بیند.', cmd: 'router ospf 1\narea 1 stub no-summary\narea 1 default-cost 10', hop: ['ab', 'r'] },
    { title: 'NSSA', text: 'مشکل Stub این است که نمی‌توان مسیر خارجی به آن تزریق کرد. NSSA (Not-So-Stubby Area) این اجازه را می‌دهد: مسیر خارجی به‌صورت Type 7 در ناحیه پخش می‌شود و ABR آن را به Type 5 ترجمه می‌کند. برای اعلام یک مسیر پیش‌فرض از داخل ناحیه هم از area nssa default-information-originate استفاده می‌شود.', say: 'NSSA: خارجی بله، ولی Type 7.', cmd: 'router ospf 1\narea 1 nssa\narea 1 nssa default-information-originate\narea 1 nssa no-summary', hop: ['r', 'ab'] },
    { title: 'بررسی', text: 'با show ip ospf database ببینید چه نوع LSAهایی در ناحیه هست: Type 7 فقط داخل NSSA دیده می‌شود و ABR آن را به Type 5 تبدیل می‌کند. با show ip route ospf مسیرهای یادگرفته‌شده و با show ip ospf area تنظیمات ناحیه را ببینید. توجه: همه‌ی روترهای یک ناحیه باید تنظیم stub/nssa یکسان داشته باشند.', say: 'کدام نوع LSA در ناحیه است؟', cmd: 'show ip ospf database\nshow ip ospf area\nshow ip route ospf', hop: ['r', 'l'] }
  ],
  quiz: [{ q: 'در ناحیه‌ی NSSA مسیرهای خارجی با کدام نوع LSA پخش می‌شوند؟', options: ['Type 7', 'Type 5', 'Type 3'], answer: 0, why: 'ABR آن‌ها را به Type 5 برای بقیه‌ی نواحی ترجمه می‌کند.' }] },

{ order: 166, slug: 'ccnp-bgp-communities', title: 'CCNP: BGP Communities و Route-Map', level: 'CCNP · بخش ۱۳',
  summary: 'برچسب‌گذاری مسیرها با community، ساخت route-map با match/set و فیلتر بر اساس community.',
  scene: { nodes: [R('a', 'AS 65001', 120, 150), R('b', 'AS 65002', 380, 150), R('c', 'AS 65003', 620, 150)], links: [['a', 'b'], ['b', 'c']] },
  steps: [
    { title: 'Community چیست', text: 'Community یک برچسب ۳۲ بیتی است که به مسیر BGP می‌چسبد و معنی‌اش را سیاست شما تعیین می‌کند (مثلاً «این مسیر را به کسی اعلام نکن» یا «پیش‌فرض من را عوض نکن»). با آن می‌توانید روی مسیرهای یک مشتری یا یک دسته سیاست اعمال کنید بدون اینکه به آدرس‌ها کار داشته باشید. مقدارها را با set community اضافه می‌کنید و additive باعث می‌شود communityهای قبلی پاک نشوند.', say: 'برچسب بزن، بعد تصمیم بگیر.', cmd: 'route-map SET-COMM permit 10\nmatch ip address prefix-list CUST-A\nset community 65001:100 additive\nrouter bgp 65001\nneighbor 10.0.0.2 route-map SET-COMM out', hop: ['a', 'b'] },
    { title: 'فیلتر با Community', text: 'حالا در طرف مقابل با یک route-map و match community می‌توانید تصمیم بگیرید: مسیرهای با community مشخص را قبول یا رد کنید یا local-preference آن‌ها را عوض کنید. برای دیدن community یک مسیر از show ip bgp <prefix> استفاده کنید.', say: 'بر اساس برچسب تصمیم بگیر.', cmd: 'ip community-list 10 permit 65001:100\nroute-map FROM-A permit 10\nmatch community 10\nset local-preference 200\nroute-map FROM-A permit 20\nrouter bgp 65002\nneighbor 10.0.0.1 route-map FROM-A in', hop: ['b', 'a'] },
    { title: 'بررسی', text: 'با show ip bgp 203.0.113.0 ببینید مسیر چه communityهایی دارد و local-preference آن چقدر است. با show ip bgp community 65001:100 فهرست مسیرهای دارای آن برچسب را ببینید. توجه: اگر community را با additive نمی‌نویسید، مقدارهای قبلی پاک می‌شوند.', say: 'این مسیر چه برچسبی دارد؟', cmd: 'show ip bgp 203.0.113.0\nshow ip bgp community 65001:100\nshow route-map', hop: ['b', 'c'] }
  ],
  quiz: [{ q: 'کلمه‌ی additive در set community چه می‌کند؟', options: ['communityهای قبلی مسیر را نگه می‌دارد و مقدار جدید را اضافه می‌کند', 'همه‌ی communityها را پاک می‌کند', 'مسیر را حذف می‌کند'], answer: 0, why: 'بدون additive مقدارهای قبلی جایگزین می‌شوند.' }] }
];
