// بررسی یکپارچگی داده‌ها و فایل‌ها، بدون نیاز به MongoDB:  npm run check
const fs = require('fs'), path = require('path'), Module = require('module'), { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
let errors = 0, checks = 0;
const bad = m => { errors++; console.log('  ✗', m); };
const ok = (c, m) => { checks++; if (!c) bad(m); };
const section = t => console.log('\n' + t);

// seed.js مدل Mongoose را می‌خواهد؛ برای این بررسی یک نمونه‌ی ساختگی می‌دهیم
const origLoad = Module._load;
Module._load = function (req, ...a) { return /models[\\/]Lesson$/.test(req) ? { bulkWrite() {} } : origLoad.call(this, req, ...a); };
const lessons = require(path.join(root, 'seed.js')).all;
Module._load = origLoad;

const load = (dir, re) => fs.readdirSync(dir).filter(f => re.test(f)).sort().flatMap(f => require(path.join(dir, f)));
const scenarios = load(path.join(root, 'content/scenarios'), /^scenarios\d*\.js$/), questions = require(path.join(root, 'content/questions/questions.js')); // questions.js همه‌ی فایل‌های questionsN را در خود جمع می‌کند

// تطابق مستقل از ترتیب، همان تابع lab.js
const { sameCmd, cmdToks } = require(path.join(root, 'public/js/cmd.js'));

section('سؤال‌ها');
ok(Object.keys(questions).length === questions.length, 'آرایه‌ی سؤال‌ها خانه‌ی خالی دارد');
// questions.js خانه‌های خالی را خودکار حذف می‌کند، پس هر فایل را جداگانه می‌سنجیم تا ویرگول اضافه دیده شود
fs.readdirSync(path.join(root, 'content/questions')).filter(f => /^questions\d+\.js$/.test(f)).forEach(f => { const a = require(path.join(root, 'content/questions', f)); ok(Object.keys(a).length === a.length, `${f}: آرایه خانه‌ی خالی دارد (ویرگول اضافه)`); });
const qs = questions.filter(Boolean);
ok(new Set(qs.map(q => q.q)).size === qs.length, 'سؤال تکراری وجود دارد');
qs.forEach((q, i) => {
  if (!(q.topic && q.q && Array.isArray(q.options) && q.options.length >= 2)) return bad(`سؤال ${i}: ساختار ناقص`);
  if (new Set(q.options).size !== q.options.length) bad(`سؤال ${i}: گزینه‌ی تکراری`);
  if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) bad(`سؤال ${i}: پاسخ نامعتبر`);
});
console.log(`  ${qs.length} سؤال (${qs.filter(q => q.track === 'adv').length} پیشرفته)`);

section('درس‌ها');
const lslugs = lessons.map(l => l.slug);
ok(new Set(lslugs).size === lslugs.length, 'اسلاگ درس تکراری است');
const RESERVED = ['lab', 'login', 'board', 'exam', 'admin', 'profile', 'cert', 'about'];
lessons.forEach(l => {
  if (RESERVED.includes(l.slug)) bad(`${l.slug}: اسلاگ رزرو شده است`);
  const ids = l.scene.nodes.map(n => n.id); ok(new Set(ids).size === ids.length, `${l.slug}: شناسه‌ی دستگاه تکراری`);
  l.scene.links.forEach(k => k.forEach(i => ids.includes(i) || bad(`${l.slug}: سیم به دستگاه ناموجود ${i}`)));
  l.steps.forEach((s, i) => (s.hop || []).forEach(h => ids.includes(h) || bad(`${l.slug} مرحله ${i + 1}: hop ناموجود ${h}`)));
  (l.quiz || []).forEach(q => q.answer < q.options.length || bad(`${l.slug}: پاسخ آزمون کوتاه نامعتبر`));
});
console.log(`  ${lessons.length} درس`);

