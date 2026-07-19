import { Queue } from 'bullmq';
import { getRedisConnection } from '../lib/redis';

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

export const notificationQueue = new Queue<NotificationJobData>('notifications', {
  connection: getRedisConnection(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: { count: 500 },
    removeOnFail: { count: 1000 },
  },
});
