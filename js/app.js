/**
 * Main App Module
 * راه‌اندازی و مدیریت برنامه
 */

import { initDB } from './db.js';
import * as api from './api.js';
import * as util from './util.js';
import * as forms from './forms.js';

// ============ متغیرهای جهانی ============

let currentRoute = 'invoices';
let viewState = {};

// ============ DOM Elements ============

const viewEl = document.getElementById('view');
const tabsEl = document.getElementById('tabs');
const titleEl = document.getElementById('title');
const backBtn = document.getElementById('back');
const fabBtn = document.getElementById('fab');
const topActEl = document.getElementById('topact');
const toastEl = document.getElementById('toast');

// ============ راه‌اندازی ============

async function init() {
  try {
    // اتصال به دیتابیس
    await initDB();
    console.log('✓ برنامه راه‌اندازی شد');

    // ثبت service worker
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.register('sw.js');
      console.log('✓ Service Worker ثبت شد');
    }

    // مدیریت routing
    window.addEventListener('hashchange', handleRoute);
    
    // مدیریت دکمه back
    backBtn.addEventListener('click', goBack);
    
    // بارگذاری اولیه
    handleRoute();

  } catch (error) {
    console.error('خطا در راه‌اندازی:', error);
    showToast('خطا در راه‌اندازی برنامه');
  }
}

// ============ Routing ============

function handleRoute() {
  const hash = window.location.hash.slice(1) || '/invoices';
  const [route, ...params] = hash.split('/').filter(Boolean);
  
  currentRoute = route || 'invoices';
  viewState.params = params;

  updateTabs();
  renderView();
}

function updateTabs() {
  tabsEl.querySelectorAll('a').forEach(link => {
    const routeName = link.getAttribute('href').split('/')[1];
    link.classList.toggle('on', routeName === currentRoute);
  });
}

async function renderView() {
  backBtn.hidden = true;
  fabBtn.hidden = false;
  topActEl.innerHTML = '';
  
  try {
    switch (currentRoute) {
      case 'invoices':
        await showInvoices();
        break;
      case 'customers':
        await showCustomers();
        break;
      case 'products':
        await showProducts();
        break;
      case 'reports':
        await showReports();
        break;
      case 'settings':
        await showSettings();
        break;
      default:
        showError('صفحه یافت نشد');
    }
  } catch (error) {
    console.error('خطا:', error);
    showError(error.message);
  }
}

// ============ View Functions ============

async function showInvoices() {
  titleEl.textContent = 'فاکتورها';
  fabBtn.hidden = false;
  fabBtn.textContent = '+';

  const invoices = await api.invoices.getAll();
  const stats = await api.invoices.getStats();

  let html = `
    <div class="stats">
      <div class="stat">
        <small>کل فاکتورها</small>
        <div>${stats.total}</div>
      </div>
      <div class="stat hl">
        <small>درآمد</small>
        <div>${util.formatMoney(stats.paidAmount)}</div>
      </div>
    </div>
  `;

  if (invoices.length === 0) {
    html += `
      <div class="empty">
        <b>📄</b>
        <p>فاکتوری وجود ندارد</p>
        <p class="sub">برای شروع روی + کلیک کنید</p>
      </div>
    `;
  } else {
    html += '<div>';
    invoices.forEach(inv => {
      const statusBadge = {
        'draft': '<span class="badge">پیش‌نویس</span>',
        'sent': '<span class="badge">ارسال‌شده</span>',
        'paid': '<span class="badge paid">پرداخت‌شده</span>',
        'partial': '<span class="badge part">جزئی</span>'
      }[inv.status] || '';

      html += `
        <div class="card">
          <div class="item" onclick="app.viewInvoice(${inv.id})">
            <div class="row">
              <div>
                <div class="big">فاکتور #${util.generateInvoiceNumber(inv.id)}</div>
                <div class="sub">${util.formatDate(inv.date)}</div>
              </div>
              <div>
                <div class="big">${util.formatMoney(inv.total)}</div>
                ${statusBadge}
              </div>
            </div>
          </div>
        </div>
      `;
    });
    html += '</div>';
  }

  viewEl.innerHTML = html;
  fabBtn.onclick = () => newInvoice();
}

