const N = (id, label, type, x, y) => ({ id, label, type, x, y });
module.exports = [
{ order: 21, slug: 'pcq', icon: '🚰', title: 'PCQ: تقسیم عادلانه‌ی پهنای‌باند', story: 'با Simple Queue معمولی باید برای هر کاربر دستی سقف بگذارید. PCQ پهنای‌باند را خودکار و مساوی بین همه‌ی کاربران فعال تقسیم می‌کند، چه ۳ نفر باشند چه ۳۰ نفر.',
  nodes: [N('u1', 'کاربر ۱', 'pc', 75, 65), N('u2', 'کاربر ۲', 'phone', 75, 165), N('u3', 'کاربر ۳', 'pc', 75, 265), N('r', 'روتر', 'router', 300, 165), N('isp', 'اینترنت', 'cloud', 535, 165)],
  links: [['u1', 'r'], ['u2', 'r'], ['u3', 'r'], ['r', 'isp']], bad: [], labels: [{ link: ['r', 'isp'], text: '20M/50M' }],
  start: { nodes: ['r', 'isp'], links: [['r', 'isp']] },
  steps: [
    { goal: 'نوع صف pcq-down را با kind=pcq و pcq-classifier=dst-address بسازید.', hint: '/queue type add name=pcq-down kind=pcq pcq-classifier=dst-address', expect: 'queue type add (?=.*name=pcq-down)(?=.*kind=pcq)(?=.*pcq-classifier=dst-address)', wrong: [{ re: 'kind=(?!pcq)', msg: 'نوع صف باید pcq باشد.' }, { re: 'pcq-classifier=src-address', msg: 'برای دانلود (ترافیک به سمت کاربر) مقصد یعنی dst-address را بگیرید.' }], say: 'نوع صف دانلود آماده شد.', win: { nodes: [], links: [] } },
    { goal: 'نوع صف pcq-up را با pcq-classifier=src-address بسازید.', hint: '/queue type add name=pcq-up kind=pcq pcq-classifier=src-address', expect: 'queue type add (?=.*name=pcq-up)(?=.*kind=pcq)(?=.*pcq-classifier=src-address)', wrong: [{ re: 'pcq-classifier=dst-address', msg: 'برای آپلود، ترافیک از مبدأ کاربر می‌آید: src-address.' }], say: 'نوع صف آپلود هم آماده شد.', win: { nodes: [], links: [] } },
    { goal: 'یک Simple Queue برای 192.168.88.0/24 با max-limit=20M/50M و queue=pcq-up/pcq-down بسازید.', hint: '/queue simple add name=all target=192.168.88.0/24 max-limit=20M/50M queue=pcq-up/pcq-down', expect: 'queue simple add (?=.*target=192\\.168\\.88\\.0/24)(?=.*max-limit=)(?=.*queue=pcq-up/pcq-down)', wrong: [{ re: 'queue=pcq-down/pcq-up', msg: 'ترتیب مهم است: اول آپلود بعد دانلود، یعنی pcq-up/pcq-down.' }, { re: 'queue simple add(?!.*queue=)', msg: 'نوع صف را با queue=pcq-up/pcq-down مشخص کنید.' }], say: 'هر سه کاربر وصل شدند و سهم مساوی دارند. 🚰', win: { nodes: ['u1', 'u2', 'u3'], links: [['u1', 'r'], ['u2', 'r'], ['u3', 'r']] } },
    { goal: 'صف‌ها را فهرست کنید.', hint: '/queue simple print', expect: 'queue simple print', say: 'با افزایش کاربران، سهم هر نفر خودکار کمتر و مساوی می‌شود.', win: { nodes: [], links: [] } }
  ] },
{ order: 22, slug: 'monitoring-tools', icon: '🔬', title: 'ردیابی ترافیک مشکوک', story: 'پهنای‌باند شبکه بی‌دلیل پر می‌شود و مشکوک هستید یک دستگاه کار غیرعادی می‌کند. با ابزارهای نظارتی روتر آن را پیدا و مسدود کنید.',
  nodes: [N('nms', 'سامانه‌ی مانیتور', 'pc', 80, 165), N('r', 'روتر', 'router', 300, 165), N('u', 'دستگاه مشکوک', 'phone', 525, 165)],
  links: [['nms', 'r'], ['r', 'u']], threat: [['r', 'u']], bad: [['r', 'u']], labels: [{ link: ['nms', 'r'], text: 'SNMP · UDP 161' }],
  start: { nodes: ['r', 'u'], links: [['r', 'u']] },
  steps: [
    { goal: 'SNMP را فعال کنید تا سامانه‌ی مانیتور بتواند آمار بگیرد.', hint: '/snmp set enabled=yes contact=admin location=office', expect: 'snmp set (?=.*enabled=yes)', wrong: [{ re: 'snmp set(?!.*enabled)', msg: 'برای روشن شدن SNMP، enabled=yes را بنویسید.' }], say: 'سامانه‌ی مانیتور می‌تواند آمار روتر را بخواند.', win: { nodes: ['nms'], links: [['nms', 'r']] } },
    { goal: 'برای ether1 نمودار پهنای‌باند (Graphing) بسازید.', hint: '/tool graphing interface add interface=ether1', expect: 'graphing interface add .*interface=ether1', say: 'نمودار مصرف ساخته می‌شود؛ مصرف غیرعادی را می‌بینید.', win: { nodes: [], links: [] } },
    { goal: 'Packet Sniffer را روی IP مشکوک 192.168.88.50/32 فیلتر کنید.', hint: '/tool sniffer set filter-ip-address=192.168.88.50/32', expect: 'sniffer set .*filter-ip-address=192\\.168\\.88\\.50', wrong: [{ re: 'sniffer set(?!.*filter-ip-address)', msg: 'برای کم کردن نویز، IP را با filter-ip-address فیلتر کنید.' }], say: 'فقط ترافیک همین دستگاه ضبط می‌شود.', win: { nodes: [], links: [] } },
    { goal: 'ضبط را شروع کنید.', hint: '/tool sniffer start', expect: 'tool sniffer start', say: 'در حال ضبط بسته‌ها…', win: { nodes: [], links: [] } },
    { goal: 'بسته‌های ضبط‌شده را ببینید.', hint: '/tool sniffer packet print', expect: 'sniffer packet print', say: 'این دستگاه به‌طور مداوم به یک سرور ناشناس وصل می‌شود!', win: { nodes: [], links: [] } },
    { goal: 'ترافیک آن دستگاه را در chain=forward Drop کنید.', hint: '/ip firewall filter add chain=forward src-address=192.168.88.50 action=drop', expect: 'filter add (?=.*chain=forward)(?=.*src-address=192\\.168\\.88\\.50)(?=.*action=drop)', say: 'دستگاه مشکوک مسدود شد. 🔬', win: { nodes: [], links: [], off: { nodes: [], links: [['r', 'u']] } } }
  ] }
];
