import { Worker, Job } from 'bullmq';
import { getRedisConnection } from '../lib/redis';
import { prisma } from '../lib/prisma';
import type { InvoiceJobData } from '../queues/invoice.queue';

function generateInvoiceNumber(): string {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `SR-INV-${year}${month}-${random}`;
}

function calculateGST(
  subtotalPaise: number,
  billingState: string
): { cgstPaise: number; sgstPaise: number; igstPaise: number; isInterstate: boolean } {
  const GST_RATE = 0.18;
  const gstAmount = Math.round(subtotalPaise * GST_RATE);
  const isInterstate = billingState.toUpperCase() !== 'TAMIL NADU';

  if (isInterstate) {
    return { cgstPaise: 0, sgstPaise: 0, igstPaise: gstAmount, isInterstate: true };
  }

  return {
    cgstPaise: Math.round(gstAmount / 2),
    sgstPaise: Math.round(gstAmount / 2),
    igstPaise: 0,
    isInterstate: false,
  };
}

function generateInvoiceHtml(data: InvoiceJobData, invoiceNumber: string): string {
  const { cgstPaise, sgstPaise, igstPaise, isInterstate } = calculateGST(
    data.subtotalPaise,
    data.billingAddress.state
  );

  const formatPaise = (paise: number) => `\u20B9${(paise / 100).toFixed(2)}`;

  const itemRows = data.items
    .map(
      (item, i) => `
      <tr>
        <td style="padding:8px;border:1px solid #ddd;text-align:center;">${i + 1}</td>
        <td style="padding:8px;border:1px solid #ddd;">${item.name}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center;">${item.quantity}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:right;">${formatPaise(item.unitPricePaise)}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:right;">${formatPaise(item.unitPricePaise * item.quantity)}</td>
      </tr>`
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Invoice ${invoiceNumber}</title></head>
<body style="font-family:Arial,sans-serif;padding:20px;">
  <div style="max-width:800px;margin:0 auto;">
    <div style="display:flex;justify-content:space-between;margin-bottom:30px;">
      <div>
        <h1 style="color:#1B4332;margin:0;">Srimaccafes</h1>
        <p style="color:#666;margin:4px 0;">Premium Edible Waffle Cups</p>
        <p style="color:#666;margin:4px 0;">Tamil Nadu, India</p>
      </div>
      <div style="text-align:right;">
        <h2 style="margin:0;">TAX INVOICE</h2>
        <p style="margin:4px 0;"><strong>Invoice #:</strong> ${invoiceNumber}</p>
        <p style="margin:4px 0;"><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
        <p style="margin:4px 0;"><strong>Order #:</strong> ${data.orderNumber}</p>
      </div>
    </div>

    <div style="margin-bottom:30px;">
      <h3 style="margin-bottom:8px;">Bill To:</h3>
      <p style="margin:2px 0;"><strong>${data.businessName}</strong></p>
      <p style="margin:2px 0;">GSTIN: ${data.gstin}</p>
      <p style="margin:2px 0;">${data.billingAddress.line1}</p>
      ${data.billingAddress.line2 ? `<p style="margin:2px 0;">${data.billingAddress.line2}</p>` : ''}
      <p style="margin:2px 0;">${data.billingAddress.city}, ${data.billingAddress.state} - ${data.billingAddress.pincode}</p>
      <p style="margin:2px 0;">${data.billingAddress.country}</p>
    </div>

    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
      <thead>
        <tr style="background:#1B4332;color:white;">
          <th style="padding:10px;border:1px solid #ddd;">#</th>
          <th style="padding:10px;border:1px solid #ddd;">Item</th>
          <th style="padding:10px;border:1px solid #ddd;">Qty</th>
          <th style="padding:10px;border:1px solid #ddd;">Unit Price</th>
          <th style="padding:10px;border:1px solid #ddd;">Amount</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <div style="text-align:right;margin-bottom:30px;">
      <table style="margin-left:auto;border-collapse:collapse;">
        <tr>
          <td style="padding:4px 16px;">Subtotal:</td>
          <td style="padding:4px 16px;text-align:right;">${formatPaise(data.subtotalPaise)}</td>
        </tr>
        ${isInterstate ? `
        <tr>
          <td style="padding:4px 16px;">IGST (18%):</td>
          <td style="padding:4px 16px;text-align:right;">${formatPaise(igstPaise)}</td>
        </tr>` : `
        <tr>
          <td style="padding:4px 16px;">CGST (9%):</td>
          <td style="padding:4px 16px;text-align:right;">${formatPaise(cgstPaise)}</td>
        </tr>
        <tr>
          <td style="padding:4px 16px;">SGST (9%):</td>
          <td style="padding:4px 16px;text-align:right;">${formatPaise(sgstPaise)}</td>
        </tr>`}
        <tr style="font-weight:bold;font-size:1.1em;">
          <td style="padding:8px 16px;border-top:2px solid #1B4332;">Total:</td>
          <td style="padding:8px 16px;border-top:2px solid #1B4332;text-align:right;">${formatPaise(data.totalPaise)}</td>
        </tr>
      </table>
    </div>

    <div style="text-align:center;color:#666;font-size:0.9em;border-top:1px solid #ddd;padding-top:20px;">
      <p>This is a computer-generated invoice.</p>
      <p style="color:#D4880F;">Sip. Bite. Enjoy.</p>
    </div>
  </div>
</body>
</html>`;
}

export function startInvoiceWorker(): Worker<InvoiceJobData> {
  const worker = new Worker<InvoiceJobData>(
    'invoices',
    async (job: Job<InvoiceJobData>) => {
      const data = job.data;
      const invoiceNumber = generateInvoiceNumber();

      const invoiceHtml = generateInvoiceHtml(data, invoiceNumber);

      const invoice = await prisma.gSTInvoice.create({
        data: {
          orderId: data.orderId,
          invoiceNumber,
          gstin: data.gstin,
          businessName: data.businessName,
          billingAddress: data.billingAddress,
          pdfUrl: '',
        },
      });

      await prisma.order.update({
        where: { id: data.orderId },
        data: { gstInvoiceId: invoice.id },
      });

      console.log(`Invoice ${invoiceNumber} created for order ${data.orderNumber}`);

      return { invoiceId: invoice.id, invoiceNumber };
    },
    {
      connection: getRedisConnection(),
      concurrency: 2,
    }
  );

  worker.on('completed', (job) => {
    console.log(`Invoice job ${job.id} completed: ${job.data.orderNumber}`);
  });

  worker.on('failed', (job, err) => {
    console.error(`Invoice job ${job?.id} failed:`, err.message);
  });

  return worker;
}
