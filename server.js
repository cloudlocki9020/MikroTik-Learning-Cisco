const express = require('express');
const mongoose = require('mongoose');
const Lesson = require('./models/Lesson');
const Scenario = require('./models/Scenario');
const User = require('./models/User');
const Question = require('./models/Question');
const { stepOk, starsOf } = require('./public/js/cmd.js');
const Feedback = require('./models/Feedback');
const Setting = require('./models/Setting');
const quizLib = require('./lib/quiz');
const EXAM_TRACKS = ['adv', 'mtcre', 'mtcwe', 'mtcse', 'mtctce', 'mtcume', 'mtcewe', 'ccna', 'ccnp', 'attack'];   // مسیرهای آزمون جدا از MTCNA؛ سؤال‌های بدون track همان MTCNA هستند
const digestLib = require('./lib/digest');
const mail = require('./lib/mail');
const crypto = require('crypto');
const app = express();
// Express 4 خطای handlerهای async را نمی‌گیرد؛ بدون این پوشش، یک خطای دیتابیس درخواست را معلق می‌گذارد و در Node جدید می‌تواند کل سرور را از کار بیندازد
['get', 'post', 'put', 'delete', 'use'].forEach(m => {
  const orig = app[m].bind(app);
  app[m] = (...args) => orig(...args.map(h => typeof h === 'function' && h.constructor.name === 'AsyncFunction' ? (req, res, next) => h(req, res, next).catch(next) : h));
});
process.on('unhandledRejection', e => console.error('unhandledRejection:', e));
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', 1);
app.use((_, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; frame-ancestors 'none'"
  });
  next();
});
// محدودیت تلاش ورود/ثبت‌نام: ۱۰ بار در ۱۵ دقیقه برای هر IP
const hits = new Map();
setInterval(() => hits.clear(), 3600e3).unref();
const limit = (max, ms) => (req, res, next) => {
  const k = req.ip + req.path, now = Date.now(), h = (hits.get(k) || []).filter(t => now - t < ms);
  if (h.length >= max) return res.status(429).json({ error: 'تلاش‌های زیاد؛ چند دقیقه بعد دوباره امتحان کنید.' });
  h.push(now); hits.set(k, h); next();
};
app.use(express.json({ limit: '200kb' }));
app.use(['/api/login', '/api/register'], limit(10, 15 * 60e3));
app.get('/healthz', (_, res) => res.send('ok'));
app.use(express.static('public'));

app.get('/api/lessons', async (_, res) =>
  res.json(await Lesson.find({}, 'order slug title level summary').sort('order')));
app.get('/api/lessons/:slug', async (req, res) => {
  const l = await Lesson.findOne({ slug: req.params.slug });
  l ? res.json(quizLib.stripQuiz(l)) : res.status(404).json({ error: 'درس پیدا نشد' });   // بدون پاسخ آزمون کوتاه
});

app.get('/api/scenarios', async (_, res) => res.json((await Scenario.find({}, 'order slug title icon story steps vendor').sort('order')).map(s => ({ order: s.order, slug: s.slug, title: s.title, icon: s.icon, story: s.story, vendor: s.vendor, n: (s.steps || []).length }))));
app.get('/api/scenarios/:slug', async (req, res) => {
  const s = await Scenario.findOne({ slug: req.params.slug });
  s ? res.json(s) : res.status(404).json({ error: 'سناریو پیدا نشد' });
});

// ---- حساب کاربری و امتیاز ----
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
// توکن ورود ۳۰ روز اعتبار دارد (توکن‌های قدیمی بدون تاریخ تا ورود بعدی معتبر می‌مانند)
const TOKEN_TTL = (Number(process.env.TOKEN_DAYS) > 0 ? Number(process.env.TOKEN_DAYS) : 30) * 864e5;   // با TOKEN_DAYS قابل تنظیم
const userByToken = async tk => {
  const u = tk && await User.findOne({ token: tk });
  return !u || (u.tokenAt && Date.now() - u.tokenAt > TOKEN_TTL) ? null : u;
};
const auth = async (req, res, next) => {
  const t = (req.headers.authorization || '').slice(7);
  const u = await userByToken(t);
  u ? ((req.user = u), next()) : res.status(401).json({ error: 'ابتدا وارد شوید.' });
};
const day = (ms = Date.now()) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'Asia/Tehran' });
// روزهای پیاپی فعالیت (به وقت تهران)
const touch = u => {
  const a = u.activity || {}, today = day();
  if (a.last === today) return;
  u.activity = { last: today, streak: a.last === day(Date.now() - 864e5) ? (a.streak || 0) + 1 : 1 };
  u.markModified('activity');
};
const isAdmin = u => !!process.env.ADMIN_USER && u.username === process.env.ADMIN_USER;
const session = async u => { u.token = crypto.randomBytes(24).toString('hex'); u.tokenAt = new Date(); await u.save(); return { token: u.token, username: u.username }; };

