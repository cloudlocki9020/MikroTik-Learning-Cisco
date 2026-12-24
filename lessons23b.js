// ===== حملات شبکه — بخش ۱۹ تا ۲۳ (پیشرفته) =====
const R = (id, label, x, y, type) => ({ id, label, x, y, type: type || 'router' });
const P = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const CL = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 191, slug: 'sec-routing-attack', title: 'حمله به پروتکل‌های مسیریابی: OSPF و BGP Hijack', level: 'SEC · بخش ۱۹',
  summary: 'OSPF Fake Neighbor، BGP Hijacking، Route Injection و دفاع با احراز هویت و Prefix Filter.',
  scene: { nodes: [R('a', 'مهاجم', 90, 150), R('r1', 'R1', 330, 150), R('r2', 'R2', 580, 150)], links: [['a', 'r1'], ['r1', 'r2']] },
  steps: [
    { title: 'OSPF بدون احراز هویت', text: 'OSPF به‌صورت پیش‌فرض همسایگی را بدون احراز هویت می‌پذیرد. اگر مهاجم به شبکه وصل شود و خودش را همسایه‌ی OSPF جا بزند، می‌تواند مسیرهای جعلی اعلام کند یا ترافیک را به سمت خودش بکشد (Blackhole/Hijack). همین موضوع در MikroTik و Cisco باید با Authentication بسته شود.', say: 'OSPF بدون رمز، همسایه‌ی جعلی می‌پذیرد.', cmd: 'ospf auth-key', hop: ['a', 'r1'] },
    { title: 'BGP Hijacking', text: 'در BGP هر شبکه‌ای که Prefix را اعلام کند، ترافیک به سمتش می‌رود. مهاجم می‌تواند Prefix متعلق به دیگری را اعلام کند (Route Hijack) یا با AS-Path کوتاه‌تر ترافیک را بدزدد. نمونه‌ی معروف: حمله به YouTube در ۲۰۰۸ و Pakistan Telecom. دفاع: Prefix Filter (فقط Prefixهای خودمان را اعلام کنیم)، RPKI (اعتبارسنجی مسیر)، MAX-PREFIX limit و BGPsec.', say: 'هر کسی Prefix اعلام کند ترافیک می‌گیرد.', cmd: 'show ip bgp', hop: ['a', 'r1'] },
    { title: 'دفاع: احراز هویت و فیلتر', text: 'روی OSPF احراز هویت MD5/SHA بگذارید (در MikroTik: «/routing ospf interface-template add ... authentication=md5 authentication-key=...» و در Cisco: «ip ospf authentication message-digest» و «ip ospf message-digest-key 1 md5 ...»). روی BGP: همسایه‌ها را با رمز و IP ثابت تعریف کنید، prefix-list و route-map برای فیلتر ورودی و خروجی بگذارید و «maximum-prefix» را تنظیم کنید.', say: 'MD5 روی OSPF، prefix-list روی BGP.', cmd: '/routing ospf interface-template print', hop: ['r1', 'r2'] },
    { title: 'دفاع: نظارت', text: 'تغییرات جدول مسیر را پایش کنید: لاگ تغییرات OSPF/BGP، هشدار برای Prefix غیرمنتظره، بررسی «show ip bgp summary» و «/routing bgp session print». همچنین پورت‌های ۸۹ و ۱۷۹ (BGP و BGP MRT) و ۸۹ روی روترهای مرزی باید فقط از همسایه‌های مجاز باز باشد. یک Prefix جعلی در جدول، نشانه‌ی حمله است.', say: 'جدول مسیر را پایش کن.', cmd: '/routing bgp session print', hop: ['r1', 'a'] }
  ],
  quiz: [{ q: 'BGP Hijacking چگونه انجام می‌شود؟', options: ['مهاجم Prefix متعلق به دیگری را اعلام می‌کند', 'رمز BGP را می‌شکند', 'همسایه‌ها را قطع می‌کند'], answer: 0, why: 'ترافیک به سمت اعلام‌کننده‌ی جعلی می‌رود.' }] },

