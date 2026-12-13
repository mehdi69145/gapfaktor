/**
 * Forms Module
 * مدیریت فرم‌های ورود داده
 */

import * as api from './api.js';
import * as util from './util.js';

// ============ Dialog/Modal System ============

export function showDialog(title, content, buttons = []) {
  let dlgEl = document.getElementById('dlg');
  
  if (!dlgEl) {
    dlgEl = document.createElement('div');
    dlgEl.id = 'dlg';
    dlgEl.className = 'dlg';
    dlgEl.innerHTML = '<div></div>';
    dlgEl.addEventListener('click', (e) => {
      if (e.target === dlgEl) closeDialog();
    });
    document.body.appendChild(dlgEl);
  }

  const content_div = dlgEl.querySelector('div');
  content_div.innerHTML = `<h3>${title}</h3>${content}`;

  if (buttons.length > 0) {
    const btns = document.createElement('div');
    btns.className = 'btns';
    buttons.forEach(btn => {
      const button = document.createElement('button');
      button.className = `btn ${btn.class || ''}`;
      button.textContent = btn.text;
      button.onclick = () => {
        btn.onclick();
        closeDialog();
      };
      btns.appendChild(button);
    });
    content_div.appendChild(btns);
  }

  dlgEl.style.display = 'flex';
}

export function closeDialog() {
  const dlgEl = document.getElementById('dlg');
  if (dlgEl) dlgEl.style.display = 'none';
}

// ============ فرم مشتریان ============

export async function showCustomerForm(customerId = null) {
  let customer = { name: '', phone: '', email: '', address: '', notes: '' };
  const isEdit = customerId !== null;

  if (isEdit) {
    customer = await api.customers.getById(customerId);
  }

  const form = `
    <div class="card">
      <label>نام <span style="color: red;">*</span></label>
      <input type="text" id="cust_name" value="${customer.name}" placeholder="نام مشتری" required>
      
      <label>تلفن</label>
      <input type="tel" id="cust_phone" value="${customer.phone}" placeholder="09120000000">
      
      <label>ایمیل</label>
      <input type="email" id="cust_email" value="${customer.email}" placeholder="email@example.com">
      
      <label>آدرس</label>
      <textarea id="cust_address" placeholder="آدرس کامل">${customer.address}</textarea>
      
      <label>یادداشت</label>
      <textarea id="cust_notes" placeholder="یادداشت‌های اضافی">${customer.notes}</textarea>
    </div>
  `;

  showDialog(
    isEdit ? 'ویرایش مشتری' : 'مشتری جدید',
    form,
    [
      {
        text: isEdit ? '✓ ذخیره' : '+ افزودن',
        class: '',
        onclick: async () => {
          const name = document.getElementById('cust_name').value.trim();
          if (!name) {
            showToast('نام مشتری ضروری است');
            return;
          }

          const data = {
            name,
            phone: document.getElementById('cust_phone').value.trim(),
            email: document.getElementById('cust_email').value.trim(),
            address: document.getElementById('cust_address').value.trim(),
            notes: document.getElementById('cust_notes').value.trim()
          };

          try {
            if (isEdit) {
              await api.customers.update(customerId, data);
              showToast('مشتری ذخیره شد');
            } else {
              await api.customers.add(data);
              showToast('مشتری افزوده شد');
            }
            window.app?.refresh?.();
          } catch (error) {
            showToast('خطا: ' + error.message);
          }
        }
      },
      {
        text: 'لغو',
        class: 'sec',
        onclick: () => {}
      }
    ]
  );
}

// ============ فرم محصولات ============