app.post('/api/register', async (req, res) => {
  const { username = '', password = '' } = req.body;
  if (typeof username !== 'string' || typeof password !== 'string') return res.status(400).json({ error: 'ورودی نامعتبر' });
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return res.status(400).json({ error: 'نام کاربری ۳ تا ۲۰ حرف انگلیسی، عدد یا _ باشد.' });
  if (password.length < 6) return res.status(400).json({ error: 'رمز عبور حداقل ۶ نویسه باشد.' });
  try {
    const salt = crypto.randomBytes(16).toString('hex');
    res.json(await session(await User.create({ username, salt, hash: hashPw(password, salt) })));
  } catch (e) { res.status(e.code === 11000 ? 409 : 500).json({ error: e.code === 11000 ? 'این نام کاربری قبلاً گرفته شده.' : 'خطای سرور' }); }
});
app.post('/api/login', async (req, res) => {
  const u = await User.findOne({ username: String(req.body.username || '') });
  const ok = u && crypto.timingSafeEqual(Buffer.from(u.hash, 'hex'), Buffer.from(hashPw(String(req.body.password || ''), u.salt), 'hex'));
  ok ? res.json(await session(u)) : res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است.' });
});
app.get('/api/me', auth, (req, res) => res.json({ username: req.user.username, stars: req.user.stars, isAdmin: isAdmin(req.user), exam: req.user.exam, wrongCount: (req.user.wrong || []).length, done: req.user.done, activity: req.user.activity }));
// تصحیح آزمون کوتاه درس سمت سرور؛ «تمام‌شدن درس» فقط با پاسخ درست تأیید می‌شود (نه ادعای مرورگر)
app.post('/api/lessons/:slug/check', limit(120, 15 * 60e3), async (req, res) => {
  const l = await Lesson.findOne({ slug: req.params.slug });
  if (!l) return res.status(404).json({ error: 'درس پیدا نشد' });
  const quiz = l.quiz || [], u = await userByToken((req.headers.authorization || '').slice(7));
  if (req.body.finish === true) {                            // درس بدون آزمون: با رسیدن به آخرین مرحله
    if (quiz.length) return res.status(400).json({ error: 'این درس آزمون دارد.' });
    if (u) { await User.updateOne({ _id: u._id }, { $addToSet: { done: l.slug } }); touch(u); await u.save(); }
    return res.json({ ok: true, done: !!u });
  }
  const r = quizLib.checkAnswer(quiz, req.body.q, req.body.option, l.slug);
  if (!r) return res.status(400).json({ error: 'ورودی نامعتبر' });
  let done = false;
  if (r.ok && u) {
    const upd = await User.findOneAndUpdate({ _id: u._id }, { $addToSet: { ['quizOk.' + l.slug]: req.body.q } }, { new: true });   // اتمیک
    const got = new Set(((upd && upd.quizOk) || {})[l.slug] || []);
    if (quiz.every((_, i) => got.has(i))) { await User.updateOne({ _id: u._id }, { $addToSet: { done: l.slug } }); done = true; }
    touch(u); await u.save();
  }
  res.json({ ok: r.ok, why: r.why, done });
});
app.post('/api/score', auth, async (req, res) => {
  const { slug, stars, cmds, pen } = req.body, n = Number(stars);
  if (typeof slug !== 'string' || !(n >= 1 && n <= 3)) return res.status(400).json({ error: 'امتیاز نامعتبر' });
  const sc = await Scenario.findOne({ slug });
  if (!sc) return res.status(400).json({ error: 'امتیاز نامعتبر' });
  // بازبینی دستورها: اگر کاربر دستورهای مراحل را بفرستد، خود سرور درستی‌شان را می‌سنجد و سقف امتیاز را تعیین می‌کند
  let cap = 3;
  if (Array.isArray(cmds)) {
    const steps = sc.steps || [];
    if (cmds.length !== steps.length) return res.status(400).json({ error: 'فهرست دستورها با مراحل ماموریت نمی‌خواند' });
    for (let i = 0; i < steps.length; i++) if (!stepOk(steps[i], String(cmds[i] || '').trim()).ok) return res.status(400).json({ error: 'دستوری با هدف مرحله نمی‌خواند' });
    const p = Number.isInteger(pen) && pen >= 0 ? pen : 0;
    cap = Math.min(3, starsOf(p));          // سقف از روی اشتباه/راهنمای اعلام‌شده؛ بیشتر از آن قابل ادعا نیست
  }
  const final = Math.min(n, cap);
  await User.updateOne({ _id: req.user._id }, { $max: { ['stars.' + slug]: final } });   // اتمیک، و فقط بهترین نتیجه می‌ماند
  touch(req.user); await req.user.save(); res.json({ ok: true, stars: final });
});
app.get('/api/leaderboard', async (_, res) => {
  const us = await User.find({}, 'username stars');
  res.json(us.map(u => ({ username: u.username, total: Object.values(u.stars).reduce((a, b) => a + b, 0), missions: Object.keys(u.stars).length }))
    .filter(u => u.total).sort((a, b) => b.total - a.total).slice(0, 20));
});