{ order: 192, slug: 'sec-vpn-attack', title: 'حمله به VPN و تونل: PSK ضعیف و Credential Stuffing', level: 'SEC · بخش ۲۰',
  summary: 'Brute Force روی VPN، ضعف PSK، IKEv2 و WireGuard و راه‌های دفاع: کلید بلند، MFA، محدودیت IP.',
  scene: { nodes: [P('a', 'مهاجم', 90, 150), R('r', 'روتر مرزی', 330, 150), R('s', 'شبکه‌ی داخلی', 580, 150)], links: [['a', 'r'], ['r', 's']] },
  steps: [
    { title: 'VPN هدف جذاب', text: 'VPN درِ ورود به شبکه‌ی داخلی است، پس مهاجم روی پورت‌های ۵۰۰/۴۵۰۰ (IPsec) و ۱۱۹۴ (OpenVPN) و ۵۱۸۲۰ (WireGuard) اسکن می‌کند. اگر PSK (کلید مشترک) یا رمز کاربران ضعیف باشد، با Brute Force یا Credential Stuffing (رمز لو رفته از سایت دیگر) می‌شود وارد شد.', say: 'VPN درِ ورود به شبکه است.', cmd: 'nmap -sU -p 500,4500 vpn.example.com', hop: ['a', 'r'] },
    { title: 'ضعف‌های رایج', text: '۱) PSK کوتاه یا پیش‌فرض در IPsec/L2TP. ۲) استفاده از PPTP و L2TP بدون رمزنگاری قوی (PPTP شکسته است). ۳) عدم استفاده از MFA. ۴) باز بودن VPN به همه‌ی شبکه‌ی داخلی (Flat Network) به‌جای دسترسی محدود. ۵) لاگ نداشتن و متوجه نشدن ورود موفق مهاجم.', say: 'PPTP و PSK کوتاه ممنوع.', cmd: 'ike-scan --aggressive vpn.example.com', hop: ['a', 'r'] },
    { title: 'دفاع: انتخاب درست', text: '۱) WireGuard یا IKEv2/IPsec با کلیدهای قوی و منحصربه‌فرد (۲۵۶ بیتی) به‌جای PSK کوتاه. ۲) PPTP را کامل حذف کنید. ۳) برای هر کاربر کلید/گواهی جدا (نه PSK مشترک). ۴) MFA روی VPN یا حداقل رمز قوی و چرخش دوره‌ای. ۵) محدود کردن دسترسی VPN به ساب‌نت مشخص با فایروال (نه کل شبکه).', say: 'WireGuard + کلید جدا برای هر کاربر.', cmd: '/interface wireguard peers print', hop: ['r', 's'] },
    { title: 'دفاع: پایش و محدودیت', text: 'ورودی VPN را به IPهای مجاز محدود کنید یا از پورت غیراستاندارد استفاده کنید. قانون فایروال برای محدود کردن تعداد تلاش و بلاک موقت IP بعد از چند شکست بگذارید. لاگ اتصال‌های VPN را ببینید: «/log print where topics~"wireguard"» و در Cisco «show crypto ikev2 sa». هر اتصال ناشناس باید بررسی شود.', say: 'لاگ VPN را بخوان.', cmd: '/log print where topics~"wireguard,ipsec"', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'کدام پروتکل VPN امروز شکسته محسوب می‌شود؟', options: ['PPTP', 'WireGuard', 'IKEv2'], answer: 0, why: 'PPTP رمزنگاری قدیمی و ضعیفی دارد.' }] },

