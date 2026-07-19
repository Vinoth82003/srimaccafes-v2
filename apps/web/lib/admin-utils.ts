import { OrderStatus } from '@prisma/client';

export { formatPrice, formatDate, formatDateTime } from './format';

const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['LOGO_APPROVAL_PENDING', 'PRODUCTION', 'CANCELLED'],
  LOGO_APPROVAL_PENDING: ['LOGO_APPROVED', 'LOGO_REJECTED', 'CANCELLED'],
  LOGO_APPROVED: ['PRODUCTION'],
  LOGO_REJECTED: ['LOGO_APPROVAL_PENDING', 'CANCELLED'],
  PRODUCTION: ['PACKING'],
  PACKING: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export function validateStatusTransition(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  return STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getAllowedTransitions(status: OrderStatus): OrderStatus[] {
  return STATUS_TRANSITIONS[status] ?? [];
}