// ---- بازخورد کاربران ----
app.post('/api/feedback', limit(8, 15 * 60e3), async (req, res) => {
  const { kind, ref, text } = req.body;
  if (!['lesson', 'mission', 'question', 'other'].includes(kind) || typeof text !== 'string' || text.trim().length < 3 || text.length > 600)
    return res.status(400).json({ error: 'متن بازخورد باید ۳ تا ۶۰۰ نویسه باشد.' });
  const tk = (req.headers.authorization || '').slice(7), u = await userByToken(tk);
  await Feedback.create({ kind, ref: String(ref || '').slice(0, 120), text: text.trim(), user: u ? u.username : '' });
  res.json({ ok: true });
});

// ---- سرفصل‌های دوره (قابل ویرایش از پنل مدیریت؛ در نبود آن، نسخه‌ی پیش‌فرض سایت نشان داده می‌شود) ----
app.get('/api/syllabus', async (_, res) => { const d = await Setting.findOne({ key: 'syllabus' }); res.json({ value: d ? d.value : null }); });
// شمارش برای صفحه‌ی «درباره‌ی پروژه» (بدون افشای سؤال‌ها)
app.get('/api/counts', async (_, res) => { try { res.json({ lessons: await Lesson.countDocuments(), scenarios: await Scenario.countDocuments(), questions: await Question.countDocuments() }); } catch { res.json({}); } });
const SYL_ST = ['full', 'part', 'none'];
async function validateSyllabus(v) {
  if (!Array.isArray(v) || !v.length || v.length > 30) return 'سرفصل‌ها باید آرایه‌ای از ۱ تا ۳۰ بخش باشد.';
  const ls = new Set(), ms = new Set();
  for (const m of v) {
    if (!m || typeof m.t !== 'string' || !m.t.trim() || m.t.length > 80 || !Array.isArray(m.items) || !m.items.length || m.items.length > 30) return 'هر بخش به عنوان (t) و فهرست items نیاز دارد.';
    for (const i of m.items) {
      if (!i || typeof i.n !== 'string' || !i.n.trim() || i.n.length > 120 || !SYL_ST.includes(i.s)) return `موضوع «${i && i.n}»: n یا s (full، part یا none) نامعتبر است.`;
      for (const k of ['l', 'm']) if (i[k] !== undefined && (!Array.isArray(i[k]) || i[k].some(x => typeof x !== 'string'))) return `موضوع «${i.n}»: ${k} باید آرایه‌ای از اسلاگ‌ها باشد.`;
      (i.l || []).forEach(x => ls.add(x)); (i.m || []).forEach(x => ms.add(x));
    }
  }
  const [dl, dm] = await Promise.all([Lesson.find({ slug: { $in: [...ls] } }, 'slug'), Scenario.find({ slug: { $in: [...ms] } }, 'slug')]);
  const missL = [...ls].filter(x => !dl.some(d => d.slug === x)), missM = [...ms].filter(x => !dm.some(d => d.slug === x));
  return missL.length || missM.length ? 'اسلاگ ناموجود: ' + [...missL.map(x => 'درس ' + x), ...missM.map(x => 'ماموریت ' + x)].join('، ') : null;
}

