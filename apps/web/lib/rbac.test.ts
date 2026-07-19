import { describe, it, expect } from 'vitest';
import { can, requirePermission } from '@/lib/rbac';
import { AdminRole } from '@prisma/client';

describe('can', () => {
  it('SUPER_ADMIN has all permissions', () => {
    const allPermissions = [
      'manage_staff', 'edit_config', 'product_crud', 'view_orders',
      'update_order_status', 'mark_cod_collected', 'approve_logo',
      'review_replacements', 'moderate_reviews', 'edit_cms',
      'provision_b2b', 'view_enquiries', 'view_reports',
    ];
    for (const perm of allPermissions) {
      expect(can('SUPER_ADMIN' as AdminRole, perm)).toBe(true);
    }
  });

  it('ORDER_MANAGER has order-related permissions', () => {
    expect(can('ORDER_MANAGER' as AdminRole, 'view_orders')).toBe(true);
    expect(can('ORDER_MANAGER' as AdminRole, 'update_order_status')).toBe(true);
    expect(can('ORDER_MANAGER' as AdminRole, 'view_enquiries')).toBe(true);
  });

  it('ORDER_MANAGER cannot manage staff', () => {
    expect(can('ORDER_MANAGER' as AdminRole, 'manage_staff')).toBe(false);
  });

  it('LOGO_REVIEWER can only approve logo', () => {
    expect(can('LOGO_REVIEWER' as AdminRole, 'approve_logo')).toBe(true);
    expect(can('LOGO_REVIEWER' as AdminRole, 'view_orders')).toBe(false);
  });

  it('CONTENT_MANAGER can moderate reviews and edit CMS', () => {
    expect(can('CONTENT_MANAGER' as AdminRole, 'moderate_reviews')).toBe(true);
    expect(can('CONTENT_MANAGER' as AdminRole, 'edit_cms')).toBe(true);
    expect(can('CONTENT_MANAGER' as AdminRole, 'view_orders')).toBe(false);
  });

  it('returns false for unknown role', () => {
    expect(can('UNKNOWN_ROLE' as AdminRole, 'view_orders')).toBe(false);
  });
});

describe('requirePermission', () => {
  it('does not throw for granted permission', () => {
    expect(() => requirePermission('SUPER_ADMIN' as AdminRole, 'view_orders')).not.toThrow();
  });

  it('throws for denied permission', () => {
    expect(() => requirePermission('LOGO_REVIEWER' as AdminRole, 'view_orders')).toThrow();
  });

  it('throws with descriptive message', () => {
    expect(() => requirePermission('LOGO_REVIEWER' as AdminRole, 'view_orders')).toThrow(
      'Insufficient permissions',
    );
  });
});
