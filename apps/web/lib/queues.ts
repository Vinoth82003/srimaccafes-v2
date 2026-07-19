import { Queue } from 'bullmq';
import Redis from 'ioredis';
import { env } from '@/config/env';

export interface NotificationJobData {
  userId: string;
  channel: 'EMAIL' | 'WHATSAPP';
  template: string;
  to: string;
  subject?: string;
  html?: string;
  text?: string;
  payload: Record<string, string>;
}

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

function createQueueConnection(): Redis {
  return new Redis(env.redisUri, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });
}

let _notificationQueue: Queue<NotificationJobData> | null = null;
let _invoiceQueue: Queue<InvoiceJobData> | null = null;

function getNotificationQueue(): Queue<NotificationJobData> {
  if (!_notificationQueue) {
    _notificationQueue = new Queue<NotificationJobData>('notifications', {
      connection: createQueueConnection(),
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: { count: 500 },
        removeOnFail: { count: 1000 },
      },
    });
  }
  return _notificationQueue;
}

function getInvoiceQueue(): Queue<InvoiceJobData> {
  if (!_invoiceQueue) {
    _invoiceQueue = new Queue<InvoiceJobData>('invoices', {
      connection: createQueueConnection(),
      defaultJobOptions: {
        attempts: 2,
        backoff: { type: 'fixed', delay: 10000 },
        removeOnComplete: { count: 200 },
        removeOnFail: { count: 500 },
      },
    });
  }
  return _invoiceQueue;
}

export const queues = {
  notification: {
    async add(data: NotificationJobData) {
      const queue = getNotificationQueue();
      return queue.add(data.template, data);
    },
  },
  invoice: {
    async add(data: InvoiceJobData) {
      const queue = getInvoiceQueue();
      return queue.add(`invoice-${data.orderNumber}`, data);
    },
  },
};
