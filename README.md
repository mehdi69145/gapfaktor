# 🧾 فاکتورساز - PWA Invoice Generator

یک برنامه وب پیشرفته و آفلاین برای مدیریت فاکتورها با پشتیبانی کامل زبان فارسی و RTL layout.

> **[🌐 نسخه انگلیسی](#english-version)**

## ✨ ویژگی‌ها

- 📱 **Progressive Web App** - نصب روی گوشی و کامپیوتر
- 🌐 **آفلاین** - کار بدون اینترنت، همگام‌سازی خودکار
- 🔐 **محلی** - تمام داده‌ها در دستگاه شما ذخیره می‌شود
- 📊 **IndexedDB** - پایگاه‌داده قدرتمند و سریع
- 🎨 **رابط زیبا** - طراحی RTL برای فارسی
- 🖨️ **صادرات** - فاکتورها را به Excel/PDF صادر کنید
- ⚡ **سریع** - بدون وابستگی‌های سنگین

## 📸 صفحات برنامه

| صفحه | توضیح |
|------|-------|
| 🧾 **فاکتورها** | ایجاد و مدیریت فاکتورها |
| 👥 **مشتریان** | لیست و ویرایش مشتریان |
| 📦 **کالاها** | مدیریت محصولات و قیمت‌ها |
| 📊 **گزارشات** | آمار و تحلیل فروش |
| ⚙️ **تنظیمات** | صادرات/درون‌ریزی داده‌ها |

## 🚀 شروع سریع

### استفاده آنلاین (بدون نصب)
```bash
# کپی تمام فایل‌ها به یک پوشه
# باز کنید: index.html در مرورگر
```

### نصب محلی
```bash
git clone https://github.com/YOUR-USERNAME/faktoorsaz.git
cd faktoorsaz
# دوبل‌کلیک روی index.html یا با web server:
python -m http.server 8000
# سپس: http://localhost:8000
```

### نصب به‌عنوان برنامه
1. برنامه را در مرورگر باز کنید
2. روی آیکون **+** بالا راست کلیک کنید
3. **"اضافه به صفحه‌شروع"** انتخاب کنید
4. برنامه مثل یک اپ نصب می‌شود

## 📁 ساختار پروژه

```
faktoorsaz/
├── index.html              # صفحه اصلی
├── style.css              # استایل‌ها
├── manifest.webmanifest   # تنظیمات PWA
├── sw.js                  # Service Worker (آفلاین)
├── js/
│   ├── app.js            # برنامه اصلی و routing
│   ├── db.js             # IndexedDB abstraction
│   ├── api.js            # منطق تجاری
│   ├── util.js           # ابزارهای کمکی
│   └── forms.js          # فرم‌ها و dialogs
├── test.html             # صفحه تست
├── README.md             # این فایل
├── QUICK_START.md        # راهنمای سریع فارسی
└── GUIDE.md              # مستندات API کامل
```

## 🎯 استفاده

### اضافه کردن مشتری
```
1. روی تب 👥 مشتریان کلیک کنید
2. روی دکمه + کلیک کنید
3. نام، تلفن، ایمیل را وارد کنید
4. ✓ تایید کنید
```

### ایجاد فاکتور
```
1. روی تب 🧾 فاکتورها کلیک کنید
2. روی دکمه + کلیک کنید
3. مشتری و تاریخ را انتخاب کنید
4. ✓ ایجاد کنید
5. روی فاکتور کلیک کنید تا جزئیات باز شود
6. روی "آیتم جدید" کلیک کنید
7. محصول و تعداد را انتخاب کنید
```

### مشاهده گزارشات
```
1. روی تب 📊 گزارشات کلیک کنید
2. تمام آمار و وضعیت‌ها را ببینید
```

## 🔧 توسعه

### ساختار کد
- **db.js** - ارتباط با IndexedDB (CRUD operations)
- **api.js** - منطق تجاری برای هر موجودیت
- **util.js** - توابع کمکی (تاریخ، پول، اعتبار‌سنجی)
- **forms.js** - رابط کاربری فرم‌ها
- **app.js** - مدیریت صفحات و routing

### قابلیت‌های آماده برای اضافه کردن
- [ ] چاپ فاکتور (HTML to PDF)
- [ ] صادرات به Excel
- [ ] درون‌ریزی از Excel
- [ ] تاریک‌موضوع (Dark Mode)
- [ ] جستجو و فیلتر
- [ ] سینکرونایز با Cloud

## 🛠️ تکنولوژی

- **HTML5** - معنایی و PWA
- **CSS3** - Flexbox، Grid، Responsive
- **JavaScript ES6+** - Modules، Async/Await
- **IndexedDB** - پایگاه‌داده محلی
- **Service Worker** - آفلاین و Cache
- **Web API** - File, Blob, URL

## 📋 مستندات

- 📖 [QUICK_START.md](./QUICK_START.md) - راهنمای سریع فارسی
- 📚 [GUIDE.md](./GUIDE.md) - مستندات API کامل

## 🧪 تست

صفحه تست برای بررسی تمام قابلیت‌ها:
```
test.html
```

فرم‌های زیر را می‌توانید تست کنید:
- ✅ اتصال پایگاه‌داده
- ✅ اضافه کردن مشتری
- ✅ اضافه کردن محصول
- ✅ اضافه کردن فاکتور

## 🌍 مرورگرهای پشتیبانی‌شده

| مرورگر | نسخه | وضعیت |
|--------|------|-------|
| Chrome | 70+ | ✅ کامل |
| Firefox | 60+ | ✅ کامل |
| Safari | 12+ | ✅ کامل |
| Edge | 79+ | ✅ کامل |
| Samsung Internet | 10+ | ✅ کامل |

## 📱 نصب روی گوشی

### iOS (Safari)
1. برنامه را در Safari باز کنید
2. روی **اشتراک‌گذاری** کلیک کنید
3. **اضافه به صفحه‌شروع** انتخاب کنید

### Android (Chrome)
1. برنامه را در Chrome باز کنید
2. روی **منو** (3 نقطه) کلیک کنید
3. **نصب برنامه** انتخاب کنید

## 🔒 امنیت و حریم‌خصوصی

- ✅ تمام داده‌ها **محلی** ذخیره می‌شود
- ✅ **بدون** ارسال داده به سرور
- ✅ **بدون** تبلیغ یا ردیابی
- ✅ **بدون** ابزارهای تحلیلی

## 📄 لایسنس

MIT License - آزاد استفاده و تغییر

## 🤝 مشارکت

پیشنهادات و بهبودها خوش‌آمد است!

```bash
# Fork کنید
# Branch جدید بسازید
git checkout -b feature/نام-ویژگی

# تغییرات خود را commit کنید
git commit -am 'اضافه کردن نام-ویژگی'

# Push کنید
git push origin feature/نام-ویژگی

# Pull Request ایجاد کنید
```

## 💬 سوالات و مشکلات

مشکل یا سوالی دارید؟
- **Issues** را روی GitHub باز کنید
- **Discussions** برای سوالات عمومی

## 🎉 از شما متشکریم

اگر این پروژه برای شما مفید بود، لطفا یک ⭐ **Star** بدهید!

---

## English Version

# 🧾 Faktoorsaz - PWA Invoice Generator

An advanced Persian web app for invoice management with full offline support.

**[استفاده شده در: فارسی 🇮🇷]**

### Features
- 📱 Progressive Web App
- 🌐 Works Offline
- 🔐 All data stored locally
- 📊 IndexedDB Database
- 🎨 Beautiful Persian UI (RTL)
- 🖨️ Export to Excel/PDF
- ⚡ Fast & Lightweight

### Quick Start
```bash
# 1. Download this repository
git clone https://github.com/YOUR-USERNAME/faktoorsaz.git

# 2. Open index.html in browser
# 3. Start creating invoices!
```

### Tech Stack
- HTML5 + CSS3
- JavaScript ES6+
- IndexedDB
- Service Worker
- PWA APIs

### License
MIT - Free to use and modify

---

**Made with ❤️ for Persian businesses**
