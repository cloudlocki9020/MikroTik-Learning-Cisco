// ماموریت‌های تازه‌ی MTCEWE: bonding، STP، جداسازی پورت و اولویت‌بندی
const N = (id, label, type, x, y) => ({ id, label, type, x, y });
const W0 = { nodes: [], links: [] };
const st = (goal, hint, expect, say, win = W0, wrong) => ({ goal, hint, expect, say, win, ...(wrong ? { wrong } : {}) });
const w = (re, msg) => ({ re, msg });

module.exports = [
{ order: 190, slug: 'cewe-bonding-lacp', icon: '🔌', title: 'MTCEWE: تجمیع دو پورت با Bonding', story: 'بین دو سوئیچ دو کابل دارید و می‌خواهید پهنای باند دو برابر شود. با bonding و mode=802.3ad این دو پورت یک لینک منطقی می‌شوند.',
  nodes: [N('s1', 'سوئیچ ۱', 'router', 130, 150), N('s2', 'سوئیچ ۲', 'router', 400, 150), N('l', 'سرور', 'pc', 620, 150)],
  links: [['s1', 's2'], ['s2', 'l']], start: { nodes: ['s1', 's2'], links: [['s1', 's2']] },
  steps: [
    st('یک bond با نام bond1 و mode=802.3ad و slaves=ether3,ether4 بسازید.', '/interface bonding add name=bond1 mode=802.3ad slaves=ether3,ether4', 'interface bonding add .*name=bond1.*mode=802\\.3ad.*slaves=ether3,ether4', 'دو پورت فیزیکی یک لینک منطقی شدند.', W0, [w('mode=(?!802\\.3ad)', 'برای LACP باید mode=802.3ad باشد.')]),
    st('نرخ LACP را روی 1sec بگذارید تا تشخیص قطعی سریع‌تر باشد.', '/interface bonding set bond1 lacp-rate=1sec', 'interface bonding set bond1 .*lacp-rate=1sec', 'تشخیص قطعی حالا یک ثانیه‌ای است.'),
    st('وضعیت bond را ببینید تا Active بودن هر دو slave را چک کنید.', '/interface bonding monitor bond1', 'interface bonding monitor bond1', 'هر دو لینک Active و Running هستند. 🔌'),
    st('آمار اینترفیس‌ها را ببینید.', '/interface print stats', 'interface print stats', 'ترافیک روی هر دو کابل پخش می‌شود.', { nodes: ['l'], links: [['s2', 'l']] })
  ] },

{ order: 191, slug: 'cewe-bonding-backup', icon: '🛟', title: 'MTCEWE: لینک پشتیبان با active-backup', story: 'یک کابل اصلی و یک کابل پشتیبان بین دو سوئیچ. با mode=active-backup فقط یکی فعال است و با قطع شدنش دومی جای آن را می‌گیرد.',
  nodes: [N('s1', 'سوئیچ ۱', 'router', 130, 150), N('s2', 'سوئیچ ۲', 'router', 400, 150)],
  links: [['s1', 's2']], start: { nodes: ['s1', 's2'], links: [] },
  steps: [
    st('یک bond با نام bond2 و mode=active-backup و slaves=ether5,ether6 بسازید.', '/interface bonding add name=bond2 mode=active-backup slaves=ether5,ether6', 'interface bonding add .*name=bond2.*mode=active-backup.*slaves=ether5,ether6', 'لینک پشتیبان آماده شد.', W0, [w('mode=802\\.3ad', 'برای پشتیبان‌گیری mode=active-backup است.')]),
    st('وضعیت bond را ببینید.', '/interface bonding monitor bond2', 'interface bonding monitor bond2', 'فقط یک slave فعال است و دومی در حالت پشتیبان.'),
    st('فهرست bondingها را ببینید تا هر دو را تأیید کنید.', '/interface bonding print', 'interface bonding print', 'اگر کابل اصلی قطع شود، کابل دوم خودکار فعال می‌شود. 🛟', { nodes: ['s1'], links: [['s1', 's2']] })
  ] },

{ order: 192, slug: 'cewe-rstp-root', icon: '🌳', title: 'MTCEWE: RSTP و انتخاب Root Bridge', story: 'دو سوئیچ با دو مسیر به هم وصل‌اند و حلقه ساخته شده. RSTP را فعال می‌کنید و سوئیچ اصلی را root می‌کنید.',
  nodes: [N('s1', 'سوئیچ ۱', 'router', 120, 90), N('s2', 'سوئیچ ۲', 'router', 120, 250), N('s3', 'سوئیچ ۳', 'router', 400, 170)],
  links: [['s1', 's2'], ['s1', 's3'], ['s2', 's3']], start: { nodes: ['s1', 's2', 's3'], links: [['s1', 's2'], ['s1', 's3'], ['s2', 's3']] },
  steps: [
    st('روی bridge به نام br-lan پروتکل RSTP را فعال کنید.', '/interface bridge set br-lan protocol-mode=rstp', 'interface bridge set br-lan .*protocol-mode=rstp', 'RSTP فعال شد و همگرایی سریع‌تر است.', W0, [w('protocol-mode=none', 'STP را خاموش نکنید؛ حلقه ایجاد می‌شود.')]),
    st('priority سوئیچ اصلی را 4096 کنید تا root bridge شود.', '/interface bridge set br-lan priority=4096', 'interface bridge set br-lan .*priority=4096', 'سوئیچ اصلی root شد.', { nodes: ['s1'], links: [['s1', 's2']] }),
    st('وضعیت bridge را ببینید و روتر root را چک کنید.', '/interface bridge monitor br-lan', 'interface bridge monitor br-lan', 'root bridge همان سوئیچی است که priority کمتر دارد.'),
    st('نقش پورت‌ها را ببینید؛ یکی باید backup-port (Blocked) باشد.', '/interface bridge port print', 'interface bridge port print', 'حلقه بسته شد بدون آنکه کابلی قطع شود. 🌳', { nodes: ['s2', 's3'], links: [['s2', 's3']] })
  ] },

{ order: 193, slug: 'cewe-port-horizon', icon: '🚧', title: 'MTCEWE: جداسازی کلاینت‌ها با Bridge Horizon', story: 'کلاینت‌های یک شبکه‌ی مهمان نباید همدیگر را ببینند ولی هر دو باید به اینترنت برسند. با horizon این کار را می‌کنید.',
  nodes: [N('c1', 'کلاینت ۱', 'pc', 90, 80), N('c2', 'کلاینت ۲', 'pc', 90, 240), N('sw', 'سوئیچ', 'router', 340, 160), N('w', 'اینترنت', 'cloud', 600, 160)],
  links: [['c1', 'sw'], ['c2', 'sw'], ['sw', 'w']], start: { nodes: ['sw'], links: [] },
  steps: [
    st('پورت ether2 را در bridge با horizon=1 تنظیم کنید.', '/interface bridge port set [find interface=ether2] horizon=1', 'interface bridge port set .*interface=ether2.*horizon=1', 'کلاینت اول از بقیه جدا شد.', W0, [w('horizon=0', 'horizon صفر یعنی جداسازی غیرفعال است.')]),
    st('پورت ether3 را هم با horizon=1 تنظیم کنید.', '/interface bridge port set [find interface=ether3] horizon=1', 'interface bridge port set .*interface=ether3.*horizon=1', 'هر دو کلاینت در یک horizon هستند و همدیگر را نمی‌بینند.', { nodes: ['c1'], links: [['c1', 'sw']] }),
    st('جدول hostهای bridge را ببینید.', '/interface bridge host print', 'interface bridge host print', 'هر MAC روی پورت خودش دیده می‌شود.'),
    st('پورت‌های bridge را ببینید تا horizon را تأیید کنید.', '/interface bridge port print', 'interface bridge port print', 'ping بین دو کلاینت بی‌جواب است ولی اینترنت کار می‌کند. 🚧', { nodes: ['c2', 'w'], links: [['c2', 'sw'], ['sw', 'w']] })
  ] },

{ order: 194, slug: 'cewe-bridge-filter-isolate', icon: '🧯', title: 'MTCEWE: جداسازی با Bridge Filter', story: 'به‌جای horizon می‌خواهید کنترل دقیق‌تری داشته باشید: هر ترافیکی بین دو کلاینت drop شود. با bridge filter این قوانین را می‌سازید.',
  nodes: [N('c1', 'کلاینت ۱', 'pc', 90, 80), N('c2', 'کلاینت ۲', 'pc', 90, 240), N('sw', 'سوئیچ', 'router', 340, 160), N('w', 'اینترنت', 'cloud', 600, 160)],
  links: [['c1', 'sw'], ['c2', 'sw'], ['sw', 'w']], start: { nodes: ['sw'], links: [] },
  steps: [
    st('قانون اول: ترافیک از ether2 به ether3 در chain=forward را drop کنید.', '/interface bridge filter add chain=forward in-interface=ether2 out-interface=ether3 action=drop', 'interface bridge filter add .*chain=forward.*in-interface=ether2.*out-interface=ether3.*action=drop', 'مسیر کلاینت ۱ به کلاینت ۲ بسته شد.', W0, [w('chain=input', 'این قانون باید در chain=forward باشد.')]),
    st('قانون دوم: ترافیک از ether3 به ether2 را هم drop کنید.', '/interface bridge filter add chain=forward in-interface=ether3 out-interface=ether2 action=drop', 'interface bridge filter add .*chain=forward.*in-interface=ether3.*out-interface=ether2.*action=drop', 'ارتباط دوطرفه بسته شد.', { nodes: ['c1'], links: [['c1', 'sw']] }),
    st('شمارنده‌های قوانین را ببینید.', '/interface bridge filter print stats', 'interface bridge filter print stats', 'بسته‌های تلاش‌شده در شمارنده‌ی drop دیده می‌شوند. 🧯', { nodes: ['c2', 'w'], links: [['c2', 'sw'], ['sw', 'w']] })
  ] },

{ order: 195, slug: 'cewe-switch-voip-priority', icon: '📞', title: 'MTCEWE: اولویت‌بندی ترافیک VoIP روی سوئیچ', story: 'بسته‌های VoIP باید در سوئیچ اولویت داشته باشند تا مکالمه قطع نشود. با bridge filter علامت می‌زنید و صف می‌سازید.',
  nodes: [N('v', 'تلفن VoIP', 'pc', 90, 80), N('d', 'کاربر عادی', 'pc', 90, 240), N('sw', 'سوئیچ', 'router', 340, 160), N('w', 'شبکه', 'cloud', 600, 160)],
  links: [['v', 'sw'], ['d', 'sw'], ['sw', 'w']], start: { nodes: ['sw'], links: [] },
  steps: [
    st('در bridge filter بسته‌های UDP با dst-port=5060 را با نام voip علامت بزنید.', '/interface bridge filter add chain=forward ip-protocol=udp dst-port=5060 action=mark-packet new-packet-mark=voip', 'interface bridge filter add .*chain=forward.*ip-protocol=udp.*dst-port=5060.*action=mark-packet.*new-packet-mark=voip', 'بسته‌های SIP علامت خوردند.', W0, [w('new-packet-mark=(?!voip)', 'نام علامت باید voip باشد.')]),
    st('یک قانون در chain=forward برای پذیرش بسته‌های علامت‌خورده بسازید.', '/interface bridge filter add chain=forward packet-mark=voip action=accept', 'interface bridge filter add .*chain=forward.*packet-mark=voip.*action=accept', 'بسته‌های VoIP بدون فیلتر اضافه عبور می‌کنند.', { nodes: ['v'], links: [['v', 'sw']] }),
    st('یک صف برای ترافیک VoIP با نام voip-parent و max-limit=10M بسازید.', '/queue tree add name=voip-parent parent=global max-limit=10M', 'queue tree add .*name=voip-parent.*parent=global.*max-limit=10M', 'صف VoIP ساخته شد.', { nodes: ['d'], links: [['d', 'sw']] }),
    st('آمار فیلتر و صف را ببینید.', '/interface bridge filter print stats', 'interface bridge filter print stats', 'شمارنده‌ی قانون VoIP باید بالا رفته باشد. 📞', { nodes: ['w'], links: [['sw', 'w']] })
  ] }
];
