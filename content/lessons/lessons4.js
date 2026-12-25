const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });
const net = (id, label, x, y) => ({ id, label, x, y, type: 'cloud' });

module.exports = [
{ order: 12, slug: 'vlan', title: 'VLAN', level: 'MTCNA · بخش ۱۲',
  summary: 'با VLAN یک سوئیچ فیزیکی را به چند شبکه‌ی جداگانه تقسیم می‌کنیم.',
  scene: { nodes: [pc('a', 'فروش (VLAN 10)', 80, 80), pc('b', 'مهمان (VLAN 20)', 80, 230), rt('r', 'روتر', 340, 150), net('i', 'اینترنت', 550, 150)], links: [['a', 'r'], ['b', 'r'], ['r', 'i']] },
  steps: [
    { title: 'VLAN چیست؟', text: 'VLAN یک شبکه‌ی منطقی است. دستگاه‌های VLAN متفاوت حتی روی یک سوئیچ هم، بدون روتر همدیگر را نمی‌بینند. هر VLAN یک شماره‌ی ۱ تا ۴۰۹۴ دارد (برچسب 802.1Q).', say: 'یک کابل، چند شبکه!', cmd: '', hop: ['a', 'r'] },
    { title: 'ساخت اینترفیس VLAN', text: 'روی bridge یا یک پورت، اینترفیس VLAN با شماره‌ی دلخواه بسازید و به آن IP بدهید.', say: 'هر VLAN دروازه‌ی خودش را دارد.', cmd: '/interface vlan add name=vlan10 vlan-id=10 interface=bridge1\n/ip address add address=10.10.10.1/24 interface=vlan10', hop: ['r'] },
    { title: 'جداسازی با فایروال', text: 'برای اینکه مهمان‌ها به شبکه‌ی داخلی نرسند، ترافیک بین VLANها را در chain=forward ببندید.', say: 'مهمان؟ فقط اینترنت!', cmd: '/ip firewall filter add chain=forward in-interface=vlan20 out-interface=vlan10 action=drop', hop: ['b', 'r'] }
  ],
  quiz: [{ q: 'برچسب VLAN در کدام استاندارد تعریف شده است؟', options: ['802.1Q', '802.11', '802.3'], answer: 0, why: '802.1Q استاندارد VLAN tagging است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["VLAN", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «VLAN» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 13, slug: 'port-forward', title: 'Port Forward و dst-nat', level: 'MTCNA · بخش ۱۳',
  summary: 'چطور سروری که داخل شبکه است از اینترنت در دسترس شود.',
  scene: { nodes: [net('i', 'کاربر اینترنت', 80, 150), rt('r', 'روتر', 320, 150), pc('s', 'وب‌سرور', 550, 150)], links: [['i', 'r'], ['r', 's']] },
  steps: [
    { title: 'مسئله چیست؟', text: 'سرور شما IP خصوصی دارد و از بیرون دیده نمی‌شود. روتر باید درخواست‌های ورودی به یک پورت را به سرور داخلی بفرستد. به این کار dst-nat یا Port Forward می‌گویند.', say: 'من پیک پست‌ام: بسته را به سرور می‌رسانم.', cmd: '', hop: ['i', 'r'] },
    { title: 'قانون dst-nat', text: 'در chain=dstnat مشخص کنید ترافیک TCP پورت ۸۰ ورودی از ether1 به IP سرور برود.', say: 'پورت ۸۰؟ برو سمت 192.168.88.10!', cmd: '/ip firewall nat add chain=dstnat protocol=tcp dst-port=80 in-interface=ether1 action=dst-nat to-addresses=192.168.88.10 to-ports=80', hop: ['i', 'r', 's'] },
    { title: 'اجازه در فایروال', text: 'اگر فایروال forward را بسته‌اید، باید ترافیک dstnat را صریحاً مجاز کنید.', say: 'فایروال هم باید بداند این بسته مجاز است.', cmd: '/ip firewall filter add chain=forward connection-nat-state=dstnat action=accept', hop: ['s', 'r', 'i'] }
  ],
  quiz: [{ q: 'قانون Port Forward در کدام chain NAT نوشته می‌شود؟', options: ['srcnat', 'dstnat', 'output'], answer: 1, why: 'تغییر آدرس مقصد بسته‌های ورودی در dstnat است.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Port Forward و dst-nat", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Port Forward و dst-nat» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 14, slug: 'hotspot-pppoe', title: 'Hotspot و PPPoE', level: 'MTCNA · بخش ۱۴',
  summary: 'دو روش احراز هویت کاربران: صفحه‌ی ورود مرورگر (Hotspot) و اتصال با نام کاربری (PPPoE).',
  scene: { nodes: [pc('a', 'کاربر', 80, 150), rt('r', 'روتر', 320, 150), net('i', 'اینترنت', 550, 150)], links: [['a', 'r'], ['r', 'i']] },
  steps: [
    { title: 'Hotspot', text: 'کاربر وصل می‌شود ولی تا وارد نشود هیچ سایتی باز نمی‌شود؛ مرورگر او به صفحه‌ی ورود هدایت می‌شود. مناسب هتل، کافه و فرودگاه.', say: 'اول بگو کی هستی!', cmd: '/ip hotspot setup\n/ip hotspot user add name=guest1 password=1234', hop: ['a', 'r'] },
    { title: 'PPPoE', text: 'اتصال با نام کاربری و رمز در لایه ۲ ساخته می‌شود. ISPها از آن برای مشترک‌ها استفاده می‌کنند و هر مشترک IP و سرعت اختصاصی می‌گیرد.', say: 'هر مشترک یک حساب دارد.', cmd: '/ppp secret add name=user1 password=pass1 service=pppoe profile=pppoe-prof', hop: ['a', 'r', 'i'] },
    { title: 'محدودیت سرعت', text: 'در پروفایل Hotspot یا PPP می‌توانید rate-limit بگذارید تا سرعت هر کاربر به‌صورت خودکار محدود شود.', say: 'سرعت عادلانه برای همه.', cmd: '/ip hotspot user profile set default rate-limit=2M/5M', hop: ['i', 'r', 'a'] }
  ],
  quiz: [{ q: 'کدام یک صفحه‌ی ورود در مرورگر نشان می‌دهد؟', options: ['Hotspot', 'PPPoE', 'DHCP'], answer: 0, why: 'Hotspot کاربر را به صفحه‌ی لاگین وب هدایت می‌کند.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Hotspot و PPPoE", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Hotspot و PPPoE» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] },

{ order: 15, slug: 'failover', title: 'Failover دو ISP', level: 'MTCNA · بخش ۱۵',
  summary: 'با دو خط اینترنت، قطع شدن یکی را بدون قطعی کاربران مدیریت می‌کنیم.',
  scene: { nodes: [net('i1', 'ISP اصلی', 80, 70), net('i2', 'ISP پشتیبان', 80, 240), rt('r', 'روتر', 330, 150), pc('p', 'کاربران', 560, 150)], links: [['i1', 'r'], ['i2', 'r'], ['r', 'p']] },
  steps: [
    { title: 'دو مسیر پیش‌فرض', text: 'دو مسیر 0.0.0.0/0 با دو gateway بسازید. مسیری که distance کوچک‌تری دارد استفاده می‌شود و دیگری آماده‌ی پشتیبان می‌ماند.', say: 'اولویت با خط اصلی.', cmd: '/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1\n/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=2', hop: ['p', 'r', 'i1'] },
    { title: 'تشخیص قطعی', text: 'تا وقتی gateway پاسخ ping می‌دهد، مسیر فعال است. با check-gateway=ping روتر قطع شدن خط را متوجه می‌شود و مسیر پشتیبان را فعال می‌کند.', say: 'اگر پینگ جواب نداد، سراغ ISP دوم می‌روم.', cmd: '/ip route set [find gateway=192.168.1.1] check-gateway=ping', hop: ['r', 'i1', 'r'] },
    { title: 'سوئیچ خودکار', text: 'وقتی ISP اصلی قطع شود، ترافیک خودکار از مسیر پشتیبان می‌رود و با برگشت خط اصلی، دوباره به آن بازمی‌گردد.', say: 'خط اصلی قطع شد؟ مشکلی نیست!', cmd: '/ip route print', hop: ['p', 'r', 'i2'] }
  ],
  quiz: [{ q: 'کدام مسیر انتخاب می‌شود؟', options: ['distance کوچک‌تر', 'distance بزرگ‌تر', 'هر دو همزمان'], answer: 0, why: 'distance کمتر یعنی اولویت بیشتر.' }, { q: "کدام گزینه موضوع اصلی این درس را درست توصیف می‌کند؟", options: ["Failover دو ISP", "به تنظیمات سرعت اینترفیس مربوط است", "فقط در روترهای خانگی استفاده می‌شود"], answer: 0, why: "این درس روی «Failover دو ISP» تمرکز دارد؛ گزینه‌های دیگر به موضوعات این درس ربطی ندارند." }] }
];