export async function showProductForm(productId = null) {
  let product = { name: '', description: '', price: '', quantity: '', unit: 'عدد' };
  const isEdit = productId !== null;

  if (isEdit) {
    product = await api.products.getById(productId);
  }

  const form = `
    <div class="card">
      <label>نام محصول <span style="color: red;">*</span></label>
      <input type="text" id="prod_name" value="${product.name}" placeholder="نام محصول" required>
      
      <label>توضیحات</label>
      <textarea id="prod_desc" placeholder="توضیحات محصول">${product.description}</textarea>
      
      <div class="g2">
        <div>
          <label>قیمت <span style="color: red;">*</span></label>
          <input type="number" id="prod_price" value="${product.price}" placeholder="0" required>
        </div>
        <div>
          <label>موجودی</label>
          <input type="number" id="prod_qty" value="${product.quantity}" placeholder="0">
        </div>
      </div>
      
      <label>واحد شمارش</label>
      <select id="prod_unit">
        <option value="عدد" ${product.unit === 'عدد' ? 'selected' : ''}>عدد</option>
        <option value="کیلوگرم" ${product.unit === 'کیلوگرم' ? 'selected' : ''}>کیلوگرم</option>
        <option value="لیتر" ${product.unit === 'لیتر' ? 'selected' : ''}>لیتر</option>
        <option value="ساعت" ${product.unit === 'ساعت' ? 'selected' : ''}>ساعت</option>
        <option value="متر" ${product.unit === 'متر' ? 'selected' : ''}>متر</option>
      </select>
    </div>
  `;

  showDialog(
    isEdit ? 'ویرایش محصول' : 'محصول جدید',
    form,
    [
      {
        text: isEdit ? '✓ ذخیره' : '+ افزودن',
        class: '',
        onclick: async () => {
          const name = document.getElementById('prod_name').value.trim();
          const price = document.getElementById('prod_price').value;

          if (!name || !price) {
            showToast('نام و قیمت محصول ضروری است');
            return;
          }

          const data = {
            name,
            description: document.getElementById('prod_desc').value.trim(),
            price: parseFloat(price),
            quantity: parseInt(document.getElementById('prod_qty').value) || 0,
            unit: document.getElementById('prod_unit').value
          };

          try {
            if (isEdit) {
              await api.products.update(productId, data);
              showToast('محصول ذخیره شد');
            } else {
              await api.products.add(data);
              showToast('محصول افزوده شد');
            }
            window.app?.refresh?.();
          } catch (error) {
            showToast('خطا: ' + error.message);
          }
        }
      },
      {
        text: 'لغو',
        class: 'sec',
        onclick: () => {}
      }
    ]
  );
}

// ============ فرم فاکتورها ============

export async function showInvoiceForm(invoiceId = null) {
  let invoice = { customerId: '', date: util.todayGregorian(), status: 'draft', notes: '', discount: '', tax: '' };
  const isEdit = invoiceId !== null;

  if (isEdit) {
    invoice = await api.invoices.getById(invoiceId);
  }

  const customers = await api.customers.getAll();
  const customerOptions = customers
    .map(c => `<option value="${c.id}" ${invoice.customerId === c.id ? 'selected' : ''}>${c.name}</option>`)
    .join('');

  const form = `
    <div class="card">
      <label>مشتری <span style="color: red;">*</span></label>
      <select id="inv_customer" required>
        <option value="">انتخاب مشتری...</option>
        ${customerOptions}
      </select>
      
      <div class="g2">
        <div>
          <label>تاریخ <span style="color: red;">*</span></label>
          <input type="date" id="inv_date" value="${invoice.date}" required>
        </div>
        <div>
          <label>وضعیت</label>
          <select id="inv_status">
            <option value="draft" ${invoice.status === 'draft' ? 'selected' : ''}>پیش‌نویس</option>
            <option value="sent" ${invoice.status === 'sent' ? 'selected' : ''}>ارسال‌شده</option>
            <option value="paid" ${invoice.status === 'paid' ? 'selected' : ''}>پرداخت‌شده</option>
            <option value="partial" ${invoice.status === 'partial' ? 'selected' : ''}>جزئی</option>
          </select>
        </div>
      </div>
      
      <div class="g2">
        <div>
          <label>تخفیف</label>
          <input type="number" id="inv_discount" value="${invoice.discount}" placeholder="0">
        </div>
        <div>
          <label>مالیات/عوارض</label>
          <input type="number" id="inv_tax" value="${invoice.tax}" placeholder="0">
        </div>
      </div>
      
      <label>یادداشت</label>
      <textarea id="inv_notes" placeholder="یادداشت‌های اضافی">${invoice.notes}</textarea>
    </div>
  `;

  showDialog(
    isEdit ? 'ویرایش فاکتور' : 'فاکتور جدید',
    form,
    [
      {
        text: isEdit ? '✓ ذخیره' : '+ ایجاد',
        class: '',
        onclick: async () => {
          const customerId = document.getElementById('inv_customer').value;
          if (!customerId) {
            showToast('انتخاب مشتری ضروری است');
            return;
          }

          const data = {
            customerId: parseInt(customerId),
            date: document.getElementById('inv_date').value,
            status: document.getElementById('inv_status').value,
            notes: document.getElementById('inv_notes').value.trim(),
            discount: parseFloat(document.getElementById('inv_discount').value) || 0,
            tax: parseFloat(document.getElementById('inv_tax').value) || 0
          };

          try {
            if (isEdit) {
              await api.invoices.update(invoiceId, data);
              showToast('فاکتور ذخیره شد');
              window.location.hash = `#/invoice/${invoiceId}`;
            } else {
              const newId = await api.invoices.add(data);
              showToast('فاکتور ایجاد شد');
              window.location.hash = `#/invoice/${newId}`;
            }
          } catch (error) {
            showToast('خطا: ' + error.message);
          }
        }
      },
      {
        text: 'لغو',
        class: 'sec',
        onclick: () => {}
      }
    ]
  );
}

// ============ فرم افزودن آیتم فاکتور ============

