import { Queue } from 'bullmq';
import { getRedisConnection } from '../lib/redis';

export interface InvoiceJobData {
  orderId: string;
  orderNumber: string;
  userId: string;
  gstin: string;
  businessName: string;
  billingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    unitPricePaise: number;
    hsnCode?: string;
  }>;
  subtotalPaise: number;
  gstAmountPaise: number;
  totalPaise: number;
}

export const invoiceQueue = new Queue<InvoiceJobData>('invoices', {
  connection: getRedisConnection(),
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'fixed',
      delay: 10000,
    },
    removeOnComplete: { count: 200 },
    removeOnFail: { count: 500 },
  },
});