section('تصحیح آزمون کوتاه (lib/quiz.js)');
const quizLib = require(path.join(root, 'lib/quiz.js'));
const slots = [0, 0, 0, 0];
lessons.forEach(l => {
  const before = JSON.stringify(l), pub = quizLib.stripQuiz(l);
  ok(JSON.stringify(l) === before, `${l.slug}: stripQuiz داده‌ی اصلی را تغییر داد`);
  ok((pub.quiz || []).every(q => !('answer' in q) && !('why' in q)), `${l.slug}: پاسخ در نسخه‌ی عمومی درس باقی مانده`);
  (l.quiz || []).forEach((q, qi) => {
    const shown = pub.quiz[qi].options;
    ok(JSON.stringify([...shown].sort()) === JSON.stringify([...q.options].sort()), `${l.slug} سؤال ${qi}: گزینه‌های نمایشی با اصلی یکی نیست`);
    const correctShown = [...shown.keys()].filter(oi => quizLib.checkAnswer(l.quiz, qi, oi, l.slug).ok);
    if (correctShown.length !== 1 || shown[correctShown[0]] !== q.options[q.answer]) bad(`${l.slug} سؤال ${qi}: دقیقاً یک گزینه‌ی نمایشی باید درست باشد و آن باید متن پاسخ اصلی باشد`);
    else slots[correctShown[0]]++;
  });
});
ok(quizLib.checkAnswer([{ answer: 0, options: ['a', 'b'] }], 'x', 0, 's') === null && quizLib.checkAnswer([], 0, 0, 's') === null, 'ورودی نامعتبر باید null بدهد');
console.log(`  جای پاسخ درست در آزمون‌های کوتاه: ${slots.slice(0, 3).join(' / ')}`);

section('ماموریت‌ها');
const sslugs = scenarios.map(s => s.slug);
ok(new Set(sslugs).size === sslugs.length, 'اسلاگ ماموریت تکراری است');
let steps = 0;
scenarios.forEach(sc => {
  const ids = sc.nodes.map(n => n.id), L = new Set(sc.links.map(l => l.join('|')));
  ok(new Set(ids).size === ids.length, `${sc.slug}: شناسه‌ی دستگاه تکراری`);
  sc.links.forEach(l => l.forEach(i => ids.includes(i) || bad(`${sc.slug}: سیم به دستگاه ناموجود ${i}`)));
  [...(sc.bad || []), ...(sc.threat || []), ...(sc.labels || []).map(x => x.link), ...(sc.start.links || [])].forEach(l => L.has(l.join('|')) || bad(`${sc.slug}: سیم تعریف‌نشده ${l}`));
  (sc.start.nodes || []).forEach(i => ids.includes(i) || bad(`${sc.slug}: start دستگاه ناموجود ${i}`));
  sc.steps.forEach((t, i) => {
    steps++; const w = `${sc.slug} مرحله ${i + 1}`;
    let re; try { re = new RegExp(t.expect, 'i'); (t.wrong || []).forEach(x => new RegExp(x.re, 'i')); } catch (e) { return bad(`${w}: regex نامعتبر`); }
    if (!(re.test(t.hint) || sameCmd(t.hint, t.hint))) bad(`${w}: راهنما با الگوی خودش جور نیست`);
    if (!re.test(t.hint)) bad(`${w}: الگوی expect دستور راهنما را نمی‌پذیرد`);
    (t.wrong || []).forEach(x => new RegExp(x.re, 'i').test(t.hint) && bad(`${w}: پیام خطا روی دستور درست فعال می‌شود`));
    [...(t.win.nodes || []), ...((t.win.off || {}).nodes || [])].forEach(n => ids.includes(n) || bad(`${w}: win دستگاه ناموجود ${n}`));
    [...(t.win.links || []), ...((t.win.off || {}).links || [])].forEach(l => L.has(l.join('|')) || bad(`${w}: win سیم ناموجود ${l}`));
  });
});
console.log(`  ${scenarios.length} ماموریت، ${steps} مرحله`);