export async function showItemForm(invoiceId, itemId = null) {
  let item = { productId: '', description: '', quantity: '1', price: '' };
  const isEdit = itemId !== null;

  if (isEdit) {
    item = await api.items.getById(itemId);
  }

  const products = await api.products.getAll();
  const productOptions = products
    .map(p => `<option value="${p.id}" data-price="${p.price}" ${item.productId === p.id ? 'selected' : ''}>${p.name}</option>`)
    .join('');

  const form = `
    <div class="card">
      <label>محصول <span style="color: red;">*</span></label>
      <select id="item_product" required onchange="
        const opt = this.options[this.selectedIndex];
        const price = opt.dataset.price;
        document.getElementById('item_price').value = price || '';
      ">
        <option value="">انتخاب محصول...</option>
        ${productOptions}
      </select>
      
      <label>توضیح اضافی</label>
      <input type="text" id="item_desc" value="${item.description}" placeholder="توضیح در فاکتور">
      
      <div class="g2">
        <div>
          <label>تعداد <span style="color: red;">*</span></label>
          <input type="number" id="item_qty" value="${item.quantity}" placeholder="1" required>
        </div>
        <div>
          <label>قیمت واحد <span style="color: red;">*</span></label>
          <input type="number" id="item_price" value="${item.price}" placeholder="0" required>
        </div>
      </div>
    </div>
  `;

  showDialog(
    isEdit ? 'ویرایش آیتم' : 'افزودن آیتم',
    form,
    [
      {
        text: isEdit ? '✓ ذخیره' : '+ افزودن',
        class: '',
        onclick: async () => {
          const productId = document.getElementById('item_product').value;
          const quantity = document.getElementById('item_qty').value;
          const price = document.getElementById('item_price').value;

          if (!productId || !quantity || !price) {
            showToast('محصول، تعداد و قیمت ضروری است');
            return;
          }

          const data = {
            invoiceId,
            productId: parseInt(productId),
            description: document.getElementById('item_desc').value.trim(),
            quantity: parseInt(quantity),
            price: parseFloat(price)
          };

          try {
            if (isEdit) {
              await api.items.update(itemId, data);
              showToast('آیتم ذخیره شد');
            } else {
              await api.items.add(data);
              showToast('آیتم افزوده شد');
            }
            await api.calculateInvoiceTotal(invoiceId);
            window.app?.refresh?.();
          } catch (error) {
            showToast('خطا: ' + error.message);
          }
        }
      },
      {
        text: 'لغو',
        class: 'sec',
        onclick: () => {}
      }
    ]
  );
}

// ============ Toast Notification ============

export function showToast(message) {
  const toastEl = document.getElementById('toast');
  if (toastEl) {
    toastEl.textContent = message;
    toastEl.classList.add('on');
    setTimeout(() => toastEl.classList.remove('on'), 2500);
  }
}

// ============ Confirm Dialog ============

export function showConfirm(title, message, onConfirm) {
  const content = `<p class="sub">${message}</p>`;
  
  showDialog(title, content, [
    {
      text: 'تایید',
      class: 'red',
      onclick: onConfirm
    },
    {
      text: 'لغو',
      class: 'sec',
      onclick: () => {}
    }
  ]);
}

// ============ Utilities ============

export async function deleteCustomer(customerId) {
  showConfirm(
    'حذف مشتری',
    'آیا مطمئن هستید؟',
    async () => {
      try {
        await api.customers.delete(customerId);
        showToast('مشتری حذف شد');
        window.app?.refresh?.();
      } catch (error) {
        showToast('خطا: ' + error.message);
      }
    }
  );
}

export async function deleteProduct(productId) {
  showConfirm(
    'حذف محصول',
    'آیا مطمئن هستید؟',
    async () => {
      try {
        await api.products.delete(productId);
        showToast('محصول حذف شد');
        window.app?.refresh?.();
      } catch (error) {
        showToast('خطا: ' + error.message);
      }
    }
  );
}

export async function deleteInvoice(invoiceId) {
  showConfirm(
    'حذف فاکتور',
    'آیا مطمئن هستید؟ تمام آیتم‌های این فاکتور حذف خواهند شد',
    async () => {
      try {
        await api.invoices.delete(invoiceId);
        showToast('فاکتور حذف شد');
        window.location.hash = '#/invoices';
      } catch (error) {
        showToast('خطا: ' + error.message);
      }
    }
  );
}

export async function deleteItem(invoiceId, itemId) {
  showConfirm(
    'حذف آیتم',
    'آیا مطمئن هستید؟',
    async () => {
      try {
        await api.items.delete(itemId);
        await api.calculateInvoiceTotal(invoiceId);
        showToast('آیتم حذف شد');
        window.app?.refresh?.();
      } catch (error) {
        showToast('خطا: ' + error.message);
      }
    }
  );
}