{ order: 193, slug: 'sec-cloud-container-attack', title: 'حمله به کانتینر و سرویس‌های ابری', level: 'SEC · بخش ۲۱',
  summary: 'Exposed Docker API، ضعف تنظیمات S3، SSRF، Privileged Container و دفاع: حداقل دسترسی و شبکه‌ی جدا.',
  scene: { nodes: [P('a', 'مهاجم', 90, 150), CL('c', 'ابر', 330, 150), R('s', 'سرور', 580, 150)], links: [['a', 'c'], ['c', 's']] },
  steps: [
    { title: 'سرویس‌های ابری لو رفته', text: 'رایج‌ترین حادثه‌ی ابری: API یا سرویس ذخیره‌سازی که بدون احراز هویت به اینترنت باز است (S3 Bucket عمومی، Docker API روی ۲۳۷۵، Elasticsearch روی ۹۲۰۰، Redis روی ۶۳۷۹). مهاجم با یک اسکن ساده داده‌ها را می‌خواند یا حتی کانتینر اجرا می‌کند.', say: 'سرویس بدون رمز روی اینترنت.', cmd: 'curl http://target:2375/containers/json', hop: ['a', 'c'] },
    { title: 'SSRF و Metadata', text: 'در SSRF مهاجم سرور را وادار می‌کند درخواست به آدرس دلخواه بزند (مثلاً آدرس داخلی یا متادیتای ابری 169.254.169.254) و از آن کلیدهای دسترسی ابری را بیرون می‌کشد. این حمله‌ی رایج در برنامه‌های وب است که آدرس را از کاربر می‌گیرند و اعتبارسنجی نمی‌کنند.', say: 'سرور را وادار به درخواست داخلی می‌کند.', cmd: 'curl http://169.254.169.254/latest/meta-data/', hop: ['a', 'c'] },
    { title: 'کانتینر ناامن', text: 'کانتینر Privileged یا mount شدن docker.sock داخل کانتینر یعنی فرار از کانتینر (Container Escape) و دسترسی به هاست. همچنین imageهای بدون به‌روزرسانی و پایگاه‌های داده‌ی بدون رمز. مهاجم از یک کانتینر آلوده به کل هاست می‌رسد.', say: 'privileged = فرار از کانتینر.', cmd: 'docker inspect --format="{{.HostConfig.Privileged}}" app', hop: ['s', 'c'] },
    { title: 'دفاع', text: '۱) هیچ سرویسی را بدون احراز هویت به اینترنت باز نگذارید؛ با Security Group و فایروال محدود کنید. ۲) دسترسی به metadata را با IMDSv2 و محدودیت IP ببندید. ۳) کانتینر را non-root و بدون privileged و بدون docker.sock اجرا کنید. ۴) اسکن image (Trivy) و به‌روزرسانی. ۵) رمزها را در Secret Manager نگه دارید نه در کد. ۶) لاگ و مانیتورینگ دسترسی‌های ابری (CloudTrail).', say: 'حداقل دسترسی + بدون privileged.', cmd: 'trivy image myapp:latest', hop: ['c', 's'] }
  ],
  quiz: [{ q: 'SSRF چه کاری می‌کند؟', options: ['سرور را وادار به درخواست به آدرس دلخواه می‌کند', 'رمز را می‌شکند', 'کانتینر را پاک می‌کند'], answer: 0, why: 'با آن می‌شود به سرویس‌های داخلی و metadata ابری رسید.' }] },

{ order: 194, slug: 'sec-ot-iot-attack', title: 'امنیت IoT و شبکه‌های صنعتی (OT)', level: 'SEC · بخش ۲۲',
  summary: 'دستگاه‌های IoT ناامن، رمز پیش‌فرض، پروتکل‌های صنعتی (Modbus) و دفاع: VLAN جدا و فایروال صنعتی.',
  scene: { nodes: [P('a', 'مهاجم', 90, 150), R('r', 'روتر', 330, 150), R('plc', 'PLC/دوربین', 580, 150)], links: [['a', 'r'], ['r', 'plc']] },
  steps: [
    { title: 'چرا IoT خطرناک است', text: 'دوربین‌های IP، دستگاه‌های هوشمند و PLCها معمولاً رمز پیش‌فرض دارند، به‌روزرسانی نمی‌شوند و پروتکل‌هایشان بدون رمزنگاری است. یک دوربین آلوده می‌تواند به پلی برای حمله به کل شبکه تبدیل شود (نمونه: Mirai Botnet با دوربین‌های IP).', say: 'دوربین IP = در باز.', cmd: 'nmap -p 80,554,23 10.0.50.0/24', hop: ['a', 'r'] },
    { title: 'پروتکل‌های صنعتی', text: 'در شبکه‌ی صنعتی (OT) پروتکل‌هایی مثل Modbus TCP، S7 و DNP3 بدون احراز هویت و رمزنگاری کار می‌کنند؛ هر کسی که به شبکه برسد می‌تواند فرمان بدهد. جدا کردن این شبکه از شبکه‌ی اداری و اینترنت (Air Gap یا فایروال صنعتی) ضروری است.', say: 'OT هرگز به اینترنت وصل نمی‌شود.', cmd: 'modbus-cli read 10.0.50.10 %MW0', hop: ['a', 'plc'] },
    { title: 'دفاع: جداسازی', text: '۱) IoT و OT را در VLAN جدا با فایروال بین آن و شبکه‌ی اداری بگذارید (فقط پورت‌های لازم باز). ۲) دسترسی به اینترنت دستگاه‌های IoT را محدود یا کامل ببندید. ۳) رمز پیش‌فرض را عوض کنید و به‌روزرسانی firmware را جدی بگیرید. ۴) دستگاه‌های بی‌استفاده را از شبکه خارج کنید. ۵) روی MikroTik: «/ip firewall filter add chain=forward src-address-list=iot dst-address-list=!lan action=drop».', say: 'VLAN جدا و فایروال بین آن‌ها.', cmd: '/ip firewall filter add chain=forward src-address-list=iot action=drop', hop: ['r', 'plc'] },
    { title: 'دفاع: پایش', text: 'ترافیک غیرعادی دستگاه‌های IoT را ببینید (مثلاً تلاش برای اتصال به پورت‌های عجیب). لاگ و NetFlow این شبکه را جدا بررسی کنید. هر دستگاه IoT که با IP خارجی ارتباط دارد، مشکوک است. برای صنعتی، IDS مخصوص OT (مثل Snort با قوانین Modbus) استفاده کنید.', say: 'ترافیک IoT را جدا پایش کن.', cmd: '/ip firewall connection print where dst-address!10.0.0.0/8', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'چرا شبکه‌های OT باید از اینترنت جدا باشند؟', options: ['پروتکل‌های صنعتی احراز هویت و رمزنگاری ندارند', 'سرعت اینترنت کم می‌شود', 'نیاز به IP ندارند'], answer: 0, why: 'هر کسی که به شبکه برسد می‌تواند فرمان صنعتی بدهد.' }] },

