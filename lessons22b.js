// ===== مسیر تازه: حملات شبکه (بخش ۷ به بعد) =====
const R = (id, label, x, y, type) => ({ id, label, x, y, type: type || 'router' });
const P = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });

module.exports = [
{ order: 179, slug: 'sec-dns-attack', title: 'حمله‌های DNS: Spoofing و Cache Poisoning', level: 'SEC · بخش ۷',
  summary: 'DNS Spoofing، Cache Poisoning، DNS Tunneling و دفاع با DNSSEC و resolver معتبر.',
  scene: { nodes: [P('u', 'کاربر', 90, 150), R('r', 'روتر', 330, 150), R('d', 'DNS', 580, 150)], links: [['u', 'r'], ['r', 'd']] },
  steps: [
    { title: 'چرا DNS هدف خوبی است', text: 'DNS تقریباً همه‌ی ترافیک اینترنت را هدایت می‌کند و به‌صورت پیش‌فرض بدون رمزنگاری و بدون احراز هویت است (پورت ۵۳، UDP). اگر مهاجم جواب DNS را عوض کند، کاربر به جای سایت اصلی به سایت جعلی می‌رود — حتی اگر IP را درست تایپ کرده باشد.', say: 'DNS بدون احراز هویت است.', cmd: 'dig @192.168.1.1 example.com', hop: ['u', 'r'] },
    { title: 'Cache Poisoning و Spoofing', text: 'در DNS Spoofing مهاجم (در حالت MitM) جواب جعلی را زودتر از سرور واقعی به قربانی می‌رساند. در Cache Poisoning مهاجم resolver را فریب می‌دهد و جواب جعلی در کش ذخیره می‌شود، پس همه‌ی کاربران آن resolver تا TTL همان جواب غلط را می‌گیرند. حمله‌ی Kaminsky نمونه‌ی معروف آن است.', say: 'جواب جعلی در کش می‌ماند.', cmd: 'dnschef --fakeip 10.0.0.99 --fakedomains example.com', hop: ['r', 'd'] },
    { title: 'DNS Tunneling', text: 'چون DNS معمولاً از فایروال عبور می‌کند، مهاجم می‌تواند داده را داخل پرس‌وجوهای DNS جاسازی کند و حتی یک تونل C2 بسازد. نشانه‌اش حجم زیاد پرس‌وجو به یک دامنه‌ی خاص و نام‌های طولانی و تصادفی است. پایش لاگ DNS و محدود کردن resolver، این را آشکار می‌کند.', say: 'داده در پرس‌وجوهای DNS پنهان می‌شود.', cmd: '/ip dns print', hop: ['r', 'u'] },
    { title: 'مقابله', text: 'روی روتر MikroTik: «allow-remote-requests=no» (روتر به‌عنوان resolver باز بیرون نباشد) و «use-doh-server» یا resolver معتبر upstream. برای مشتری‌ها: DNSSEC برای اعتبارسنجی، DoH/DoT برای محرمانگی، و بلاک کردن resolverهای غیرمجاز با قانون فایروال (فقط DNS روتر مجاز باشد). در Cisco: ip name-server + ACL روی UDP 53 از بیرون.', say: 'فقط resolver خودت مجاز باشد.', cmd: '/ip firewall filter add chain=input protocol=udp dst-port=53 in-interface-list=WAN action=drop', hop: ['r', 'd'] }
  ],
  quiz: [{ q: 'DNS Cache Poisoning چه اثری دارد؟', options: ['جواب جعلی در کش resolver می‌ماند و به همه می‌رسد', 'فقط یک کلاینت را آلوده می‌کند', 'ترافیک را رمز می‌کند'], answer: 0, why: 'تا انقضای TTL همه‌ی کاربران آن resolver جواب غلط می‌گیرند.' }] },

{ order: 180, slug: 'sec-wireless-attack', title: 'حمله‌های وایرلس: Deauth، Evil Twin و WPS', level: 'SEC · بخش ۸',
  summary: 'Deauthentication، Evil Twin، WPS PIN، Crack کردن WPA2 و دفاع با WPA3 و 802.11w.',
  scene: { nodes: [P('c', 'کاربر', 90, 150), R('ap', 'AP', 330, 150), P('a', 'مهاجم', 580, 150)], links: [['c', 'ap'], ['a', 'ap']] },
  steps: [
    { title: 'Deauth Attack', text: 'در وایرلس، پیام Deauthentication مدیریتی است و در WPA2 معمولاً احراز نمی‌شود. مهاجم با ارسال آن، کاربر را از AP قطع می‌کند تا یا به AP جعلی وصل شود یا هنگام اتصال مجدد، Handshake را برای Crack کردن بگیرد. این حمله اساس Evil Twin و WPA Handshake Capture است.', say: 'قطع کردن کاربر برای گرفتن Handshake.', cmd: 'aireplay-ng --deauth 10 -a AA:BB:CC:DD:EE:FF wlan0mon', hop: ['a', 'ap'] },
    { title: 'Evil Twin و WPS', text: 'در Evil Twin مهاجم یک AP با همان SSID و رمز می‌سازد (یا بدون رمز) و کاربر بی‌خبر به آن وصل می‌شود؛ همه‌ی ترافیک از مهاجم می‌گذرد. WPS هم اگر روشن باشد با حمله‌ی PIN (۸ رقم) در چند ساعت رمز WPA2 را لو می‌دهد. در وای‌فای شرکتی، SSID مشابه و بدون 802.1X خطرناک است.', say: 'AP با همان SSID جعلی.', cmd: 'airbase-ng -e "CorpWiFi" -c 6 wlan0mon', hop: ['a', 'c'] },
    { title: 'Crack کردن WPA2', text: 'با گرفتن Handshake و یک فهرست رمز (Wordlist)، ابزارهایی مثل aircrack-ng یا hashcat رمز را حدس می‌زنند. رمز کوتاه یا فرهنگ‌لغتی در چند دقیقه شکسته می‌شود؛ رمز بلند و تصادفی (بالای ۱۲ کاراکتر) عملاً شکسته نمی‌شود. WPA3 در برابر حدس آفلاین مقاوم‌تر است (SAE).', say: 'رمز کوتاه = شکست سریع.', cmd: 'aircrack-ng -w rockyou.txt -b AA:BB:CC:DD:EE:FF capture.cap', hop: ['a', 'ap'] },
    { title: 'مقابله', text: 'WPA3 یا WPA2-Enterprise با 802.1X؛ روشن کردن PMF (802.11w) تا Deauth جعلی رد شود؛ خاموش کردن WPS؛ رمز بلند و تصادفی؛ خاموش کردن SSID مهمان بدون رمز؛ بررسی دوره‌ای طیف با CAPsMAN/اسکن فرکانس برای یافتن AP جعلی؛ و در APهای MikroTik: «/interface wireless security-profiles set ... authentication-types=wpa2-psk management-protection=required» و «wps-mode=disabled».', say: 'PMF + WPA3 + خاموش کردن WPS.', cmd: '/interface wireless security-profiles set [find] management-protection=required', hop: ['ap', 'c'] }
  ],
  quiz: [{ q: 'Deauthentication Attack به چه کاری می‌آید؟', options: ['قطع کاربر برای گرفتن Handshake یا هدایت به AP جعلی', 'خواندن ترافیک رمز شده', 'تغییر رمز وای‌فای'], answer: 0, why: 'پیام‌های مدیریتی در WPA2 معمولاً احراز نمی‌شوند.' }] },

{ order: 181, slug: 'sec-social-engineering', title: 'مهندسی اجتماعی و فیشینگ', level: 'SEC · بخش ۹',
  summary: 'فیشینگ، Spear Phishing، Vishing، Smishing و راه‌های تشخیص و دفاع.',
  scene: { nodes: [P('u', 'کاربر', 90, 150), R('m', 'ایمیل/سرور', 330, 150), P('a', 'مهاجم', 580, 150)], links: [['u', 'm'], ['a', 'm']] },
  steps: [
    { title: 'مهندسی اجتماعی چیست', text: 'به جای شکستن سیستم، انسان را فریب می‌دهند. انواع رایج: Phishing (ایمیل انبوه با لینک جعلی)، Spear Phishing (هدف‌گیری یک شخص خاص با اطلاعات دقیق)، Vishing (تماس تلفنی جعلی)، Smishing (پیامک) و Pretexting (ساختن یک داستان معتبر). هیچ فایروالی جلوی کسی که خودش رمز را تایپ می‌کند نمی‌گیرد.', say: 'انسان، ضعیف‌ترین حلقه است.', cmd: 'dig -t MX example-bank.com', hop: ['a', 'm'] },
    { title: 'نشانه‌های فیشینگ', text: 'دامنه‌ی شبیه (exarnple.com با r و n)، لینک با آدرس واقعی متفاوت، لحن فوری و تهدیدآمیز («حساب شما بسته می‌شود»)، درخواست رمز یا کد تأیید، پیوست فایل اجرایی یا ZIP، امضای ناقص و ایمیل ارسالی از دامنه‌ی رایگان. مهم‌ترین چک: آدرس دامنه را قبل از کلیک ببینید، نه متن لینک را.', say: 'دامنه را حرف‌به‌حرف بخوان.', cmd: 'whois example-bank.com', hop: ['a', 'u'] },
    { title: 'دفاع: فنی', text: 'فیلتر کردن ایمیل (SPF، DKIM، DMARC)، بلاک کردن دامنه‌های جعلی در DNS و فایروال، Web Filtering و بروزرسانی مرورگر، و اجباری کردن MFA تا رمز لو رفته به تنهایی بی‌فایده باشد. روی روتر MikroTik می‌شود دامنه‌های بدنام را در آدرس‌لیست و فیلتر DNS بلاک کرد.', say: 'SPF و DMARC و MFA.', cmd: '/ip dns static add name=example-bank.com address=127.0.0.1', hop: ['m', 'a'] },
    { title: 'دفاع: انسانی', text: 'آموزش دوره‌ای و شبیه‌سازی فیشینگ، پروسه‌ی گزارش‌دهی سریع (اگر شک کردی گزارش کن)، تأیید درخواست‌های مالی از طریق کانال دوم (تلفن)، عدم استفاده از یک رمز در چند جا، و مدیریت رمز عبور. آگاهی کارمند، مؤثرترین و ارزان‌ترین ابزار دفاعی است.', say: 'آموزش + گزارش‌دهی.', cmd: 'cat /var/log/mail.log', hop: ['u', 'm'] }
  ],
  quiz: [{ q: 'کدام نشانه بیشترین احتمال فیشینگ را دارد؟', options: ['دامنه‌ی ایمیل شبیه ولی نه برابر دامنه‌ی واقعی', 'ایمیل فارسی و مؤدبانه', 'پیوست PDF از همکار'], answer: 0, why: 'دامنه‌های شبیه (Typosquatting) رایج‌ترین ترفند است.' }] },

{ order: 182, slug: 'sec-exploit-malware', title: 'Exploit و بدافزار و زنجیره‌ی نفوذ', level: 'SEC · بخش ۱۰',
  summary: 'آسیب‌پذیری و CVE، بدافزارها (Trojan، Ransomware، Bot)، Backdoor و راه‌های دفاع.',
  scene: { nodes: [P('a', 'مهاجم', 90, 150), R('r', 'روتر مرزی', 330, 150), P('u', 'کاربر', 580, 150)], links: [['a', 'r'], ['r', 'u']] },
  steps: [
    { title: 'Exploit و CVE', text: 'آسیب‌پذیری (Vulnerability) یک ضعف نرم‌افزاری است؛ Exploit کدی است که از آن ضعف سوءاستفاده می‌کند. هر آسیب‌پذیری یک شماره‌ی CVE دارد و اکتشافات عمومی خیلی سریع در ابزارهای اسکن ظاهر می‌شوند. رایج‌ترین علت نفوذ، سرویس‌های به‌روزنشده است — در روتر MikroTik هم RouterOS قدیمی و سرویس‌های باز بیرونی.', say: 'سرویس به‌روزنشده = در باز.', cmd: '/system package update print', hop: ['a', 'r'] },
    { title: 'انواع بدافزار', text: 'Trojan خودش را نرم‌افزار مفید جا می‌زند و Backdoor باز می‌کند؛ Ransomware فایل‌ها را رمز می‌کند و باج می‌خواهد؛ Worm خودش تکثیر می‌شود؛ Bot شبکه‌ای از دستگاه‌های آلوده برای DDoS می‌سازد؛ Keylogger و Spyware اطلاعات را می‌دزدند. مسیر ورود معمولاً ایمیل، دانلود از سایت ناشناس یا آسیب‌پذیری سرویس است.', say: 'Ransomware فایل‌ها را رمز می‌کند.', cmd: 'strings suspicious.bin | head', hop: ['u', 'a'] },
    { title: 'Backdoor و Persistence', text: 'بعد از نفوذ، مهاجم می‌خواهد دسترسی‌اش را نگه دارد: کاربر مخفی، سرویس جدید، Scheduled Task، SSH Key اضافه، یا قانون فایروال باز. در شبکه، همین را در لاگ‌های Configuration می‌بینید. بازبینی دوره‌ای users و firewall rules و startup scripts ضروری است.', say: 'کاربر و قانون اضافه‌ی ناشناس.', cmd: '/user print\n/ip firewall filter print', hop: ['r', 'u'] },
    { title: 'دفاع: لایه‌ای', text: 'به‌روزرسانی مداوم (پچ)، کم‌کردن سرویس‌های فعال، ضدبدافزار و EDR، فایروال و Segment کردن شبکه (VLAN جدا برای سرورها و کاربران)، بکاپ‌گیری منظم و آفلاین (تا Ransomware نتواند بکاپ را هم رمز کند)، اصل حداقل دسترسی (Least Privilege) و مانیتورینگ (Syslog، NetFlow، NMS). با این‌ها نفوذ می‌شود ولی حمله‌ی کامل نمی‌شود.', say: 'بکاپ آفلاین + پچ + سگمنت.', cmd: '/system backup save name=pre-attack', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'Ransomware چه کاری انجام می‌دهد؟', options: ['فایل‌ها را رمز می‌کند و باج می‌خواهد', 'ترافیک را شنود می‌کند', 'فقط لاگ می‌گیرد'], answer: 0, why: 'به همین دلیل بکاپ آفلاین مهم‌ترین دفاع است.' }] },

{ order: 183, slug: 'sec-hardening-checklist', title: 'چک‌لیست امن‌سازی: از روتر تا کاربر', level: 'SEC · بخش ۱۱',
  summary: 'یک چک‌لیست عملی امن‌سازی MikroTik و Cisco: سرویس‌ها، رمز، فایروال، بکاپ، مانیتورینگ.',
  scene: { nodes: [P('a', 'مهاجم', 90, 150), R('r', 'روتر مرزی', 330, 150), P('u', 'کاربر', 580, 150)], links: [['a', 'r'], ['r', 'u']] },
  steps: [
    { title: 'سرویس‌ها و دسترسی', text: '۱) سرویس‌های بی‌مصرف را خاموش کنید: «/ip service disable telnet,ftp,api,api-ssl,www». ۲) پورت SSH و Winbox را به آدرس مدیریت محدود کنید: «/ip service set ssh address=10.0.0.0/24». ۳) رمز پیش‌فرض را عوض کنید و کاربر admin را به نام دیگری تغییر دهید. ۴) «/ip ssh set strong-crypto=yes» و ورود با کلید SSH.', say: 'سرویس‌های باز را ببند.', cmd: '/ip service disable telnet,ftp,api', hop: ['r', 'a'] },
    { title: 'فایروال و NAT', text: '۵) chain=input: فقط established/related و آدرس مدیریت را بپذیرید و بقیه را drop کنید. ۶) chain=forward: فقط ترافیک LAN به WAN مجاز باشد، نه برعکس. ۷) NAT Masquerade فقط برای WAN. ۸) Connection-limit و rate-limit روی سرویس‌های مدیریتی. ۹) فیلتر ARP و DNS از بیرون. قانون‌ها را از بالا به پایین و با شماره‌ی مشخص بنویسید تا قابل بازبینی باشند.', say: 'input را ببند، forward را کنترل کن.', cmd: '/ip firewall filter add chain=input connection-state=established,related action=accept', hop: ['r', 'u'] },
    { title: 'بکاپ و لاگ', text: '۱۰) بکاپ منظم و آفلاین: «/system backup save name=...» و export فایل تنظیمات: «/export file=cfg». بکاپ را جای دیگری نگه دارید. ۱۱) لاگ را به سرور Syslog بفرستید و netwatch برای مانیتورینگ آپ‌تایم. ۱۲) به‌روزرسانی RouterOS را در برنامه‌ی منظم انجام دهید و قبل از آپدیت بکاپ بگیرید.', say: 'بکاپ آفلاین و لاگ بیرونی.', cmd: '/system backup save name=secure-config', hop: ['r', 'a'] },
    { title: 'سمت کاربر', text: '۱۳) روی سوئیچ‌ها: port-security، BPDU Guard، DHCP Snooping و DAI، پورت‌های بی‌استفاده shutdown. ۱۴) سگمنت کردن با VLAN و ACL بین بخش‌ها. ۱۵) MFA برای ورودهای مهم، رمز یکتا، به‌روزرسانی سیستم‌عامل، آموزش کاربران. ۱۶) بازبینی دوره‌ای: «/user print»، «/ip firewall filter print»، «/log print». امنیت یک کار یک‌باره نیست، یک روتین است.', say: 'امنیت یک روتین است.', cmd: '/user print\n/ip firewall filter print\n/system ntp client print', hop: ['u', 'r'] }
  ],
  quiz: [{ q: 'کدام قانون فایروال باید در ابتدای chain=input باشد؟', options: ['accept برای connection-state=established,related', 'drop برای همه', 'accept برای همه'], answer: 0, why: 'بدون آن، پاسخ بسته‌های جاری هم قطع می‌شود.' }] }
];
