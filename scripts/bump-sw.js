// بالا بردن خودکار نسخه‌ی کش PWA در public/sw.js:  npm run bump
// عدد V را یکی بالا می‌برد (mk-v48 → mk-v49). با --dry فقط نشان می‌دهد.
const fs = require('fs'), path = require('path');
const f = path.join(__dirname, '..', 'public', 'sw.js');
const src = fs.readFileSync(f, 'utf8');
const m = /const V = 'mk-v(\d+)';/.exec(src);
if (!m) { console.error('نسخه‌ی کش در public/sw.js پیدا نشد'); process.exit(1); }
const next = Number(m[1]) + 1;
if (process.argv.includes('--dry')) { console.log(`فعلی: mk-v${m[1]} → بعدی: mk-v${next}`); process.exit(0); }
fs.writeFileSync(f, src.replace(m[0], `const V = 'mk-v${next}';`));
console.log(`کش PWA به mk-v${next} بالا رفت`);
