/**
 * Business Logic Layer
 * عملیات مختص هر موجودیت
 */

import * as db from './db.js';

// ============ مشتریان ============

export const customers = {
  async add(data) {
    return db.put('customers', {
      name: data.name,
      phone: data.phone || '',
      email: data.email || '',
      address: data.address || '',
      notes: data.notes || ''
    });
  },

  async update(id, data) {
    const existing = await db.get('customers', id);
    return db.put('customers', { ...existing, ...data, id });
  },

  async getAll() {
    return db.getAll('customers');
  },

  async getById(id) {
    return db.get('customers', id);
  },

  async delete(id) {
    return db.remove('customers', id);
  },

  async findByPhone(phone) {
    return db.query('customers', 'phone', phone);
  },

  async count() {
    return db.count('customers');
  }
};

// ============ محصولات ============

export const products = {
  async add(data) {
    return db.put('products', {
      name: data.name,
      description: data.description || '',
      price: parseFloat(data.price) || 0,
      quantity: parseInt(data.quantity) || 0,
      unit: data.unit || 'عدد'
    });
  },

  async update(id, data) {
    const existing = await db.get('products', id);
    return db.put('products', { 
      ...existing, 
      ...data, 
      id,
      price: data.price ? parseFloat(data.price) : existing.price,
      quantity: data.quantity ? parseInt(data.quantity) : existing.quantity
    });
  },

  async getAll() {
    return db.getAll('products');
  },

  async getById(id) {
    return db.get('products', id);
  },

  async delete(id) {
    return db.remove('products', id);
  },

  async count() {
    return db.count('products');
  }
};

// ============ فاکتورها ============

export const invoices = {
  async add(data) {
    return db.put('invoices', {
      customerId: data.customerId,
      date: data.date || new Date().toISOString().split('T')[0],
      status: data.status || 'draft', // draft, sent, paid, partial
      notes: data.notes || '',
      discount: parseFloat(data.discount) || 0,
      tax: parseFloat(data.tax) || 0,
      total: 0
    });
  },

  async update(id, data) {
    const existing = await db.get('invoices', id);
    return db.put('invoices', { 
      ...existing, 
      ...data, 
      id,
      discount: data.discount ? parseFloat(data.discount) : existing.discount,
      tax: data.tax ? parseFloat(data.tax) : existing.tax
    });
  },

  async getAll() {
    const invoices = await db.getAll('invoices');
    return invoices.sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    );
  },

  async getById(id) {
    return db.get('invoices', id);
  },

  async getByCustomer(customerId) {
    return db.query('invoices', 'customerId', customerId);
  },

  async getByStatus(status) {
    return db.query('invoices', 'status', status);
  },

  async delete(id) {
    // حذف فاکتور و آیتم‌های آن
    const items = await items.getByInvoice(id);
    const operations = [{ type: 'delete', store: 'invoices', id }];
    items.forEach(item => {
      operations.push({ type: 'delete', store: 'invoice_items', id: item.id });
    });
    return db.batch(operations);
  },

  async count() {
    return db.count('invoices');
  },

  async getStats() {
    const all = await this.getAll();
    const stats = {
      total: all.length,
      paid: all.filter(x => x.status === 'paid').length,
      pending: all.filter(x => x.status === 'draft' || x.status === 'sent').length,
      partial: all.filter(x => x.status === 'partial').length,
      totalAmount: 0,
      paidAmount: 0
    };

    for (const inv of all) {
      const lineItems = await items.getByInvoice(inv.id);
      const subtotal = lineItems.reduce((sum, item) => 
        sum + (item.price * item.quantity), 0
      );
      const total = subtotal - inv.discount + inv.tax;
      
      stats.totalAmount += total;
      if (inv.status === 'paid') {
        stats.paidAmount += total;
      }
    }

    return stats;
  }
};

// ============ آیتم‌های فاکتور ============

export const items = {
  async add(data) {
    return db.put('invoice_items', {
      invoiceId: data.invoiceId,
      productId: data.productId,
      description: data.description || '',
      quantity: parseInt(data.quantity) || 1,
      price: parseFloat(data.price) || 0
    });
  },

  async update(id, data) {
    const existing = await db.get('invoice_items', id);
    return db.put('invoice_items', {
      ...existing,
      ...data,
      id,
      quantity: data.quantity ? parseInt(data.quantity) : existing.quantity,
      price: data.price ? parseFloat(data.price) : existing.price
    });
  },

  async getByInvoice(invoiceId) {
    const all = await db.query('invoice_items', 'invoiceId', invoiceId);
    return all.sort((a, b) => a.id - b.id);
  },

  async getById(id) {
    return db.get('invoice_items', id);
  },

  async delete(id) {
    return db.remove('invoice_items', id);
  },

  async deleteByInvoice(invoiceId) {
    const lineItems = await this.getByInvoice(invoiceId);
    const operations = lineItems.map(item => ({
      type: 'delete',
      store: 'invoice_items',
      id: item.id
    }));
    return db.batch(operations);
  }
};

// ============ تنظیمات ============

export const settings = {
  async set(key, value) {
    return db.put('settings', {
      key,
      value,
      updatedAt: new Date().toISOString()
    });
  },

  async get(key, defaultValue = null) {
    const record = await db.get('settings', key);
    return record?.value ?? defaultValue;
  },

  async getAll() {
    return db.getAll('settings');
  },

  async delete(key) {
    return db.remove('settings', key);
  },

  async clear() {
    return db.clear('settings');
  }
};

// ============ Utilities ============

export async function calculateInvoiceTotal(invoiceId) {
  const invoice = await invoices.getById(invoiceId);
  const lineItems = await items.getByInvoice(invoiceId);
  
  const subtotal = lineItems.reduce((sum, item) => 
    sum + (item.price * item.quantity), 0
  );

  const total = subtotal - (invoice.discount || 0) + (invoice.tax || 0);
  
  await invoices.update(invoiceId, { total });
  
  return {
    subtotal,
    discount: invoice.discount || 0,
    tax: invoice.tax || 0,
    total
  };
}

export async function getInvoiceDetails(invoiceId) {
  const invoice = await invoices.getById(invoiceId);
  const customer = await customers.getById(invoice.customerId);
  const lineItems = await items.getByInvoice(invoiceId);
  
  const calculation = await calculateInvoiceTotal(invoiceId);

  return {
    invoice: { ...invoice, ...calculation },
    customer,
    items: lineItems
  };
}