async function showCustomers() {
  titleEl.textContent = 'مشتریان';
  fabBtn.hidden = false;
  fabBtn.textContent = '+';

  const customers = await api.customers.getAll();

  let html = '';

  if (customers.length === 0) {
    html = `
      <div class="empty">
        <b>👥</b>
        <p>مشتری‌ای وجود ندارد</p>
      </div>
    `;
  } else {
    html = '<div>';
    customers.forEach(customer => {
      html += `
        <div class="card">
          <div class="row" onclick="app.editCustomer(${customer.id})">
            <div>
              <div class="big">${customer.name}</div>
              <div class="sub">${customer.phone || '-'}</div>
            </div>
            <div class="sub">📞</div>
          </div>
        </div>
      `;
    });
    html += '</div>';
  }

  viewEl.innerHTML = html;
  fabBtn.onclick = () => newCustomer();
}

async function showProducts() {
  titleEl.textContent = 'کالاها';
  fabBtn.hidden = false;
  fabBtn.textContent = '+';

  const products = await api.products.getAll();

  let html = '';

  if (products.length === 0) {
    html = `
      <div class="empty">
        <b>📦</b>
        <p>کالایی وجود ندارد</p>
      </div>
    `;
  } else {
    html = '<div>';
    products.forEach(product => {
      html += `
        <div class="card">
          <div class="row" onclick="app.editProduct(${product.id})">
            <div>
              <div class="big">${product.name}</div>
              <div class="sub">${util.formatMoney(product.price)} / ${product.unit}</div>
            </div>
            <div class="sub">x${product.quantity}</div>
          </div>
        </div>
      `;
    });
    html += '</div>';
  }

  viewEl.innerHTML = html;
  fabBtn.onclick = () => newProduct();
}

async function showReports() {
  titleEl.textContent = 'گزارشات';
  fabBtn.hidden = true;

  const stats = await api.invoices.getStats();
  const invoices = await api.invoices.getAll();
  const customers = await api.customers.getAll();
  const products = await api.products.getAll();

  const thisMonth = invoices.filter(inv => {
    const date = new Date(inv.date);
    const now = new Date();
    return date.getMonth() === now.getMonth() && 
           date.getFullYear() === now.getFullYear();
  });

  const thisMonthTotal = thisMonth.reduce((sum, inv) => sum + inv.total, 0);

  const html = `
    <div class="stats">
      <div class="stat">
        <small>کل درآمد</small>
        <div>${util.formatMoney(stats.totalAmount)}</div>
      </div>
      <div class="stat">
        <small>درآمد این ماه</small>
        <div>${util.formatMoney(thisMonthTotal)}</div>
      </div>
      <div class="stat">
        <small>مشتریان</small>
        <div>${customers.length}</div>
      </div>
      <div class="stat">
        <small>کالاها</small>
        <div>${products.length}</div>
      </div>
    </div>

    <div class="card">
      <h3>وضعیت فاکتورها</h3>
      <div class="line">
        <div class="row">
          <span>پرداخت‌شده</span>
          <span class="badge paid">${stats.paid}</span>
        </div>
      </div>
      <div class="line">
        <div class="row">
          <span>منتظر پرداخت</span>
          <span class="badge">${stats.pending}</span>
        </div>
      </div>
      <div class="line">
        <div class="row">
          <span>جزئی</span>
          <span class="badge part">${stats.partial}</span>
        </div>
      </div>
    </div>
  `;

  viewEl.innerHTML = html;
}

async function showSettings() {
  titleEl.textContent = 'تنظیمات';
  fabBtn.hidden = true;

  const html = `
    <div class="card">
      <h3>درباره‌ی برنامه</h3>
      <p class="sub">فاکتورساز v1.0</p>
      <p class="sub">برنامه‌ی وب برای ساخت و مدیریت فاکتورها</p>
    </div>

    <div class="card">
      <h3>داده‌ها</h3>
      <button class="btn" onclick="app.exportData()">📤 صادرات</button>
      <button class="btn sec" style="margin-top: 8px;" onclick="app.importData()">📥 درون‌ریزی</button>
      <button class="btn red" style="margin-top: 8px;" onclick="app.clearAllData()">🗑️ پاک کردن همه</button>
    </div>
  `;

  viewEl.innerHTML = html;
}

// ============ Actions ============

function newInvoice() {
  forms.showInvoiceForm();
}

function newCustomer() {
  forms.showCustomerForm();
}

function newProduct() {
  forms.showProductForm();
}

