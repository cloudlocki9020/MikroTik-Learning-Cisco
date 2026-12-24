// ساخت متن خلاصه‌ی هفتگی بازخوردها و آمار (تابع خالص، بدون دیتابیس و ایمیل؛ قابل آزمون)
const KIND = { lesson: 'درس', mission: 'ماموریت', question: 'سؤال', other: 'سایر' };
const day = d => new Date(d).toLocaleDateString('fa-IR');
const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n) + '…' : String(s));

exports.buildDigest = ({ since, feedback = [], hard = [], missions = [], users = 0 }) => {
  const L = [`خلاصه‌ی آکادمی میکروتیک از ${day(since)} تا ${day(Date.now())}`, '', `کاربران ثبت‌نام‌شده: ${users}`, ''];
  L.push(`بازخوردهای جدید: ${feedback.length}`);
  if (!feedback.length) L.push('  بازخورد جدیدی ثبت نشده است.');
  feedback.slice(0, 20).forEach(f => L.push(`  • [${KIND[f.kind] || f.kind}] ${f.ref || ''} — ${f.user || 'مهمان'}: ${cut(f.text, 200)}`));
  if (feedback.length > 20) L.push(`  … و ${feedback.length - 20} مورد دیگر (در پنل مدیریت ببینید)`);
  L.push('', 'سخت‌ترین سؤال‌ها (درصد اشتباه):');
  if (!hard.length) L.push('  هنوز داده‌ی کافی نیست.');
  hard.slice(0, 5).forEach(q => L.push(`  • ${q.rate}٪ از ${q.asked} بار — ${cut(q.q, 120)}`));
  L.push('', 'ماموریت‌هایی که کمتر تمام شده‌اند:');
  missions.slice(0, 5).forEach(m => L.push(`  • ${m.title}: ${m.finished} نفر`));
  return { subject: `آکادمی میکروتیک: ${feedback.length} بازخورد جدید`, text: L.join('\n') };
};
