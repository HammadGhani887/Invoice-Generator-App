import type { Invoice, InvoiceItem } from '@/types/invoice';

export function calculateInvoiceNumber(count: number): string {
  return `INV-${String(count).padStart(4, '0')}`;
}

export function calculateItemTotal(quantity: number, price: number): number {
  return Number((quantity * price).toFixed(2));
}

export function calculateSubtotal(items: InvoiceItem[]): number {
  return Number(items.reduce((sum, item) => sum + item.total, 0).toFixed(2));
}

export function calculateTaxAmount(subtotal: number, taxPercentage: number): number {
  return Number((subtotal * (taxPercentage / 100)).toFixed(2));
}

export function calculateDiscountAmount(subtotal: number, discountPercentage: number): number {
  return Number((subtotal * (discountPercentage / 100)).toFixed(2));
}

export function calculateTotal(
  subtotal: number,
  taxAmount: number,
  discountAmount: number
): number {
  return Number((subtotal + taxAmount - discountAmount).toFixed(2));
}

export function recalculateInvoice(
  items: InvoiceItem[],
  taxPercentage: number,
  discountPercentage: number
): {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
} {
  const subtotal = calculateSubtotal(items);
  const taxAmount = calculateTaxAmount(subtotal, taxPercentage);
  const discountAmount = calculateDiscountAmount(subtotal, discountPercentage);
  const total = calculateTotal(subtotal, taxAmount, discountAmount);

  return { subtotal, taxAmount, discountAmount, total };
}

