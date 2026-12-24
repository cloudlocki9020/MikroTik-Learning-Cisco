function feedbackHTML() {
  return `<details class="fb"><summary>💬 این بخش مبهم یا اشتباه بود؟ بازخورد بدهید</summary>
  <textarea id="fb-t" maxlength="600" placeholder="چه چیزی گیج‌کننده یا نادرست بود؟ (حداکثر ۶۰۰ نویسه)"></textarea>
  <button class="btn ghost" id="fb-send">ارسال</button> <span id="fb-msg" role="status"></span></details>`;
}
async function sendFeedback(kind, ref, text) {
  const r = await fetch('/api/feedback', { method: 'POST', headers: hdr(), body: JSON.stringify({ kind, ref, text }) }).catch(() => null);
  if (r && r.ok) return true;
  return (r && (await r.json().catch(() => ({}))).error) || 'ارسال نشد؛ اتصال را بررسی کنید.';
}
function bindFeedback(kind, ref) {
  const b = document.getElementById('fb-send'); if (!b) return;
  b.onclick = async () => {
    const t = document.getElementById('fb-t'), m = document.getElementById('fb-msg');
    if (t.value.trim().length < 3) { m.textContent = 'چند کلمه بنویسید.'; return; }
    const res = await sendFeedback(kind, ref, t.value);
    m.textContent = res === true ? '✓ ممنون! بازخوردتان ثبت شد.' : res;
    if (res === true) t.value = '';
  };
}
