import { AdminRole } from '@prisma/client';

const PERMISSIONS: Record<AdminRole, string[]> = {
  SUPER_ADMIN: [
    'manage_staff',
    'edit_config',
    'product_crud',
    'view_orders',
    'update_order_status',
    'mark_cod_collected',
    'approve_logo',
    'review_replacements',
    'moderate_reviews',
    'edit_cms',
    'provision_b2b',
    'view_enquiries',
    'view_reports',
  ],
  ORDER_MANAGER: [
    'view_orders',
    'update_order_status',
    'mark_cod_collected',
    'review_replacements',
    'view_enquiries',
    'view_reports',
  ],
  LOGO_REVIEWER: ['approve_logo'],
  CONTENT_MANAGER: ['moderate_reviews', 'edit_cms'],
};

export function can(role: AdminRole, action: string): boolean {
  const permissions = PERMISSIONS[role];
  if (!permissions) return false;
  return permissions.includes(action);
}

export function requirePermission(role: AdminRole, action: string): void {
  if (!can(role, action)) {
    throw new Error(`Insufficient permissions: ${action} requires one of [${PERMISSIONS[role]?.join(', ')}]`);
  }
}
