// آزمون دودی روی سرور در حال اجرا (نیاز به Node 18 به بالا):
//   1) در یک ترمینال:  npm start
//   2) در ترمینال دیگر: npm run smoke        (یا BASE=http://host:3000 npm run smoke)
// کاربر آزمایشی با پیشوند smoke_ و بازخورد با پیشوند [smoke] ساخته می‌شود؛ بعداً در mongosh پاک کنید:
//   db.users.deleteMany({username:/^smoke_/}); db.feedbacks.deleteMany({text:/^\[smoke\]/})
const BASE = process.env.BASE || 'http://localhost:3000';
let pass = 0, fail = 0;
const t = (name, c, extra = '') => { c ? pass++ : fail++; console.log(`${c ? '  ✓' : '  ✗'} ${name}${c || !extra ? '' : ' — ' + extra}`); };
const call = async (method, url, body, token) => {
  const r = await fetch(BASE + url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let data = null; try { data = await r.clone().json(); } catch { data = await r.text(); }
  return { status: r.status, data, headers: r.headers };
};

(async () => {
  console.log('آزمون دودی روی', BASE);
  const h = await call('GET', '/healthz').catch(() => null);
  if (!h) { console.log('✗ سرور در دسترس نیست. اول npm start را اجرا کنید.'); process.exit(1); }
  t('healthz', h.status === 200);
  t('هدرهای امنیتی', !!h.headers.get('content-security-policy') && h.headers.get('x-content-type-options') === 'nosniff');

  console.log('\nمحتوا');
  const ls = await call('GET', '/api/lessons'); t('فهرست درس‌ها', Array.isArray(ls.data) && ls.data.length >= 20, 'تعداد: ' + (ls.data && ls.data.length));
  const l1 = await call('GET', '/api/lessons/' + ls.data[0].slug); t('جزئیات درس', l1.status === 200 && l1.data.steps.length > 0);
  t('درس ناموجود ۴۰۴', (await call('GET', '/api/lessons/__nope__')).status === 404);
  const ms = await call('GET', '/api/scenarios'); t('فهرست ماموریت‌ها', Array.isArray(ms.data) && ms.data.length >= 20, 'تعداد: ' + (ms.data && ms.data.length));
  const m1 = await call('GET', '/api/scenarios/' + ms.data[0].slug); t('جزئیات ماموریت', m1.status === 200 && m1.data.steps.length > 0 && m1.data.nodes.length > 0);

  console.log('\nحساب کاربری');
  const u = 'smoke_' + Math.random().toString(36).slice(2, 8), pw = 'pass-' + Math.random().toString(36).slice(2, 8);
  t('ثبت‌نام با رمز کوتاه رد می‌شود', (await call('POST', '/api/register', { username: u, password: '123' })).status === 400);
  t('ثبت‌نام با رمز غیررشته رد می‌شود (نه ۵۰۰)', (await call('POST', '/api/register', { username: 'okname', password: { a: 1 } })).status === 400);
  t('ثبت‌نام با نام نامعتبر رد می‌شود', (await call('POST', '/api/register', { username: 'a b', password: pw })).status === 400);
  const reg = await call('POST', '/api/register', { username: u, password: pw }); t('ثبت‌نام', reg.status === 200 && !!reg.data.token);
  t('ثبت‌نام تکراری ۴۰۹', (await call('POST', '/api/register', { username: u, password: pw })).status === 409);
  t('ورود با رمز غلط ۴۰۱', (await call('POST', '/api/login', { username: u, password: 'wrong-pass' })).status === 401);
  const login = await call('POST', '/api/login', { username: u, password: pw }); t('ورود', login.status === 200 && !!login.data.token);
  const tok = login.data.token;
  t('me بدون توکن ۴۰۱', (await call('GET', '/api/me')).status === 401);

  console.log('\nپیشرفت');
  // تصحیح آزمون کوتاه سمت سرور: پاسخ به مرورگر نمی‌رود و فقط پاسخ درست درس را «تأییدشده» می‌کند
  const solve = async slug => {
    const l = (await call('GET', '/api/lessons/' + slug)).data;
    for (let qi = 0; qi < l.quiz.length; qi++) { let ok = false; for (let oi = 0; oi < l.quiz[qi].options.length && !ok; oi++) ok = (await call('POST', `/api/lessons/${slug}/check`, { q: qi, option: oi }, tok)).data.ok === true; }
  };
  t('پاسخ آزمون کوتاه به مرورگر نمی‌رود', l1.data.quiz.length > 0 && l1.data.quiz.every(q => !('answer' in q) && !('why' in q)));
  t('پاسخ اشتباه ok:false', (await call('POST', `/api/lessons/${ls.data[0].slug}/check`, { q: 0, option: 99 }, tok)).data.ok === false);
  t('بررسی با ورودی نامعتبر ۴۰۰', (await call('POST', `/api/lessons/${ls.data[0].slug}/check`, { q: 'x', option: 'y' }, tok)).status === 400);
  t('پاسخ اشتباه درس را تأیید نمی‌کند', !(await call('GET', '/api/me', null, tok)).data.done.includes(ls.data[0].slug));
  await solve(ls.data[0].slug);
  t('پاسخ درست درس را تأیید می‌کند', (await call('GET', '/api/me', null, tok)).data.done.includes(ls.data[0].slug));
  t('مسیر قدیمی lesson-done حذف شده (ادعای مرورگر پذیرفته نمی‌شود)', (await call('POST', '/api/lesson-done', { slug: ls.data[0].slug }, tok)).status === 404);
  t('امتیاز نامعتبر ۴۰۰', (await call('POST', '/api/score', { slug: ms.data[0].slug, stars: 5 }, tok)).status === 400);
  t('ثبت امتیاز', (await call('POST', '/api/score', { slug: ms.data[0].slug, stars: 3 }, tok)).status === 200);
  // همگام‌سازی همزمان بعد از ورود (مثل مرورگری که چند درس و ماموریت محلی دارد) نباید چیزی را گم کند
  const par = ms.data.slice(1, 6).map(x => x.slug), parL = ls.data.slice(1, 6).map(x => x.slug);
  await Promise.all([...par.map(s => call('POST', '/api/score', { slug: s, stars: 2 }, tok)), ...parL.map(s => solve(s))]);
  const mp = await call('GET', '/api/me', null, tok);
  t('۵ امتیاز همزمان همه ذخیره می‌شوند', par.every(s => mp.data.stars[s] === 2), JSON.stringify(mp.data.stars));
  t('۵ درس همزمان همه ذخیره می‌شوند', parL.every(s => mp.data.done.includes(s)), JSON.stringify(mp.data.done));
  t('امتیاز کمتر، امتیاز بهتر را پایین نمی‌آورد', (await call('POST', '/api/score', { slug: ms.data[0].slug, stars: 1 }, tok)).status === 200 && (await call('GET', '/api/me', null, tok)).data.stars[ms.data[0].slug] === 3);
  const me = await call('GET', '/api/me', null, tok);
  t('me: درس و ستاره و streak', me.data.done.includes(ls.data[0].slug) && me.data.stars[ms.data[0].slug] === 3 && me.data.activity.streak >= 1);
  const lb = await call('GET', '/api/leaderboard'); t('جدول امتیازات شامل کاربر', Array.isArray(lb.data) && lb.data.some(x => x.username === u));

  console.log('\nآزمون');
  const ex = await call('GET', '/api/exam'); t('۱۰ سؤال بدون پاسخ', ex.data.length === 10 && ex.data.every(q => !('answer' in q) && !('why' in q)));
  const ids = ex.data.map(q => q._id), answers = Object.fromEntries(ids.map(i => [i, 0]));
  const gr = await call('POST', '/api/exam/grade', { ids, answers }, tok);
  t('تصحیح آزمون', gr.status === 200 && typeof gr.data.pct === 'number' && gr.data.review.length === 10 && gr.data.mode === 'exam', JSON.stringify(gr.data).slice(0, 120));
  t('کارنامه شامل پاسخ و مبحث', gr.data.review.every(r => typeof r.answer === 'number') && gr.data.topics.length > 0);
  const adv = await call('GET', '/api/exam?track=adv'); t('آزمون پیشرفته', adv.data.length > 0 && adv.data.length <= 10);
  const ga = await call('POST', '/api/exam/grade', { ids: adv.data.map(q => q._id), answers: {}, track: 'adv' }, tok); t('تصحیح آزمون پیشرفته', ga.status === 200 && ga.data.track === 'adv');
  for (const trk of ['mtcre', 'ccna', 'ccnp']) {          // آزمون جدا برای هر مسیر؛ پاسخ درست به مرورگر نمی‌رود و نمره‌ی هر مسیر جدا ذخیره می‌شود
    const ex = await call('GET', '/api/exam?track=' + trk);
    t(`آزمون ${trk}: سؤال می‌دهد`, Array.isArray(ex.data) && ex.data.length > 0 && ex.data.length <= 10 && ex.data.every(q => !('answer' in q)));
    const g = await call('POST', '/api/exam/grade', { ids: ex.data.map(q => q._id), answers: {}, track: trk }, tok);
    t(`تصحیح آزمون ${trk}`, g.status === 200 && g.data.track === trk);
  }
  const meTracks = (await call('GET', '/api/me', null, tok)).data;
  t('نمره‌ی هر مسیر جدا ذخیره می‌شود', ['adv', 'mtcre', 'ccna', 'ccnp'].every(k => meTracks.exam && meTracks.exam[k] && meTracks.exam[k].attempts >= 1));
  t('آزمون MTCNA سؤال مسیرهای دیگر را ندارد', (await call('GET', '/api/exam')).data.every(q => !q.track || q.track === 'core'));
  const me2 = await call('GET', '/api/me', null, tok);
  t('نمره‌ی MTCNA و پیشرفته جدا ذخیره می‌شوند', typeof me2.data.exam.best === 'number' && typeof (me2.data.exam.adv || {}).best === 'number', JSON.stringify(me2.data.exam));
  // دو آزمون همزمان هر دو باید شمرده شوند
  const before = (await call('GET', '/api/me', null, tok)).data.exam.attempts;
  await Promise.all([call('POST', '/api/exam/grade', { ids, answers }, tok), call('POST', '/api/exam/grade', { ids, answers }, tok)]);
  const after = (await call('GET', '/api/me', null, tok)).data.exam;
  t('دو آزمون همزمان هر دو شمرده می‌شوند', after.attempts === before + 2, `قبل ${before}، بعد ${after.attempts}`);
  t('بهترین نمره از آخرین نمره پایین‌تر نمی‌رود', after.best >= after.last);
  t('ورودی نامعتبر ۴۰۰', (await call('POST', '/api/exam/grade', { ids: ['zzz'], answers: {} })).status === 400);
  const rv = await call('GET', '/api/exam/review', null, tok); t('مرور اشتباه‌ها', Array.isArray(rv.data) && rv.data.length > 0 && rv.data.every(q => !('answer' in q)));
  if (rv.data.length) { const gr2 = await call('POST', '/api/exam/grade', { ids: rv.data.map(q => q._id), answers: {}, review: true }, tok); t('تصحیح مرور (mode=review)', gr2.data.mode === 'review'); }
  t('مرور بدون ورود ۴۰۱', (await call('GET', '/api/exam/review')).status === 401);

  console.log('\nورودی‌های مخرب');
  const bj = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad json' });
  t('JSON خراب → ۴۰۰ با پاسخ JSON', bj.status === 400 && (await bj.json().catch(() => ({}))).error !== undefined);
  t('slug غیررشته در امتیاز رد می‌شود', (await call('POST', '/api/score', { slug: { $ne: null }, stars: 3 }, tok)).status === 400);
  t('تصحیح آزمون با بیش از ۲۰ سؤال رد می‌شود', (await call('POST', '/api/exam/grade', { ids: Array(25).fill('a'.repeat(24)), answers: {} })).status === 400);
  t('نام کاربری شی‌گونه در ورود رد می‌شود', (await call('POST', '/api/login', { username: { $ne: null }, password: pw })).status === 401);

  console.log('\nبازخورد و مدیریت');
  t('بازخورد کوتاه رد می‌شود', (await call('POST', '/api/feedback', { kind: 'lesson', ref: 'x', text: 'a' })).status === 400);
  t('بازخورد با نوع نامعتبر رد می‌شود', (await call('POST', '/api/feedback', { kind: 'hack', ref: 'x', text: '[smoke] متن' })).status === 400);
  t('بازخورد معتبر', (await call('POST', '/api/feedback', { kind: 'lesson', ref: ls.data[0].slug, text: '[smoke] آزمایش خودکار' }, tok)).status === 200);
  const sy = await call('GET', '/api/syllabus'); t('سرفصل‌ها (عمومی)', sy.status === 200 && 'value' in sy.data);
  t('ویرایش سرفصل با کاربر عادی ۴۰۳', (await call('PUT', '/api/admin/syllabus', { value: [] }, tok)).status === 403);
  t('خلاصه‌ی هفتگی با کاربر عادی ۴۰۳', (await call('POST', '/api/admin/digest', { send: false }, tok)).status === 403);
  t('مدیریت بدون ورود ۴۰۱', (await call('GET', '/api/admin/stats')).status === 401);
  t('مدیریت با کاربر عادی ۴۰۳', (await call('GET', '/api/admin/stats', null, tok)).status === 403);
  t('مدیریت: ساخت سؤال با کاربر عادی ۴۰۳', (await call('POST', '/api/admin/questions', { topic: 'x', q: 'x', options: ['a', 'b'], answer: 0 }, tok)).status === 403);

  console.log(`\n${fail ? '✗' : '✓'} ${pass} موفق، ${fail} ناموفق`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('خطای غیرمنتظره:', e); process.exit(1); });
