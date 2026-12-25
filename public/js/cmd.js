// منطق مشترک تشخیص دستور آزمایشگاه — هم در مرورگر و هم در سرور استفاده می‌شود (بدون DOM)
// تطابق مستقل از ترتیب پارامترها: مسیر دستور باید یکی باشد و همه‌ی پارامترهای راهنما در دستور کاربر باشند
const cmdToks = s => (String(s || '').replace(/^\s*\//, '').match(/[^\s=]+="[^"]*"|"[^"]*"|\S+/g) || []).map(t => t.toLowerCase());
function sameCmd(v, hint) {
  const a = cmdToks(v), b = cmdToks(hint);
  const path = t => { const p = []; for (const x of t) { if (x.includes('=')) break; p.push(x); } return p.join(' '); };
  return path(a) === path(b) && b.every(x => a.includes(x));
}
// آیا این دستور برای این مرحله درست است؟ (اولویت با «اشتباه رایج» است)
function stepOk(step, v) {
  const hit = (step.wrong || []).find(x => new RegExp(x.re, 'i').test(v));
  if (hit) return { ok: false, wrong: hit };
  return { ok: new RegExp(step.expect, 'i').test(v) || sameCmd(v, step.hint), wrong: null };
}
// امتیاز نهایی از روی تعداد اشتباه/راهنما
const starsOf = pen => (pen <= 0 ? 3 : pen <= 3 ? 2 : 1);
if (typeof module !== 'undefined' && module.exports) module.exports = { cmdToks, sameCmd, stepOk, starsOf };