// ---- پنل مدیریت (فقط ADMIN_USER) ----
app.use('/api/admin', auth, (req, res, next) => isAdmin(req.user) ? next() : res.status(403).json({ error: 'دسترسی مدیر لازم است.' }));
app.get('/api/admin/questions', async (_, res) => res.json(await Question.find().sort('-_id')));
app.post('/api/admin/questions', async (req, res) => {
  const { topic, q, options, answer, why = '' } = req.body;
  if (!topic || !q || !Array.isArray(options) || options.length < 2 || !(answer >= 0 && answer < options.length))
    return res.status(400).json({ error: 'سؤال ناقص است: موضوع، متن، حداقل دو گزینه و پاسخ درست لازم است.' });
  res.json(await Question.create({ topic, q, options, answer, why, track: EXAM_TRACKS.includes(req.body.track) ? req.body.track : undefined }));
});
app.delete('/api/admin/questions/:id', async (req, res) => { await Question.deleteOne({ _id: req.params.id }).catch(() => {}); res.json({ ok: true }); });

app.get('/api/admin/feedback', async (_, res) => res.json(await Feedback.find().sort('-createdAt').limit(100)));
app.delete('/api/admin/feedback/:id', async (req, res) => { await Feedback.deleteOne({ _id: req.params.id }).catch(() => {}); res.json({ ok: true }); });
async function computeStats() {
  const [qs, ms, us] = await Promise.all([Question.find({ asked: { $gte: 3 } }), Scenario.find({}, 'slug title icon'), User.find({}, 'stars')]);
  const hard = qs.map(q => ({ q: q.q, topic: q.topic, asked: q.asked, rate: Math.round(q.wrongCount / q.asked * 100) })).sort((a, b) => b.rate - a.rate).slice(0, 10);
  const missions = ms.map(m => {
    const v = us.map(u => (u.stars || {})[m.slug]).filter(Boolean);
    return { title: m.title, icon: m.icon, finished: v.length, avg: v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : 0 };
  }).sort((a, b) => a.finished - b.finished);
  return { users: us.length, hard, missions };
}
app.get('/api/admin/stats', async (_, res) => res.json(await computeStats()));

// خلاصه‌ی هفتگی: پیش‌نمایش و ارسال دستی از پنل مدیریت، و ارسال خودکار هفتگی در صورت تنظیم SMTP
async function makeDigest() {
  const last = await Setting.findOne({ key: 'digestLast' });
  const since = last ? new Date(last.value) : new Date(Date.now() - 7 * 864e5);
  const [fb, st] = await Promise.all([Feedback.find({ createdAt: { $gt: since } }).sort('-createdAt').limit(50), computeStats()]);
  return digestLib.buildDigest({ since, feedback: fb.map(f => f.toObject()), hard: st.hard, missions: st.missions, users: st.users });
}
const markDigestSent = () => Setting.findOneAndUpdate({ key: 'digestLast' }, { $set: { value: new Date().toISOString() } }, { upsert: true });
app.post('/api/admin/digest', async (req, res) => {
  const d = await makeDigest();
  let sent = false, error;
  if (req.body.send) {
    if (!mail.configured()) return res.status(400).json({ error: 'ایمیل تنظیم نشده است (SMTP_URL و DIGEST_TO).' });
    try { await mail.send(d.subject, d.text); await markDigestSent(); sent = true; } catch (e) { error = e.message; }
  }
  res.json({ subject: d.subject, text: d.text, configured: mail.configured(), sent, error });
});


