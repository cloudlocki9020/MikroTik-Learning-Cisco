// تست‌های واحد داده‌های پروژه — node --test scripts/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), Module = require('module');

const root = path.join(__dirname, '..');
const { sameCmd, cmdToks, stepOk, starsOf } = require(path.join(root, 'public/js/cmd.js'));

// بارگذاری cats.js (توابع خالص، بدون DOM)
const catsSrc = fs.readFileSync(path.join(root, 'public/js/cats.js'), 'utf8');
const { trackOf, catOfLesson, catOfMission, filterMissions, palFilter, norm, squash } =
  new Function(catsSrc + ';return { trackOf, catOfLesson, catOfMission, filterMissions, palFilter, norm, squash };')();

// درس‌ها (بدون اتصال به MongoDB)
const origLoad = Module._load;
Module._load = function (req, ...a) { return /models[\\/]Lesson$/.test(req) ? { bulkWrite() {} } : origLoad.call(this, req, ...a); };
const lessons = require(path.join(root, 'seed.js')).all;
Module._load = origLoad;

const scenarios = fs.readdirSync(path.join(root, 'content/scenarios')).filter(f => /^scenarios\d*\.js$/.test(f)).sort().flatMap(f => require(path.join(root, 'content/scenarios', f)));
const questions = require(path.join(root, 'content/questions/questions.js')).filter(Boolean);

test('sameCmd: ترتیب پارامترها مهم نیست', () => {
  assert.ok(sameCmd('ip firewall filter add chain=input action=accept', 'ip firewall filter add action=accept chain=input'));
});
test('sameCmd: مسیر دستور باید یکی باشد', () => {
  assert.ok(!sameCmd('ip firewall nat add chain=srcnat action=masquerade', 'ip firewall filter add chain=srcnat action=masquerade'));
});
test('sameCmd: پارامتر جاافتاده رد می‌شود', () => {
  assert.ok(!sameCmd('ip firewall filter add chain=input', 'ip firewall filter add chain=input action=accept'));
});
test('sameCmd: اسلش ابتدایی و فاصله‌ی اضافه', () => {
  assert.ok(sameCmd('/ip firewall filter print', 'ip firewall filter print'));
  assert.ok(sameCmd('  interface   wireless  set   wlan1  wps-mode=disabled ', 'interface wireless set wlan1 wps-mode=disabled'));
});
test('cmdToks: مقدار داخل کوتیشن شکسته نمی‌شود', () => {
  assert.deepStrictEqual(cmdToks('/system backup save name="my backup"'), ['system', 'backup', 'save', 'name="my backup"']);
});
test('stepOk: دستور درست، اشتباه رایج، و دستور بی‌ربط', () => {
  const step = { expect: '^interface wireless set .*wps-mode=disabled$', hint: 'interface wireless set wlan1 wps-mode=disabled', wrong: [{ re: 'wps-mode=enabled', msg: 'خاموش کن' }] };
  assert.ok(stepOk(step, 'interface wireless set wlan1 wps-mode=disabled').ok);
  assert.ok(!stepOk(step, 'interface wireless set wlan1 wps-mode=enabled').ok);
  assert.ok(!stepOk(step, 'interface wireless print').ok);
});
test('starsOf: صفر اشتباه ۳ ستاره', () => {
  assert.strictEqual(starsOf(0), 3); assert.strictEqual(starsOf(3), 2); assert.strictEqual(starsOf(4), 1);
});

test('trackOf: هر درس دقیقاً در یک مسیر', () => {
  lessons.forEach(l => {
    const t = trackOf(l);
    assert.ok(['core', 'adv', 'mtcre', 'ccna', 'mtcwe', 'mtcse', 'mtctce', 'mtcume', 'mtcewe', 'ccnp', 'attack'].includes(t), `${l.slug} → ${t}`);
  });
});
test('trackOf: درس‌های تازه‌ی MTCNA در مسیر core', () => {
  ['mtcna-packet-flow', 'mtcna-device-mode', 'mtcna-ro-mon'].forEach(s => {
    const l = lessons.find(x => x.slug === s);
    assert.ok(l && trackOf(l) === 'core', s);
  });
});
test('catOfLesson: هر درس دسته دارد', () => {
  lessons.forEach(l => assert.ok(catOfLesson(l.slug), `${l.slug} بدون دسته`));
});

