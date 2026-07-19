import { NextResponse } from 'next/server';
import { auth } from './auth';
import { can } from './rbac';
import { AdminRole } from '@prisma/client';

type UserType = 'B2C' | 'B2B' | 'ADMIN';

export async function requireAuth(): Promise<{
  user: { id: string; type: string; role?: string; email?: string; phone?: string };
  error?: never;
} | {
  user?: never;
  error: NextResponse;
}> {
  const session = await auth();

  if (!session?.user) {
    return {
      error: NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      ),
    };
  }

  return {
    user: session.user as { id: string; type: string; role?: string; email?: string; phone?: string },
  };
}

export async function requireType(userType: UserType): Promise<{
  user: { id: string; type: string; role?: string; email?: string; phone?: string };
  error?: never;
} | {
  user?: never;
  error: NextResponse;
}> {
  const authResult = await requireAuth();

  if (authResult.error) {
    return { error: authResult.error };
  }

  if (authResult.user.type !== userType) {
    return {
      error: NextResponse.json(
        { error: `Access restricted to ${userType} users` },
        { status: 403 }
      ),
    };
  }

  return { user: authResult.user };
}

export async function requireAdmin(): Promise<{
  user: { id: string; type: string; role: string; email?: string };
  error?: never;
} | {
  user?: never;
  error: NextResponse;
}> {
  const authResult = await requireType('ADMIN');

  if (authResult.error) {
    return { error: authResult.error };
  }

  return {
    user: authResult.user as { id: string; type: string; role: string; email?: string },
  };
}

export async function requirePermission(action: string): Promise<{
  user: { id: string; type: string; role: string; email?: string };
  error?: never;
} | {
  user?: never;
  error: NextResponse;
}> {
  const adminResult = await requireAdmin();

  if (adminResult.error) {
    return { error: adminResult.error };
  }

  const role = adminResult.user.role as AdminRole;

  if (!can(role, action)) {
    return {
      error: NextResponse.json(
        { error: `Insufficient permissions for action: ${action}` },
        { status: 403 }
      ),
    };
  }

  return { user: adminResult.user };
}