app.get('/api/admin/syllabus', async (_, res) => { const d = await Setting.findOne({ key: 'syllabus' }); res.json({ value: d ? d.value : null }); });
app.put('/api/admin/syllabus', async (req, res) => {
  const err = await validateSyllabus(req.body.value);
  if (err) return res.status(400).json({ error: err });
  const clean = req.body.value.map(m => ({ t: m.t.trim(), icon: typeof m.icon === 'string' ? m.icon.slice(0, 8) : '', items: m.items.map(i => ({ n: i.n.trim(), s: i.s, l: i.l || [], m: i.m || [] })) }));
  await Setting.findOneAndUpdate({ key: 'syllabus' }, { $set: { value: clean } }, { upsert: true });
  res.json({ ok: true });
});
app.delete('/api/admin/syllabus', async (_, res) => { await Setting.deleteOne({ key: 'syllabus' }); res.json({ ok: true }); });

const KIND = { lessons: Lesson, scenarios: Scenario };
app.use('/api/admin/:kind(lessons|scenarios)', (req, _, next) => { req.M = KIND[req.params.kind]; next(); });
app.get('/api/admin/:kind(lessons|scenarios)', async (req, res) => res.json(await req.M.find({}, 'order slug title').sort('order')));
app.get('/api/admin/:kind(lessons|scenarios)/:slug', async (req, res) => {
  const d = await req.M.findOne({ slug: req.params.slug }, '-_id -__v');
  d ? res.json(d) : res.status(404).json({ error: 'پیدا نشد' });
});
// اعتبارسنجی ساختار درس و ماموریت هنگام ذخیره‌ی مدیر: یک اشتباه در JSON نباید صفحه‌ی عمومی را خراب کند
function validateContent(kind, b) {
  const nodes = kind === 'lessons' ? b.scene && b.scene.nodes : b.nodes, links = kind === 'lessons' ? b.scene && b.scene.links : b.links;
  if (!Array.isArray(nodes) || !nodes.length || !Array.isArray(links)) return 'نقشه ناقص است: nodes و links لازم است.';
  const ids = nodes.map(n => n && n.id);
  if (ids.some(i => typeof i !== 'string') || new Set(ids).size !== ids.length) return 'شناسه‌ی دستگاه‌ها (id) باید رشته و یکتا باشد.';
  if (nodes.some(n => typeof n.x !== 'number' || typeof n.y !== 'number')) return 'هر دستگاه به مختصات عددی x و y نیاز دارد.';
  const has = i => ids.includes(i), L = new Set();
  for (const l of links) { if (!Array.isArray(l) || l.length !== 2 || !l.every(has)) return `سیم نامعتبر: ${JSON.stringify(l)} (دستگاه ناموجود)`; L.add(l.join('|')); }
  const linkErr = (arr, what) => { for (const l of arr || []) if (!Array.isArray(l) || !L.has(l.join('|'))) return `${what}: سیم تعریف‌نشده ${JSON.stringify(l)} (ترتیب دو سر باید مثل links باشد)`; return null; };
  if (kind === 'lessons') {
    for (const [i, st] of b.steps.entries()) for (const h of (st && st.hop) || []) if (!has(h)) return `مرحله ${i + 1}: hop ناموجود «${h}»`;
    for (const q of b.quiz || []) if (!q || !Array.isArray(q.options) || !(q.answer >= 0 && q.answer < q.options.length)) return 'پاسخ آزمون کوتاه نامعتبر است.';
    return null;
  }
  if (!b.start || !Array.isArray(b.start.nodes) || !Array.isArray(b.start.links)) return 'start باید nodes و links داشته باشد.';
  let e = linkErr(b.start.links, 'start') || linkErr(b.bad, 'bad') || linkErr(b.threat, 'threat') || linkErr((b.labels || []).map(x => x && x.link), 'labels');
  if (e) return e;
  if (b.start.nodes.some(n => !has(n))) return 'start: دستگاه ناموجود';
  for (const [i, st] of b.steps.entries()) {
    const w = `مرحله ${i + 1}`;
    if (!st || typeof st.hint !== 'string' || typeof st.expect !== 'string') return `${w}: hint و expect لازم است.`;
    if (!st.win || !Array.isArray(st.win.nodes) || !Array.isArray(st.win.links)) return `${w}: win باید nodes و links داشته باشد (خالی هم مجاز است).`;
    const off = st.win.off || {};
    if ([...st.win.nodes, ...(off.nodes || [])].some(n => !has(n))) return `${w}: win دستگاه ناموجود`;
    e = linkErr(st.win.links, w + ' win') || linkErr(off.links, w + ' win.off'); if (e) return e;
    try { if (!new RegExp(st.expect, 'i').test(st.hint)) return `${w}: الگوی expect دستور راهنما (hint) را نمی‌پذیرد`; (st.wrong || []).forEach(x => new RegExp(x.re)); } catch { return `${w}: regex نامعتبر`; }
  }
  return null;
}
app.put('/api/admin/:kind(lessons|scenarios)/:slug', async (req, res) => {
  if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(req.params.slug) || ['lab', 'login', 'board', 'exam', 'admin', 'profile', 'cert', 'about'].includes(req.params.slug))
    return res.status(400).json({ error: 'اسلاگ فقط حروف کوچک انگلیسی، عدد و خط تیره (حداکثر ۶۰ نویسه) و نباید نام رزروشده باشد.' });
  const body = { ...req.body, slug: req.params.slug }; delete body._id; delete body.__v;
  if (!body.title || !Array.isArray(body.steps) || !body.steps.length) return res.status(400).json({ error: 'عنوان و حداقل یک مرحله لازم است.' });
  try { body.steps.forEach(s => { if (s.expect) new RegExp(s.expect); (s.wrong || []).forEach(w => new RegExp(w.re)); }); }
  catch (e) { return res.status(400).json({ error: 'الگوی regex نامعتبر: ' + e.message }); }
  const ve = validateContent(req.params.kind, body);
  if (ve) return res.status(400).json({ error: ve });
  await req.M.findOneAndUpdate({ slug: req.params.slug }, { $set: body }, { upsert: true });
  res.json({ ok: true });
});
app.delete('/api/admin/:kind(lessons|scenarios)/:slug', async (req, res) => { await req.M.deleteOne({ slug: req.params.slug }); res.json({ ok: true }); });

