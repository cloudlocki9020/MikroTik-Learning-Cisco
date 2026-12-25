// فرار دادن نویسه‌های HTML برای گذاشتن متن کاربر در innerHTML
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
