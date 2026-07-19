import { calculateGST, formatPaise } from './gst-calculator';

export interface InvoiceItem {
  name: string;
  quantity: number;
  unitPricePaise: number;
  hsnCode?: string;
}

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  orderNumber: string;
  businessName: string;
  gstin: string;
  billingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  items: InvoiceItem[];
  subtotalPaise: number;
  shippingPaise: number;
  totalPaise: number;
}

export function generateInvoiceHtml(data: InvoiceData): string {
  const gst = calculateGST(
    data.subtotalPaise,
    data.billingAddress.state,
    data.shippingPaise
  );

  const itemRows = data.items
    .map(
      (item, i) => `
      <tr>
        <td style="padding:10px 12px;border:1px solid #e5e5e5;text-align:center;color:#444;">${i + 1}</td>
        <td style="padding:10px 12px;border:1px solid #e5e5e5;color:#222;">
          ${item.name}
          ${item.hsnCode ? `<br/><span style="font-size:11px;color:#888;">HSN: ${item.hsnCode}</span>` : ''}
        </td>
        <td style="padding:10px 12px;border:1px solid #e5e5e5;text-align:center;color:#444;">${item.quantity}</td>
        <td style="padding:10px 12px;border:1px solid #e5e5e5;text-align:right;color:#444;">${formatPaise(item.unitPricePaise)}</td>
        <td style="padding:10px 12px;border:1px solid #e5e5e5;text-align:right;font-weight:500;color:#222;">${formatPaise(item.unitPricePaise * item.quantity)}</td>
      </tr>`
    )
    .join('');

  const gstRows = gst.isInterstate
    ? `<tr>
        <td style="padding:6px 12px;color:#555;">IGST (${GST_RATE_PERCENT}%)</td>
        <td style="padding:6px 12px;text-align:right;color:#222;">${formatPaise(gst.igstPaise)}</td>
      </tr>`
    : `<tr>
        <td style="padding:6px 12px;color:#555;">CGST (9%)</td>
        <td style="padding:6px 12px;text-align:right;color:#222;">${formatPaise(gst.cgstPaise)}</td>
      </tr>
      <tr>
        <td style="padding:6px 12px;color:#555;">SGST (9%)</td>
        <td style="padding:6px 12px;text-align:right;color:#222;">${formatPaise(gst.sgstPaise)}</td>
      </tr>`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Invoice ${data.invoiceNumber} - Srimaccafes</title>
  <style>
    @media print {
      body { margin: 0; padding: 0; }
      .no-print { display: none !important; }
      @page { margin: 15mm; size: A4; }
    }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      color: #333;
      line-height: 1.5;
      margin: 0;
      padding: 20px;
      background: #f9f9f9;
    }
    .invoice-container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      overflow: hidden;
    }
    @media print {
      .invoice-container {
        box-shadow: none;
        border-radius: 0;
      }
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 32px;
      border-bottom: 3px solid #1B4332;
    }
    .brand h1 { margin: 0; color: #1B4332; font-size: 28px; }
    .brand p { margin: 2px 0; color: #888; font-size: 13px; }
    .invoice-meta { text-align: right; }
    .invoice-meta h2 { margin: 0 0 8px; color: #1B4332; font-size: 20px; letter-spacing: 1px; }
    .invoice-meta p { margin: 2px 0; font-size: 13px; color: #555; }
    .invoice-meta strong { color: #222; }
    .section { padding: 24px 32px; }
    .section-title {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #1B4332;
      margin: 0 0 12px;
    }
    .address p { margin: 2px 0; font-size: 14px; color: #444; }
    .address strong { color: #222; }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;
    }
    .items-table th {
      background: #1B4332;
      color: white;
      padding: 10px 12px;
      text-align: left;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .items-table th:nth-child(1) { text-align: center; width: 50px; }
    .items-table th:nth-child(3) { text-align: center; width: 60px; }
    .items-table th:nth-child(4),
    .items-table th:nth-child(5) { text-align: right; width: 120px; }
    .totals { padding: 0 32px 24px; display: flex; justify-content: flex-end; }
    .totals-table { width: 280px; }
    .totals-table td { padding: 4px 12px; font-size: 14px; }
    .totals-table .label { color: #666; }
    .totals-table .value { text-align: right; color: #333; }
    .totals-table .total-row td {
      border-top: 2px solid #1B4332;
      padding-top: 8px;
      font-weight: 700;
      font-size: 16px;
      color: #1B4332;
    }
    .footer {
      text-align: center;
      padding: 20px 32px;
      border-top: 1px solid #eee;
      color: #999;
      font-size: 12px;
    }
    .footer .tagline { color: #D4880F; font-weight: 500; margin-top: 4px; }
    .print-actions {
      text-align: center;
      padding: 20px;
    }
    .print-btn {
      background: #1B4332;
      color: white;
      border: none;
      padding: 10px 24px;
      border-radius: 6px;
      font-size: 14px;
      cursor: pointer;
      margin: 0 8px;
    }
    .print-btn:hover { background: #2d6a4f; }
    .print-btn.secondary {
      background: white;
      color: #1B4332;
      border: 1px solid #1B4332;
    }
    .print-btn.secondary:hover { background: #f0f0f0; }
  </style>
</head>
<body>
  <div class="invoice-container">
    <div class="header">
      <div class="brand">
        <h1>Srimaccafes</h1>
        <p>Premium Edible Waffle Cups</p>
        <p>Tamil Nadu, India</p>
        <p style="margin-top:8px;font-size:11px;color:#aaa;">GSTIN: 33AABCS1234F1Z5</p>
      </div>
      <div class="invoice-meta">
        <h2>TAX INVOICE</h2>
        <p><strong>Invoice #:</strong> ${data.invoiceNumber}</p>
        <p><strong>Date:</strong> ${data.invoiceDate}</p>
        <p><strong>Order #:</strong> ${data.orderNumber}</p>
      </div>
    </div>

    <div class="section">
      <p class="section-title">Bill To</p>
      <div class="address">
        <p><strong>${data.businessName}</strong></p>
        <p>GSTIN: ${data.gstin}</p>
        <p>${data.billingAddress.line1}</p>
        ${data.billingAddress.line2 ? `<p>${data.billingAddress.line2}</p>` : ''}
        <p>${data.billingAddress.city}, ${data.billingAddress.state} - ${data.billingAddress.pincode}</p>
        <p>${data.billingAddress.country}</p>
      </div>
    </div>

    <div class="section" style="padding-top:0;">
      <table class="items-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Item Description</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>
    </div>

    <div class="totals">
      <table class="totals-table">
        <tr>
          <td class="label">Subtotal</td>
          <td class="value">${formatPaise(data.subtotalPaise)}</td>
        </tr>
        ${data.shippingPaise > 0 ? `
        <tr>
          <td class="label">Shipping</td>
          <td class="value">${formatPaise(data.shippingPaise)}</td>
        </tr>` : ''}
        ${gstRows}
        <tr class="total-row">
          <td class="label">Total</td>
          <td class="value">${formatPaise(data.totalPaise)}</td>
        </tr>
      </table>
    </div>

    <div class="footer">
      <p>This is a computer-generated tax invoice. No signature required.</p>
      <p class="tagline">Sip. Bite. Enjoy.</p>
    </div>

    <div class="print-actions no-print">
      <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
      <button class="print-btn secondary" onclick="window.close()">Close</button>
    </div>
  </div>
</body>
</html>`;
}

const GST_RATE_PERCENT = 18;