// ---- آزمون ----
app.get('/api/exam', async (req, res) =>
  res.json(await Question.aggregate([{ $match: EXAM_TRACKS.includes(req.query.track) ? { track: req.query.track } : { track: { $nin: EXAM_TRACKS } } }, { $sample: { size: 10 } }, { $project: { answer: 0, why: 0 } }])));
app.get('/api/exam/review', auth, async (req, res) => {
  try {
    const ids = (req.user.wrong || []).map(i => new mongoose.Types.ObjectId(i));
    res.json(ids.length ? await Question.aggregate([{ $match: { _id: { $in: ids } } }, { $sample: { size: 10 } }, { $project: { answer: 0, why: 0 } }]) : []);
  } catch { res.json([]); }
});
app.post('/api/exam/grade', limit(40, 15 * 60e3), async (req, res) => {
  try {
    const { ids = [], answers = {} } = req.body;
    if (!Array.isArray(ids) || ids.length > 20 || ids.some(i => typeof i !== 'string') || typeof answers !== 'object' || answers === null) return res.status(400).json({ error: 'آزمون نامعتبر' });
    const qs = await Question.find({ _id: { $in: ids } });
    if (!qs.length) return res.status(400).json({ error: 'آزمون نامعتبر' });
    const topics = {};
    const review = qs.map(q => {
      const yours = answers[q._id] ?? null, ok = yours === q.answer;
      const t = topics[q.topic] ||= { topic: q.topic, ok: 0, total: 0 };
      t.total++; if (ok) t.ok++;
      return { id: String(q._id), q: q.q, options: q.options, yours, answer: q.answer, why: q.why, ok };
    });
    const correct = review.filter(r => r.ok).length, pct = Math.round(correct / qs.length * 100);
    const tk = (req.headers.authorization || '').slice(7), u = await userByToken(tk);
    if (u) {
      // همه‌ی به‌روزرسانی‌ها اتمیک‌اند تا دو آزمون همزمان نتیجه‌ی هم را گم نکنند
      if (!req.body.review) {
        const p = EXAM_TRACKS.includes(req.body.track) ? 'exam.' + req.body.track : 'exam';
        const upd = { $max: { [p + '.best']: pct }, $inc: { [p + '.attempts']: 1 } };
        if (p === 'exam') upd.$set = { 'exam.last': pct };
        await User.updateOne({ _id: u._id }, upd);
      }
      const good = review.filter(r => r.ok).map(r => r.id), bad = review.filter(r => !r.ok).map(r => r.id);   // فهرست مرور اشتباه‌ها
      if (good.length) await User.updateOne({ _id: u._id }, { $pull: { wrong: { $in: good } } });
      if (bad.length) await User.updateOne({ _id: u._id }, { $addToSet: { wrong: { $each: bad } } });
      touch(u); await u.save();
    }
    Question.bulkWrite(review.map(r => ({ updateOne: { filter: { _id: r.id }, update: { $inc: { asked: 1, wrongCount: r.ok ? 0 : 1 } } } }))).catch(() => {});
    res.json({ mode: req.body.review ? 'review' : 'exam', track: EXAM_TRACKS.includes(req.body.track) ? req.body.track : 'core', pct, correct, total: qs.length, pass: pct >= 70, topics: Object.values(topics), review, saved: !!u });
  } catch (e) {
    if (e.name === 'CastError') return res.status(400).json({ error: 'آزمون نامعتبر' });
    throw e;
  }
});