test('filterMissions: نیم‌فاصله و فاصله هر دو جواب می‌دهند', () => {
  const list = scenarios.map(s => ({ slug: s.slug, title: s.title, story: s.story }));
  const a = filterMissions(list, { q: 'امن‌سازی', st: 'all', cat: 'all' }, {}, () => null).length;
  const b = filterMissions(list, { q: 'امن سازی', st: 'all', cat: 'all' }, {}, () => null).length;
  assert.ok(a > 0, 'جستجوی «امن‌سازی» نتیجه دارد');
  assert.strictEqual(a, b, 'دو املای نیم‌فاصله یک نتیجه می‌دهند');
});
test('filterMissions: فیلتر وضعیت', () => {
  const list = scenarios.slice(0, 5).map(s => ({ slug: s.slug, title: s.title, story: s.story }));
  const stars = { [list[0].slug]: 3 };
  const todo = filterMissions(list, { q: '', st: 'todo', cat: 'all' }, stars, () => null);
  assert.strictEqual(todo.length, list.length - 1);
  assert.ok(!todo.some(m => m.slug === list[0].slug));
});
test('palFilter: عنوان بالاتر از توضیح می‌نشیند', () => {
  const items = [{ t: 'OSPF مقدماتی', sub: 'درس', x: '' }, { t: 'BGP', sub: 'درس', x: 'شبیه OSPF است' }];
  const r = palFilter(items, 'ospf');
  assert.strictEqual(r[0].t, 'OSPF مقدماتی');
});

test('نرمال‌سازی فارسی', () => {
  assert.strictEqual(norm('وایرگارد'), 'وایرگارد');
  assert.strictEqual(squash('امن سازی'), 'امنسازی');
});

test('هر ماموریت دست‌کم یک مرحله و expect دارد', () => {
  scenarios.forEach(s => {
    assert.ok(Array.isArray(s.steps) && s.steps.length, s.slug);
    s.steps.forEach((st, i) => assert.ok(typeof st.expect === 'string' && st.expect, `${s.slug} مرحله ${i + 1}`));
  });
});
test('راهنمای هر مرحله با expect خودش می‌خواند', () => {
  scenarios.forEach(s => s.steps.forEach((st, i) => {
    assert.ok(stepOk(st, st.hint.trim().replace(/\s+/g, ' ')).ok, `${s.slug} مرحله ${i + 1}`);
  }));
});
test('ماموریت‌های سیسکو prompt دارند', () => {
  scenarios.filter(s => s.vendor === 'cisco').forEach(s => {
    assert.ok(s.prompt, `${s.slug} prompt پیش‌فرض ندارد`);
    s.steps.forEach((st, i) => assert.ok(st.prompt, `${s.slug} مرحله ${i + 1} prompt ندارد`));
  });
});

test('سؤال‌ها: پاسخ درست در بازه و بدون تکرار', () => {
  const seen = new Set();
  questions.forEach((q, i) => {
    assert.ok(Array.isArray(q.options) && q.options.length >= 2, `سؤال ${i}`);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `سؤال ${i} پاسخ`);
    const k = q.q.replace(/\s+/g, '');
    assert.ok(!seen.has(k), `تکراری: ${q.q}`);
    seen.add(k);
  });
});

test('درس‌ها: slug یکتا و quiz دارد', () => {
  const s = new Set();
  lessons.forEach(l => { assert.ok(!s.has(l.slug), `slug تکراری ${l.slug}`); s.add(l.slug); assert.ok((l.quiz || []).length, l.slug); });
});
