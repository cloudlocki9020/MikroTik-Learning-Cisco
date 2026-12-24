// منطق خالص آزمون کوتاه درس‌ها (بدون وابستگی به دیتابیس تا بتوان آن را مستقل آزمود)
// پاسخ درست هرگز به مرورگر نمی‌رود؛ تصحیح فقط سمت سرور انجام می‌شود.
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

// ترتیب نمایش گزینه‌ها: گزینه‌ی درست در جایگاهی قطعی (بر پایه‌ی slug و شماره‌ی سؤال) قرار می‌گیرد
// تا پاسخ همیشه گزینه‌ی اول یا دوم نباشد. ord[شماره‌ی نمایش‌داده‌شده] = شماره‌ی اصلی گزینه
exports.order = (slug, qi, q) => {
  const n = q.options.length, t = hash(slug + ':' + qi) % n;
  const others = q.options.map((_, i) => i).filter(i => i !== q.answer);
  const ord = []; let k = 0;
  for (let pos = 0; pos < n; pos++) ord.push(pos === t ? q.answer : others[k++]);
  return ord;
};
exports.stripQuiz = lesson => {
  const o = typeof lesson.toObject === 'function' ? lesson.toObject() : JSON.parse(JSON.stringify(lesson));
  o.quiz = (o.quiz || []).map((q, qi) => ({ q: q.q, options: exports.order(o.slug, qi, q).map(i => q.options[i]) }));
  return o;
};
exports.checkAnswer = (quiz, qi, oi, slug) => {
  if (!Number.isInteger(qi) || !Number.isInteger(oi) || !Array.isArray(quiz) || !quiz[qi]) return null;
  const ok = exports.order(slug, qi, quiz[qi])[oi] === quiz[qi].answer;
  return { ok, why: ok ? quiz[qi].why : undefined };
};