// خطاهای پیش‌بینی‌نشده: پاسخ JSON تمیز، بدون افشای stack
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const bad = err.type === 'entity.parse.failed' || err.type === 'entity.too.large';
  if (!bad) console.error(err);
  res.status(bad ? (err.status || 400) : 500).json({ error: bad ? 'درخواست نامعتبر' : 'خطای سرور' });
});

const URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mikrotik_academy';
mongoose.connect(URI).then(async () => {
  await require('./seed')();
  const qd = require('./content/questions/questions');
  await Question.collection.bulkWrite(qd.map(x => ({ updateOne: { filter: { q: x.q }, update: { $setOnInsert: x }, upsert: true } })));
  await Scenario.collection.bulkWrite(require('./content/scenarios/scenarios').concat(require('./content/scenarios/scenarios2'), require('./content/scenarios/scenarios3'), require('./content/scenarios/scenarios4'), require('./content/scenarios/scenarios5'), require('./content/scenarios/scenarios6'), require('./content/scenarios/scenarios7'), require('./content/scenarios/scenarios8'), require('./content/scenarios/scenarios9'), require('./content/scenarios/scenarios10'), require('./content/scenarios/scenarios11'), require('./content/scenarios/scenarios12'), require('./content/scenarios/scenarios13'), require('./content/scenarios/scenarios14'), require('./content/scenarios/scenarios15'), require('./content/scenarios/scenarios16'), require('./content/scenarios/scenarios17'), require('./content/scenarios/scenarios18'), require('./content/scenarios/scenarios19'), require('./content/scenarios/scenarios20'), require('./content/scenarios/scenarios21'), require('./content/scenarios/scenarios22'), require('./content/scenarios/scenarios23'), require('./content/scenarios/scenarios24'), require('./content/scenarios/scenarios25'), require('./content/scenarios/scenarios26'), require('./content/scenarios/scenarios27'), require('./content/scenarios/scenarios28'), require('./content/scenarios/scenarios29'), require('./content/scenarios/scenarios30'), require('./content/scenarios/scenarios31'), require('./content/scenarios/scenarios32'), require('./content/scenarios/scenarios33'), require('./content/scenarios/scenarios34'), require('./content/scenarios/scenarios35'), require('./content/scenarios/scenarios36'), require('./content/scenarios/scenarios37')).map(x => ({ updateOne: { filter: { slug: x.slug }, update: { $setOnInsert: x }, upsert: true } })));
  if (mail.configured()) {                       // ارسال خودکار خلاصه‌ی هفتگی؛ اولین اجرا فقط نقطه‌ی شروع را ثبت می‌کند
    const tick = async () => {
      try {
        const last = await Setting.findOne({ key: 'digestLast' });
        if (!last) return void await markDigestSent();
        if (Date.now() - new Date(last.value) < 7 * 864e5) return;
        const d = await makeDigest(); await mail.send(d.subject, d.text); await markDigestSent();
      } catch (e) { console.error('digest:', e.message); }
    };
    setTimeout(tick, 60e3).unref(); setInterval(tick, 6 * 3600e3).unref();
  }
  app.listen(process.env.PORT || 3000, () => console.log('http://localhost:3000'));
}).catch(e => { console.error('خطا در راه‌اندازی:', e); process.exit(1); });
