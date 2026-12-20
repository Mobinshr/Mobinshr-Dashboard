# Mobinshr Project Control Center

داشبورد مرکزی برای پایش نه پروژهٔ عمومی GitHub:

- HTML Runner
- HTML Editor
- Scanner
- File Manager
- Numora
- Qandil Weather
- Qandil-W (Windows)
- Grand Conquest
- Swift Share (Android و Windows)

## امکانات

- نمایش آخرین نسخه منتشرشده و وضعیت انتشار آزمایشی
- نمایش آخرین اجرای Quality Gate
- نمایش آخرین اجرای فرایند ساخت خروجی (APK یا بستهٔ اندروید و ویندوز)
- جست‌وجو و فیلتر پروژه‌ها
- پوسته روشن و تاریک
- رابط فارسی و واکنش‌گرا برای موبایل و دسکتاپ
- جمع‌آوری زمان‌بندی‌شدهٔ وضعیت مخازن با GitHub Actions و ارائهٔ snapshot محلی

## راه‌اندازی GitHub Pages

1. وارد **Settings → Pages** مخزن شوید.
2. در بخش **Build and deployment**، مقدار **Source** را روی **GitHub Actions** قرار دهید.
3. فایل‌های مخزن روی شاخه `main` قرار دارند؛ با هر push، workflow انتشار اجرا می‌شود.
4. آدرس سایت پس از انتشار:
   `https://mobinshr.github.io/Mobinshr-Dashboard/`

## به‌روزرسانی داده‌ها

GitHub Actions هر 30 دقیقه یک snapshot مرکزی از نه مخزن تولید می‌کند. وضعیت Quality Gate و ساخت فقط از اجراهای متناظر با SHA فعلی شاخهٔ main محاسبه می‌شود؛ اگر اجرای متناظر وجود نداشته باشد، وضعیت آن بررسی «نامشخص» و دادهٔ پروژه «ناقص» نمایش داده می‌شود، نه اینکه موفقیت قبلی به کامیت جدید نسبت داده شود. آخرین نسخهٔ پایدار از GitHub Releases خوانده می‌شود.

مرورگر فقط فایل status.json را از همان GitHub Pages می‌خواند؛ بنابراین بازدیدکنندگان و فشردن دکمهٔ «به‌روزرسانی» درخواست جداگانه‌ای به API هر مخزن ارسال نمی‌کنند. اگر یک پروژه Release یا اجرای CI متناظر داشته باشد اما یکی از بررسی‌ها برای SHA فعلی موجود نباشد، snapshot با وضعیت ناقص و بررسی نامشخص منتشر می‌شود. اگر هیچ دادهٔ قابل‌استفاده‌ای از CI یا Release یک پروژه دریافت نشود، انتشار snapshot جدید متوقف می‌شود تا آخرین snapshot سالم روی سایت باقی بماند.

## فایل‌ها

- `index.html`: ساختار صفحه
- `styles.css`: ظاهر و طراحی واکنش‌گرا
- `app.js`: بارگیری snapshot و منطق فیلتر و نمایش
- `dashboard-logic.js`: تطبیق اجرای CI با SHA اصلی و ساخت دادهٔ وضعیت
- `scripts/refresh-dashboard-data.cjs`: جمع‌آوری وضعیت مخازن با GitHub Actions
- `status.json`: snapshot آخرین وضعیت منتشرشده
- `.github/workflows/deploy.yml`: بررسی JavaScript و انتشار خودکار GitHub Pages

## پایش خطا و آزمون دستگاه واقعی

- [وضعیت گزارش‌گیری خطا و عملکرد](docs/MONITORING_SETUP.md)
- [ماتریس آزمون دستگاه واقعی برای نه پروژه](docs/DEVICE_TEST_MATRIX.md)

یکپارچه‌سازی Sentry از هفت پروژه حذف شده است؛ بنابراین هیچ Secret با نام SENTRY_DSN موردنیاز نیست و گزارش فنی به سرویس ابری ارسال نمی‌شود. گزارش خطای قندیل همچنان به‌صورت محلی روی گوشی ذخیره می‌شود.
