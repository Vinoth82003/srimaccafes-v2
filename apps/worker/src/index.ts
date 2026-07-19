import http from 'http';
import { Queue } from 'bullmq';
import { getRedisConnection, closeRedisConnection } from './lib/redis';
import { startNotificationWorker } from './processors/notification.processor';
import { startInvoiceWorker } from './processors/invoice.processor';
import { cleanupExpiredCarts, cleanupStaleSessions } from './jobs/cleanup.job';
import { sendAbandonedCartReminders, sendPendingEnquiryFollowups } from './jobs/reminder.job';

const CRON_INTERVAL_MS = 60 * 60 * 1000;
const HEALTH_PORT = parseInt(process.env.PORT || '3001', 10);

let isShuttingDown = false;

async function startScheduler() {
  console.log('Scheduler: starting CRON jobs');

  await cleanupExpiredCarts();
  await cleanupStaleSessions();
  await sendAbandonedCartReminders();
  await sendPendingEnquiryFollowups();

  setInterval(async () => {
    console.log(`Scheduler: running CRON at ${new Date().toISOString()}`);
    await cleanupExpiredCarts();
    await cleanupStaleSessions();
    await sendAbandonedCartReminders();
    await sendPendingEnquiryFollowups();
  }, CRON_INTERVAL_MS);
}

function startHealthServer() {
  const server = http.createServer((req, res) => {
    if (req.url === '/health' || req.url === '/') {
      if (isShuttingDown) {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'shutting_down' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', uptime: process.uptime() }));
      return;
    }
    res.writeHead(404);
    res.end();
  });

  server.listen(HEALTH_PORT, () => {
    console.log(`Health check server listening on port ${HEALTH_PORT}`);
  });

  return server;
}

async function main() {
  console.log('Worker starting...');

  const healthServer = startHealthServer();
  const notificationWorker = startNotificationWorker();
  const invoiceWorker = startInvoiceWorker();

  console.log('Workers started: notifications, invoices');

  await startScheduler();

  console.log('Scheduler started: hourly CRON jobs');

  const shutdown = async () => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log('Shutting down...');
    healthServer.close();
    await notificationWorker.close();
    await invoiceWorker.close();
    await closeRedisConnection();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Worker failed to start:', err);
  process.exit(1);
});
