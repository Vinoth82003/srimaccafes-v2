import { prisma } from '../lib/prisma';

export async function sendAbandonedCartReminders(): Promise<void> {
  try {
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const abandonedCarts = await prisma.cartItem.groupBy({
      by: ['userId'],
      where: {
        userId: { not: null },
        createdAt: { gte: threeDaysAgo, lte: oneDayAgo },
      },
      _count: { id: true },
    });

    const userIds = abandonedCarts
      .filter((cart) => cart.userId && cart._count.id > 0)
      .map((cart) => cart.userId!);

    if (userIds.length === 0) {
      console.log('Reminder: no abandoned carts found');
      return;
    }

    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true, phone: true },
    });

    for (const user of users) {
      if (!user.email) continue;

      console.log(`Reminder: would send abandoned cart email to ${user.email}`);
    }

    console.log(`Reminder: found ${users.length} abandoned carts to notify`);
  } catch (error) {
    console.error('Abandoned cart reminder error:', error);
  }
}

export async function sendPendingEnquiryFollowups(): Promise<void> {
  try {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const pendingEnquiries = await prisma.b2BEnquiry.findMany({
      where: {
        status: 'NEW',
        createdAt: { lte: threeDaysAgo },
      },
      select: {
        id: true,
        name: true,
        email: true,
        contactNumber: true,
      },
    });

    if (pendingEnquiries.length === 0) {
      console.log('Followup: no pending enquiries');
      return;
    }

    for (const enquiry of pendingEnquiries) {
      console.log(`Followup: would send followup for enquiry ${enquiry.id} from ${enquiry.name}`);
    }

    console.log(`Followup: found ${pendingEnquiries.length} enquiries needing followup`);
  } catch (error) {
    console.error('Enquiry followup error:', error);
  }
}