{ order: 195, slug: 'sec-red-team-blue-team', title: 'تیم سرخ و آبی: تست نفوذ و دفاع مستمر', level: 'SEC · بخش ۲۳',
  summary: 'Red Team و Blue Team، Purple Team، قواعد تست نفوذ، Scope و گزارش، و چرخه‌ی بهبود امنیت.',
  scene: { nodes: [P('r', 'Red Team', 90, 150), R('n', 'شبکه', 330, 150), R('b', 'Blue Team', 580, 150)], links: [['r', 'n'], ['n', 'b']] },
  steps: [
    { title: 'سه تیم', text: 'Red Team مثل مهاجم واقعی حمله می‌کند (با اجازه و Scope مشخص)، Blue Team دفاع می‌کند و پایش را تقویت می‌کند، Purple Team این دو را با هم هم‌کاری می‌دهد تا یافته‌های تیم سرخ سریع به دفاع تبدیل شود. هدف، پیدا کردن ضعف‌ها قبل از مهاجم واقعی است.', say: 'سرخ حمله، آبی دفاع، بنفش هم‌کاری.', cmd: 'nmap -sV --script vuln 10.0.0.0/24', hop: ['r', 'n'] },
    { title: 'قواعد و Scope', text: 'قبل از هر تست، قرارداد کتبی با Scope دقیق (کدام IPها، کدام سرویس‌ها، کدام زمان‌ها) و مجوز و نقطه‌ی تماس لازم است. تست بدون اجازه جرم است. تست‌ها معمولاً شامل: اسکن، تست احراز هویت، بررسی دسترسی‌ها، فیشینگ شبیه‌سازی‌شده و بررسی تنظیمات است. مستندسازی هر مرحله ضروری است.', say: 'Scope و مجوز کتبی، شرط اول.', cmd: 'cat scope.txt', hop: ['r', 'b'] },
    { title: 'گزارش‌دهی', text: 'گزارش تست نفوذ باید شامل: خلاصه‌ی مدیریتی، یافته‌ها با شدت (Critical/High/Medium/Low)، نحوه‌ی بازتولید، اثر و پیشنهاد اصلاح باشد. یافته‌ها را در یک پیگیری (Tracker) ثبت کنید تا اصلاح شوند. یافته‌ی بدون اصلاح، بی‌فایده است.', say: 'یافته + اصلاح + پیگیری.', cmd: 'report --severity high', hop: ['b', 'r'] },
    { title: 'بهبود مستمر', text: 'امنیت یک نقطه نیست، یک فرایند است: تست دوره‌ای، بازبینی قوانین فایروال، آپدیت، آموزش، پایش مستمر و تمرین پاسخ به حادثه. شاخص‌های ساده: تعداد یافته‌های باز، زمان اصلاح، تعداد هشدارهای بررسی‌نشده. با این چرخه، امنیت شبکه از «واکنش» به «پیشگیری» می‌رسد.', say: 'تست دوره‌ای + اصلاح + آموزش.', cmd: '/system script print', hop: ['b', 'n'] }
  ],
  quiz: [{ q: 'پیش از هر تست نفوذ چه چیزی الزامی است؟', options: ['مجوز کتبی و Scope مشخص', 'نصب ابزار جدید', 'خاموش کردن فایروال'], answer: 0, why: 'تست بدون اجازه جرم است.' }] }
];
