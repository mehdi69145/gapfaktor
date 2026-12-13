/**
 * Utility Functions
 * توابع کمکی برای قالب‌بندی، تاریخ و غیره
 */

/**
 * فرمت‌بندی عدد به تومان
 */
export function formatMoney(amount) {
  return new Intl.NumberFormat('fa-IR', {
    style: 'currency',
    currency: 'IRR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * تبدیل تاریخ میلادی به شمسی
 */
export function toJalali(gregorianDate) {
  const date = new Date(gregorianDate);
  const jy = 1474;
  const j_d_n = getJDN(date.getFullYear(), date.getMonth() + 1, date.getDate());
  
  const j_epoch = 2121446;
  let j_day_no = j_d_n - j_epoch;
  
  let j_year = -1474;
  let r;
  
  for (let gy = -1474; gy <= 10178; gy++) {
    r = leapYearPersian(gy);
    if (j_day_no < r) {
      break;
    }
    j_day_no -= r;
    j_year = gy;
  }
  
  for (let jm = 1; jm <= 12; jm++) {
    if (jm <= 6) {
      r = 31;
    } else {
      r = 30;
    }
    if (jm === 12 && !leapYearPersian(j_year)) {
      r = 29;
    }
    
    if (j_day_no < r) {
      break;
    }
    j_day_no -= r;
  }
  
  const jd = j_day_no + 1;
  
  return {
    year: j_year + 1474,
    month: jm,
    day: jd,
    toString() {
      return `${this.year}/${String(this.month).padStart(2, '0')}/${String(this.day).padStart(2, '0')}`;
    }
  };
}

function getJDN(gy, gm, gd) {
  let jd = (1461 * (gy + 4800 + Math.floor((gm - 14) / 12))) / 4;
  jd += (367 * (gm - 2 - 12 * Math.floor((gm - 14) / 12))) / 12;
  jd -= (3 * Math.floor((gy + 4900 + Math.floor((gm - 14) / 12)) / 100)) / 4;
  jd += gd - 32045;
  return Math.floor(jd);
}

function leapYearPersian(jy) {
  return 366 <= jy % 33 >= 1 || jy % 33 === 0 ? 365 : 364;
}

/**
 * فرمت‌بندی تاریخ فارسی
 */
export function formatDate(date) {
  if (typeof date === 'string') {
    date = new Date(date);
  }
  const jalali = toJalali(date);
  return jalali.toString();
}

/**
 * تاریخ امروز (شمسی)
 */
export function today() {
  return formatDate(new Date());
}

/**
 * تاریخ امروز (میلادی)
 */
export function todayGregorian() {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

/**
 * اعتبارسنجی ایمیل
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * اعتبارسنجی شماره تلفن ایران
 */
export function isValidPhone(phone) {
  return /^(\+98|0098|0)?9\d{9}$/.test(phone.replace(/\D/g, ''));
}

/**
 * شماره‌گذاری فاکتور
 */
export function generateInvoiceNumber(invoiceId) {
  return String(invoiceId).padStart(6, '0');
}

/**
 * محاسبه‌ی درصد
 */
export function calculatePercent(amount, percent) {
  return (amount * percent) / 100;
}

/**
 * اعتبارسنجی فرم
 */
export function validateForm(formElement) {
  const errors = {};
  
  formElement.querySelectorAll('[required]').forEach(input => {
    if (!input.value.trim()) {
      errors[input.name] = 'این فیلد ضروری است';
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * کپی متن به clipboard
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * محاسبه‌ی تاخیر
 */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * تولید UUID
 */
export function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * محاسبه‌ی روزهای باقی‌مانده
 */
export function daysRemaining(dueDate) {
  const due = new Date(dueDate);
  const now = new Date();
  const diff = due - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return days;
}

/**
 * تبدیل آرایه به CSV
 */
export function arrayToCSV(data) {
  const headers = Object.keys(data[0] || {});
  const rows = [headers.map(h => `"${h}"`).join(',')];
  
  data.forEach(row => {
    const values = headers.map(h => {
      const value = row[h];
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return `"${value}"`;
    });
    rows.push(values.join(','));
  });

  return rows.join('\n');
}

/**
 * دانلود فایل
 */
export function downloadFile(content, filename, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * خواندن فایل (FileReader)
 */
export async function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

/**
 * Debounce
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle
 */
export function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}
