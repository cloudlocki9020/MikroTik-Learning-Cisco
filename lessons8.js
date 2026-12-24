const pc = (id, label, x, y) => ({ id, label, x, y, type: 'pc' });
const rt = (id, label, x, y) => ({ id, label, x, y, type: 'router' });

module.exports = [
{ order: 24, slug: 'webfig-quickset', title: 'WebFig و Quick Set', level: 'MTCNA · بخش ۲۴',
  summary: 'مدیریت روتر از مرورگر و تنظیم سریع با الگوهای آماده، همراه با احتیاط‌های لازم.',
  scene: { nodes: [pc('a', 'مرورگر', 90, 150), rt('r', 'روتر', 360, 150)], links: [['a', 'r']] },
  steps: [
    { title: 'WebFig چیست؟', text: 'WebFig رابط مدیریت تحت وب روتر است. بدون نصب برنامه، با باز کردن آدرس روتر در مرورگر وارد می‌شوید (مثلاً http://192.168.88.1). تقریباً همه‌ی کارهای Winbox را می‌توان در آن انجام داد.', say: 'بدون نصب برنامه، فقط مرورگر!', cmd: '', hop: ['a', 'r', 'a'] },
    { title: 'Quick Set', text: 'Quick Set چند الگوی آماده دارد (مثل Home AP) و تنظیمات پایه‌ی اینترنت، Wi-Fi و DHCP را یک‌جا انجام می‌دهد. برای شروع سریع مناسب است، ولی چون چند بخش را همزمان تغییر می‌دهد، روی روتر دارای تنظیمات قبلی با احتیاط استفاده شود.', say: 'یک فرم ساده، چند تنظیم پشت صحنه!', cmd: '', hop: ['a', 'r'] },
    { title: 'امنیت و احتیاط', text: 'قبل از Quick Set بکاپ بگیرید. اگر از WebFig استفاده نمی‌کنید، سرویس www را غیرفعال کنید یا فقط از شبکه‌ی داخلی در دسترس بگذارید. در WebFig هم مثل Winbox رمز قوی لازم است.', say: 'اول بکاپ، بعد Quick Set!', cmd: '/system backup save name=before-quickset\n/ip service disable www', hop: ['r', 'a'] }
  ],
  quiz: [{ q: 'قبل از استفاده از Quick Set روی روتر دارای تنظیمات چه کاری لازم است؟', options: ['بکاپ گرفتن', 'خاموش کردن اینترنت', 'عوض کردن آدرس MAC'], answer: 0, why: 'Quick Set چند تنظیم را همزمان تغییر می‌دهد و بازگشت دستی سخت است.' }] }
];