section('کیفیت تشخیص دستور ماموریت‌ها');
// پارامترهایی که ذاتاً اختیاری یا آزاد هستند و لازم نیست expect آن‌ها را اجباری کند
const OPTIONAL = new Set(['comment', 'disabled', 'passthrough', 'count', 'log-prefix', 'timeout', 'interval', 'allow-remote-requests', 'use-peer-dns', 'add-default-route', 'mode', 'service-name', 'default-profile', 'tcp-flags', 'file', 'name', 'password', 'user', 'public-key', 'ipsec-secret', 'wpa2-pre-shared-key', 'remote-address', 'local-address', 'profile', 'ssid', 'security-profile', 'new-routing-mark', 'new-packet-mark', 'packet-mark', 'priority', 'limit-at', 'max-limit', 'limit-uptime', 'start-time', 'on-event', 'lease-time', 'remote-port', 'listen-port', 'topics', 'vlan-filtering', 'trusted', 'edge', 'pvid', 'dhcp-snooping', 'arp', 'master-interface', 'default-forwarding', 'ranges', 'router-id', 'area-id', 'instance', 'authentication-types', 'servers', 'dst-host', 'valid-server', 'mac-address', 'address-pool', 'numbers', 'add-arp', 'kind', 'pcq-classifier', 'queue', 'target', 'parent', 'list', 'version', 'contact', 'location', 'subject', 'body', 'endpoint-address', 'to-ports']);
scenarios.forEach(sc => sc.steps.forEach((st, i) => {
  const w = `${sc.slug} مرحله ${i + 1}`, t = cmdToks(st.hint);
  let p = 0; while (p < t.length && !t[p].includes('=')) p++;
  const path = t.slice(0, p), params = t.slice(p), re = new RegExp(st.expect, 'i');
  // ۱) ترتیب پارامترها نباید اهمیت داشته باشد
  const rev = '/' + path.concat(params.slice().reverse()).join(' ');
  const wrongOnRev = (st.wrong || []).find(x => new RegExp(x.re, 'i').test(rev));
  if (wrongOnRev) bad(`${w}: با پارامترهای برعکس‌شده، پیام خطا روی دستور درست فعال می‌شود (${wrongOnRev.re})`);
  if (!(re.test(rev) || sameCmd(rev, st.hint))) bad(`${w}: دستور راهنما با پارامترهای برعکس‌شده پذیرفته نمی‌شود`);
  // پارامتر اختیاری اضافه (comment) نباید یک دستور درست را رد کند
  const withComment = st.hint + ' comment=x';
  const wc = sc.vendor === 'cisco' ? null : (st.wrong || []).find(x => new RegExp(x.re, 'i').test(withComment));   // comment=x مخصوص RouterOS است
  if (wc) bad(`${w}: افزودن comment=x به دستور درست باعث فعال شدن پیام خطا می‌شود (${wc.re})`);
  // ۲) هر پارامتر ضروری باید اجباری باشد (وگرنه دستور ناقص درست حساب می‌شود و پیام خطا هرگز نشان داده نمی‌شود)
  params.forEach((tok, k) => {
    const eq = tok.indexOf('='), key = eq < 0 ? tok : tok.slice(0, eq), val = eq < 0 ? null : tok.slice(eq + 1);
    if (OPTIONAL.has(key) || tok.endsWith(']') || (key === 'dst-address' && val === '0.0.0.0/0') || (key === 'action' && val === 'accept')) return;
    const without = '/' + path.concat(params.filter((_, j) => j !== k)).join(' ');
    if (re.test(without)) bad(`${w}: پارامتر ضروری «${key}» در expect اجباری نیست (دستور بدون آن هم درست پذیرفته می‌شود)`);
  });
}));

section('پیوند درس ↔ ماموریت و سرفصل‌ها');
const app = fs.readFileSync(path.join(root, 'public/js/app.js'), 'utf8');
const labFor = eval('({' + app.match(/const LAB_FOR = \{([\s\S]*?)\};/)[1] + '})');
Object.entries(labFor).forEach(([l, ms]) => { lslugs.includes(l) || bad(`LAB_FOR: درس ناموجود ${l}`); ms.forEach(m => sslugs.includes(m) || bad(`LAB_FOR: ماموریت ناموجود ${m}`)); });
const covered = new Set(Object.values(labFor).flat());
sslugs.filter(s => !covered.has(s)).forEach(s => bad(`ماموریت ${s} از هیچ درسی لینک نمی‌شود`));
const aboutSrc = fs.readFileSync(path.join(root, 'public/js/about.js'), 'utf8').split('async function aboutPage')[0];
const syl = eval('(()=>{' + aboutSrc + ';return SYLLABUS})()');
syl.forEach(m => m.items.forEach(i => { (i.l || []).forEach(s => lslugs.includes(s) || bad(`سرفصل «${i.n}»: درس ناموجود ${s}`)); (i.m || []).forEach(s => sslugs.includes(s) || bad(`سرفصل «${i.n}»: ماموریت ناموجود ${s}`)); }));