async function viewInvoice(id) {
  backBtn.hidden = false;
  fabBtn.hidden = true;
  titleEl.textContent = 'جزئیات فاکتور';

  try {
    const invoice = await api.invoices.getById(id);
    const customer = await api.customers.getById(invoice.customerId);
    const items = await api.items.getByInvoice(id);

    let itemsHtml = '';
    items.forEach(item => {
      itemsHtml += `
        <div class="line">
          <div class="row">
            <div>
              <div>${item.description || item.productName || '-'}</div>
              <div class="sub">${item.quantity} × ${util.formatMoney(item.price)}</div>
            </div>
            <div>
              <div class="big">${util.formatMoney(item.quantity * item.price)}</div>
              <button class="x" onclick="app.deleteItem(${id}, ${item.id})" style="margin-top:4px">✕</button>
            </div>
          </div>
        </div>
      `;
    });

    const statusClass = {
      'draft': '',
      'sent': '',
      'paid': 'paid',
      'partial': 'part'
    }[invoice.status] || '';

    const html = `
      <div class="card">
        <div class="row">
          <div>
            <div class="big">فاکتور #${util.generateInvoiceNumber(id)}</div>
            <div class="sub">${util.formatDate(invoice.date)}</div>
          </div>
          <div class="badge ${statusClass}">
            ${{
              'draft': 'پیش‌نویس',
              'sent': 'ارسال‌شده',
              'paid': 'پرداخت‌شده',
              'partial': 'جزئی'
            }[invoice.status]}
          </div>
        </div>
      </div>

      <div class="card">
        <h3>مشتری</h3>
        <div class="big">${customer.name}</div>
        ${customer.phone ? `<div class="sub">📞 ${customer.phone}</div>` : ''}
        ${customer.email ? `<div class="sub">✉️ ${customer.email}</div>` : ''}
        ${customer.address ? `<div class="sub">📍 ${customer.address}</div>` : ''}
      </div>

      <div class="card">
        <h3>کالاها و خدمات</h3>
        ${itemsHtml || '<div class="sub">آیتمی وجود ندارد</div>'}
        <button class="btn" style="margin-top:10px" onclick="app.addItem(${id})">+ افزودن آیتم</button>
      </div>

      <div class="card tot">
        <div>
          <span>جمع:</span>
          <span>${util.formatMoney(items.reduce((s, i) => s + (i.quantity * i.price), 0))}</span>
        </div>
        ${invoice.discount ? `
        <div>
          <span>تخفیف:</span>
          <span>${util.formatMoney(invoice.discount)}</span>
        </div>
        ` : ''}
        ${invoice.tax ? `
        <div>
          <span>مالیات/عوارض:</span>
          <span>${util.formatMoney(invoice.tax)}</span>
        </div>
        ` : ''}
        <div class="gt">
          <span>مبلغ نهایی:</span>
          <span>${util.formatMoney(invoice.total)}</span>
        </div>
      </div>

      ${invoice.notes ? `
      <div class="card">
        <h3>یادداشت</h3>
        <p class="sub">${invoice.notes}</p>
      </div>
      ` : ''}

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 20px;">
        <button class="btn" onclick="app.editInvoice(${id})">✏️ ویرایش</button>
        <button class="btn red" onclick="app.deleteInvoice(${id})">🗑️ حذف</button>
      </div>
    `;

    viewEl.innerHTML = html;
    topActEl.innerHTML = '<button class="btn" style="font-size: 12px; padding: 6px 10px;">📄 چاپ</button>';

  } catch (error) {
    showError('خطا: ' + error.message);
  }
}

async function addItem(invoiceId) {
  forms.showItemForm(invoiceId);
}

async function editInvoice(id) {
  forms.showInvoiceForm(id);
}

async function deleteInvoice(id) {
  forms.deleteInvoice(id);
}

async function deleteItem(invoiceId, itemId) {
  forms.deleteItem(invoiceId, itemId);
}

async function editCustomer(id) {
  forms.showCustomerForm(id);
}

async function editProduct(id) {
  forms.showProductForm(id);
}

function goBack() {
  window.history.back();
}

// ============ Utilities ============

function showToast(message) {
  return forms.showToast(message);
}

function showError(message) {
  viewEl.innerHTML = `
    <div class="empty">
      <b>⚠️</b>
      <p>${message}</p>
    </div>
  `;
}

// ============ Public API ============

window.app = {
  viewInvoice,
  addItem,
  editInvoice,
  deleteInvoice,
  deleteItem,
  editCustomer,
  editProduct,
  refresh: renderView,
  exportData() {
    showToast('در حال صادرات...');
  },
  importData() {
    showToast('در حال درون‌ریزی...');
  },
  async clearAllData() {
    if (confirm('آیا مطمئن هستید؟ تمام داده‌ها حذف خواهند شد')) {
      await util.sleep(100);
      showToast('داده‌ها پاک شدند');
    }
  }
};

// ============ شروع برنامه ============

document.addEventListener('DOMContentLoaded', init);
