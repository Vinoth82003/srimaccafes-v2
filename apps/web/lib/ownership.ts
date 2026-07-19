import { prisma } from './prisma';

type ResourceType = 'order' | 'review' | 'wishlist' | 'replacement' | 'logoArtwork';

export async function isOwner(
  userId: string,
  resourceType: ResourceType,
  resourceId: string
): Promise<boolean> {
  switch (resourceType) {
    case 'order': {
      const order = await prisma.order.findUnique({
        where: { id: resourceId },
        select: { userId: true },
      });
      return order?.userId === userId;
    }
    case 'review': {
      const review = await prisma.review.findUnique({
        where: { id: resourceId },
        select: { userId: true },
      });
      return review?.userId === userId;
    }
    case 'wishlist': {
      const item = await prisma.wishlistItem.findUnique({
        where: { id: resourceId },
        select: { userId: true },
      });
      return item?.userId === userId;
    }
    case 'replacement': {
      const replacement = await prisma.replacementRequest.findUnique({
        where: { id: resourceId },
        select: { userId: true },
      });
      return replacement?.userId === userId;
    }
    case 'logoArtwork': {
      const artwork = await prisma.logoArtwork.findUnique({
        where: { id: resourceId },
        select: { userId: true },
      });
      return artwork?.userId === userId;
    }
    default:
      return false;
  }
}
