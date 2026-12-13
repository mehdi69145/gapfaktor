## 📱 فاکتورساز - PWA Invoice Manager

یک برنامه‌ی وب پیشرفته (PWA) برای ساخت و مدیریت فاکتورها با قابلیت کار آفلاین.

### ✨ ویژگی‌ها

- ✅ **IndexedDB** - ذخیره‌سازی محلی کامل داده‌ها
- ✅ **Service Worker** - کار آفلاین
- ✅ **Responsive Design** - بهینه‌شده برای تمام دستگاه‌ها
- ✅ **PWA** - قابل نصب روی صفحه‌ی اصلی
- ✅ **فارسی** - رابط کاربری کاملاً فارسی
- ✅ **صادرات و درون‌ریزی** - بکاپ گیری داده‌ها

---

## 📁 ساختار پروژه

```
├── index.html              # صفحه‌ی اصلی
├── manifest.webmanifest   # تنظیمات PWA
├── style.css              # استایل‌های عمومی
├── sw.js                  # Service Worker
│
├── js/
│   ├── app.js            # برنامه‌ی اصلی و routing
│   ├── db.js             # IndexedDB abstraction
│   ├── api.js            # Business Logic Layer
│   └── util.js           # توابع کمکی
│
├── fonts/
│   ├── Vazirmatn-Regular.woff2
│   ├── Vazirmatn-Medium.woff2
│   └── Vazirmatn-Bold.woff2
│
└── icons/
    ├── icon-192.png
    └── icon-512.png
```

---

## 🗂️ ساختار دیتابیس (IndexedDB)

### Stores

#### `customers` (مشتریان)
```javascript
{
  id: auto-increment,
  name: string,
  phone: string,
  email: string,
  address: string,
  notes: string,
  createdAt: ISO Date,
  updatedAt: ISO Date
}
```

**Indexes:** `phone`, `email`

#### `products` (کالاها)
```javascript
{
  id: auto-increment,
  name: string,
  description: string,
  price: number,
  quantity: number,
  unit: string,
  createdAt: ISO Date,
  updatedAt: ISO Date
}
```

**Indexes:** `name`

#### `invoices` (فاکتورها)
```javascript
{
  id: auto-increment,
  customerId: number,
  date: YYYY-MM-DD,
  status: 'draft' | 'sent' | 'paid' | 'partial',
  notes: string,
  discount: number,
  tax: number,
  total: number,
  createdAt: ISO Date,
  updatedAt: ISO Date
}
```

**Indexes:** `customerId`, `date`, `status`

#### `invoice_items` (ردیف‌های فاکتور)
```javascript
{
  id: auto-increment,
  invoiceId: number,
  productId: number,
  description: string,
  quantity: number,
  price: number,
  createdAt: ISO Date,
  updatedAt: ISO Date
}
```

**Indexes:** `invoiceId`, `productId`

#### `settings` (تنظیمات)
```javascript
{
  key: string (primary key),
  value: any,
  updatedAt: ISO Date
}
```

---

## 🔧 راهنمای استفاده

### درون‌ریزی داده‌ها

```javascript
import * as api from './js/api.js';

// افزودن مشتری
const customerId = await api.customers.add({
  name: 'علی احمدی',
  phone: '09120000000',
  email: 'ali@example.com',
  address: 'تهران'
});

// افزودن محصول
const productId = await api.products.add({
  name: 'نوت‌بوک',
  description: 'نوت‌بوک 100 برگ',
  price: 50000,
  quantity: 10,
  unit: 'عدد'
});

// ایجاد فاکتور
const invoiceId = await api.invoices.add({
  customerId: customerId,
  date: '1405-12-13',
  status: 'draft'
});

// افزودن آیتم‌های فاکتور
await api.items.add({
  invoiceId: invoiceId,
  productId: productId,
  quantity: 2,
  price: 50000
});

// محاسبه‌ی کل فاکتور
const details = await api.calculateInvoiceTotal(invoiceId);
console.log(details.total);
```

### دریافت داده‌ها

```javascript
// دریافت تمام فاکتورها
const invoices = await api.invoices.getAll();

// دریافت یک فاکتور با جزئیات
const details = await api.getInvoiceDetails(invoiceId);

// دریافت فاکتورهای یک مشتری
const customerInvoices = await api.invoices.getByCustomer(customerId);

// دریافت آمار‌ها
const stats = await api.invoices.getStats();
```

### ویرایش و حذف