export function formatCurrency(amount: number, currency: string): string {
  const symbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    PKR: '₨',
    INR: '₹',
    JPY: '¥',
    CNY: '¥',
    AUD: 'A$',
    CAD: 'C$',
  };

  const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0;
  const symbol = symbols[currency] || currency;
  return `${symbol}${safeAmount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getDaysUntilDue(dueDate: string): number {
  const due = new Date(dueDate);
  const now = new Date();
  const diffTime = due.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getInvoiceStatusColor(status: string, isDark: boolean): string {
  const colors = {
    draft: isDark ? '#94a3b8' : '#64748b',
    pending: isDark ? '#fbbf24' : '#f59e0b',
    paid: isDark ? '#34d399' : '#10b981',
    overdue: isDark ? '#f87171' : '#ef4444',
  };
  return colors[status as keyof typeof colors] || colors.draft;
}

export function generateInvoiceHTML(invoice: Invoice, settings: any): string {
  const { companyName, companyEmail, companyPhone, companyAddress, currency } = settings;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1f2937;
            padding: 40px;
            background: #fff;
          }
          .header { 
            display: flex; 
            justify-content: space-between; 
            margin-bottom: 40px;
            padding-bottom: 30px;
            border-bottom: 3px solid #2563eb;
          }
          .company-info { flex: 1; }
          .company-name { 
            font-size: 28px; 
            font-weight: 700; 
            color: #2563eb;
            margin-bottom: 10px;
          }
          .company-details { 
            font-size: 13px; 
            color: #6b7280; 
            line-height: 1.6;
          }
          .invoice-info { 
            text-align: right; 
            flex: 1;
          }
          .invoice-title { 
            font-size: 36px; 
            font-weight: 700; 
            color: #111827;
            margin-bottom: 10px;
          }
          .invoice-number { 
            font-size: 16px; 
            color: #6b7280; 
            margin-bottom: 20px;
          }
          .status-badge {
            display: inline-block;
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .status-paid { background: #d1fae5; color: #065f46; }
          .status-pending { background: #fef3c7; color: #92400e; }
          .status-overdue { background: #fee2e2; color: #991b1b; }
          .status-draft { background: #e5e7eb; color: #374151; }
          .info-section { 
            display: flex; 
            justify-content: space-between; 
            margin-bottom: 40px;
          }
          .bill-to, .dates { 
            flex: 1;
            background: #f9fafb;
            padding: 20px;
            border-radius: 8px;
          }
          .bill-to { margin-right: 20px; }
          .section-title { 
            font-size: 12px; 
            font-weight: 600; 
            color: #6b7280; 
            text-transform: uppercase; 
            letter-spacing: 0.5px;
            margin-bottom: 12px;
          }
          .client-name { 
            font-size: 18px; 
            font-weight: 600; 
            color: #111827; 
            margin-bottom: 8px;
          }
          .client-details { 
            font-size: 14px; 
            color: #6b7280; 
            line-height: 1.6;
          }
          .date-row { 
            display: flex; 
            justify-content: space-between; 
            margin-bottom: 10px;
            font-size: 14px;
          }
          .date-label { color: #6b7280; }
          .date-value { font-weight: 600; color: #111827; }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 30px;
          }
          thead { 
            background: #f3f4f6;
          }
          th { 
            padding: 14px 12px; 
            text-align: left; 
            font-size: 13px; 
            font-weight: 600; 
            color: #374151; 
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          th:last-child, td:last-child { text-align: right; }
          td { 
            padding: 16px 12px; 
            border-bottom: 1px solid #e5e7eb;
            font-size: 14px;
          }
          .item-name { 
            font-weight: 600; 
            color: #111827;
            margin-bottom: 4px;
          }
          .item-description { 
            color: #6b7280; 
            font-size: 13px;
          }
          .totals { 
            margin-left: auto; 
            width: 350px;
          }
          .total-row { 
            display: flex; 
            justify-content: space-between; 
            padding: 12px 0;
            font-size: 15px;
          }
          .total-row.border-top { 
            border-top: 2px solid #e5e7eb; 
            padding-top: 16px;
          }
          .total-row.final { 
            background: #2563eb;
            color: white;
            padding: 18px 20px;
            margin-top: 10px;
            border-radius: 8px;
            font-size: 18px;
            font-weight: 700;
          }
          .notes { 
            margin-top: 40px;
            padding: 20px;
            background: #f9fafb;
            border-radius: 8px;
            border-left: 4px solid #2563eb;
          }
          .notes-title { 
            font-weight: 600; 
            margin-bottom: 8px;
            color: #111827;
          }
          .notes-content { 
            color: #6b7280; 
            line-height: 1.6;
            font-size: 14px;
          }
          .footer {
            margin-top: 60px;
            padding-top: 30px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #9ca3af;
            font-size: 13px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="company-info">
            <div class="company-name">${companyName}</div>
            <div class="company-details">
              ${companyEmail}<br>
              ${companyPhone}<br>
              ${companyAddress.replace(/\n/g, '<br>')}
            </div>
          </div>
          <div class="invoice-info">
            <div class="invoice-title">INVOICE</div>
            <div class="invoice-number">${invoice.invoiceNumber}</div>
            <span class="status-badge status-${invoice.status}">${invoice.status}</span>
          </div>
        </div>

        <div class="info-section">
          <div class="bill-to">
            <div class="section-title">Bill To</div>
            <div class="client-name">${invoice.client.name}</div>
            <div class="client-details">
              ${invoice.client.email}<br>
              ${invoice.client.phone}
              ${invoice.client.address ? '<br>' + invoice.client.address : ''}
            </div>
          </div>
          <div class="dates">
            <div class="section-title">Invoice Details</div>
            <div class="date-row">
              <span class="date-label">Invoice Date:</span>
              <span class="date-value">${formatDate(invoice.invoiceDate)}</span>
            </div>
            <div class="date-row">
              <span class="date-label">Due Date:</span>
              <span class="date-value">${formatDate(invoice.dueDate)}</span>
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th style="text-align: center;">Quantity</th>
              <th style="text-align: center;">Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items
              .map(
                (item) => `
              <tr>
                <td>
                  <div class="item-name">${item.name}</div>
                  ${item.description ? `<div class="item-description">${item.description}</div>` : ''}
                </td>
                <td style="text-align: center;">${item.quantity}</td>
                <td style="text-align: center;">${formatCurrency(item.price, currency)}</td>
                <td>${formatCurrency(item.total, currency)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="totals">
          <div class="total-row">
            <span>Subtotal</span>
            <span>${formatCurrency(invoice.subtotal, currency)}</span>
          </div>
          ${
            invoice.taxPercentage > 0
              ? `
          <div class="total-row">
            <span>Tax (${invoice.taxPercentage}%)</span>
            <span>${formatCurrency(invoice.taxAmount, currency)}</span>
          </div>
          `
              : ''
          }
          ${
            invoice.discountPercentage > 0
              ? `
          <div class="total-row">
            <span>Discount (${invoice.discountPercentage}%)</span>
            <span>-${formatCurrency(invoice.discountAmount, currency)}</span>
          </div>
          `
              : ''
          }
          <div class="total-row final">
            <span>Total</span>
            <span>${formatCurrency(invoice.total, currency)}</span>
          </div>
        </div>

        ${
          invoice.notes
            ? `
        <div class="notes">
          <div class="notes-title">Notes</div>
          <div class="notes-content">${invoice.notes}</div>
        </div>
        `
            : ''
        }

        <div class="footer">
          Thank you for your business!
        </div>
      </body>
    </html>
  `;
}