section('دسته‌بندی رابط کاربری (cats.js)');
const ui = eval('(()=>{' + fs.readFileSync(path.join(root, 'public/js/cats.js'), 'utf8') + ';return { CATS, catOfMission, filterMissions, palFilter, norm, TRACKS, TRACK_SLUGS, trackOf }})()');
const catCount = {};
ui.CATS.forEach(cat => cat.lessons.forEach(s => { catCount[s] = (catCount[s] || 0) + 1; if (!lslugs.includes(s)) bad(`cats.js: درس ناموجود ${s} در دسته‌ی «${cat.t}»`); }));
lslugs.forEach(s => ok(catCount[s] === 1, `درس ${s} باید دقیقاً در یک دسته‌ی cats.js باشد (الان ${catCount[s] || 0})`));
scenarios.forEach(m => ok(!!ui.catOfMission(m, labFor), `ماموریت ${m.slug} دسته‌ی رابط کاربری ندارد`));
Object.values(ui.TRACK_SLUGS).flat().forEach(s => ok(lslugs.includes(s), `TRACK_SLUGS: درس ناموجود ${s}`));
lessons.forEach(l => ok(ui.TRACKS.some(t => t.id === ui.trackOf(l)), `${l.slug}: مسیر نامعتبر`));
const TRACK_IDS = ui.TRACKS.map(t => t.id).filter(t => t !== 'core');
qs.forEach((q, i) => { if (q.track !== undefined) ok(TRACK_IDS.includes(q.track), `سؤال ${i}: track نامعتبر «${q.track}»`); });
scenarios.filter(sc => sc.vendor === 'cisco').forEach(sc => {
  ok(typeof sc.prompt === 'string' && sc.prompt, `${sc.slug}: ماموریت Cisco باید prompt پیش‌فرض داشته باشد`);
  sc.steps.forEach((t, i) => ok(typeof t.prompt === 'string' && t.prompt, `${sc.slug} مرحله ${i + 1}: prompt (حالت IOS) لازم است`));
});

section('فایل‌های استاتیک و PWA');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
[...html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css|json|png))"/g)].forEach(m => ok(fs.existsSync(path.join(root, 'public', m[1])), `index.html به فایل ناموجود اشاره می‌کند: ${m[1]}`));
const sw = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
[...sw.split('STATIC =')[1].split(']')[0].matchAll(/'(\/[^']*)'/g)].forEach(m => m[1] === '/' || ok(fs.existsSync(path.join(root, 'public', m[1])), `sw.js فایل ناموجود را پیش‌ذخیره می‌کند: ${m[1]}`));
[...html.matchAll(/<script src="([^"]+)"/g)].forEach(m => sw.includes('/' + m[1]) || bad(`اسکریپت ${m[1]} در فهرست sw.js نیست (آفلاین کار نمی‌کند)`));
try { JSON.parse(fs.readFileSync(path.join(root, 'public/manifest.json'), 'utf8')); } catch { bad('manifest.json نامعتبر است'); }

section('سینتکس فایل‌های جاوااسکریپت');
const jsFiles = [...fs.readdirSync(root).filter(f => f.endsWith('.js')), ...['public', 'public/js', 'models', 'scripts', 'lib', 'content/lessons', 'content/scenarios', 'content/questions'].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f))];
jsFiles.forEach(f => { const r = spawnSync(process.execPath, ['--check', path.join(root, f)], { encoding: 'utf8' }); if (r.status) bad(`${f}: ${r.stderr.split('\n')[0]}`); });
console.log(`  ${jsFiles.length} فایل`);

console.log(`\n${errors ? '✗' : '✓'} ${checks} بررسی مستقیم، ${errors} خطا`);
process.exit(errors ? 1 : 0);