```javascript
// ویرایش مشتری
await api.customers.update(customerId, {
  phone: '09120000001'
});

// حذف محصول
await api.products.delete(productId);

// حذف فاکتور (و تمام آیتم‌های آن)
await api.invoices.delete(invoiceId);
```

### تنظیمات

```javascript
// ذخیره‌سازی تنظیمات
await api.settings.set('companyName', 'شرکت نمونه');
await api.settings.set('taxRate', 10);

// دریافت تنظیمات
const companyName = await api.settings.get('companyName');

// دریافت همه‌ی تنظیمات
const allSettings = await api.settings.getAll();
```

### صادرات و درون‌ریزی

```javascript
import * as db from './js/db.js';

// صادرات تمام داده‌ها
const backup = await db.exportData();
console.log(JSON.stringify(backup)); // ذخیره کنید

// درون‌ریزی داده‌ها
const backup = JSON.parse(backupString);
await db.importData(backup);
```

---

## 🛠️ توابع کمکی (Utilities)

```javascript
import * as util from './js/util.js';

// فرمت‌بندی پول
util.formatMoney(50000); // ۵۰٬۰۰۰ تومان

// تبدیل تاریخ
util.toJalali(new Date()); // { year, month, day, toString() }
util.formatDate('2026-12-13'); // 1405/12/13

// اعتبارسنجی
util.isValidEmail('test@example.com');
util.isValidPhone('09120000000');

// ابزارهای کمکی
util.sleep(1000); // منتظر 1 ثانیه
util.generateId(); // UUID
util.copyToClipboard('متن');
util.downloadFile(content, 'file.txt');

// Debounce و Throttle
const debouncedFunction = util.debounce(myFunction, 300);
const throttledFunction = util.throttle(myFunction, 500);
```

---

## 📊 نمودارهای اطلاعات

### Statistics API

```javascript
const stats = await api.invoices.getStats();
// {
//   total: 10,              // کل فاکتورها
//   paid: 7,                // تعداد پرداخت‌شده‌ها
//   pending: 2,             // تعداد معلق‌ها
//   partial: 1,             // تعداد جزئی‌ها
//   totalAmount: 500000,    // کل مبلغ
//   paidAmount: 350000      // کل پرداخت‌شده
// }
```

---

## 🔒 نکات امنیتی

- ✅ داده‌ها محلی ذخیره‌سازی می‌شوند (بدون ارسال به سرور)
- ✅ Service Worker تقسیم‌ها کش می‌کند
- ✅ تمام عملیات محلی است (Offline-First)
- ✅ Transactions برای تضمین سازگاری داده‌ها

---

## 🚀 بهبودهای آینده

- [ ] Export to PDF
- [ ] Export to Excel
- [ ] Background Sync
- [ ] Dark Mode
- [ ] Multi-language
- [ ] Invoice Templates
- [ ] Customer Portal
- [ ] API Backend Sync

---

## 📝 فایل‌های مهم

| فایل | توضیح |
|------|-------|
| `js/db.js` | IndexedDB abstraction و CRUD operations |
| `js/api.js` | Business logic برای هر موجودیت |
| `js/util.js` | توابع کمکی و فرمت‌بندی |
| `js/app.js` | Routing و UI rendering |
| `sw.js` | Service Worker برای caching |

---

## 💾 مثال کامل

```javascript
// 1. افزودن مشتری و محصولات
const customer = await api.customers.add({
  name: 'شرکت نمونه',
  phone: '02112345678'
});

const product = await api.products.add({
  name: 'خدمات مشاوره',
  price: 1000000,
  unit: 'ساعت'
});

// 2. ایجاد فاکتور
const invoice = await api.invoices.add({
  customerId: customer,
  date: util.todayGregorian(),
  status: 'draft'
});

// 3. افزودن آیتم‌های فاکتور
await api.items.add({
  invoiceId: invoice,
  productId: product,
  quantity: 5,
  price: 1000000
});

// 4. محاسبه کل
const total = await api.calculateInvoiceTotal(invoice);
console.log(`کل: ${util.formatMoney(total.total)}`);

// 5. بروزرسانی وضعیت
await api.invoices.update(invoice, {
  status: 'paid',
  tax: 100000
});

// 6. صادرات
const backup = await db.exportData();
util.downloadFile(
  JSON.stringify(backup, null, 2),
  'backup.json'
);
```

---

**نسخه:** 1.0  
**ساخت‌شده:** دسامبر 1405  
**زبان:** JavaScript (Module ES6+)
