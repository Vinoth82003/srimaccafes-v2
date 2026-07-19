import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { hashPassword } from '@/lib/password';
import { notifications } from '@/lib/notifications';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const auth = await requirePermission('view_enquiries');
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    const enquiry = await prisma.b2BEnquiry.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        contactNumber: true,
        email: true,
        businessDetails: true,
        status: true,
        createdAt: true,
        handledBy: true,
        createdUserId: true,
      },
    });

    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    return NextResponse.json(enquiry);
  } catch (error) {
    console.error('Admin enquiry detail error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let pass = '';
  for (let i = 0; i < 12; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const auth = await requirePermission('view_enquiries');
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    const body = await request.json();
    const { status } = body;

    if (!['NEW', 'CONTACTED', 'ACCOUNT_CREATED', 'DECLINED'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const enquiry = await prisma.b2BEnquiry.findUnique({ where: { id } });
    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    // Provision B2B account when status transitions to ACCOUNT_CREATED
    if (status === 'ACCOUNT_CREATED' && !enquiry.createdUserId) {
      const tempPassword = generateTempPassword();
      const passwordHash = await hashPassword(tempPassword);

      // Parse enquiry data — name field is "businessName - contactPerson"
      const nameParts = enquiry.name.split(' - ');
      const businessName = nameParts[0]?.trim() || enquiry.name;
      const contactPerson = nameParts[1]?.trim() || '';

      // Create the B2B user
      const user = await prisma.user.create({
        data: {
          type: 'B2B',
          name: contactPerson || businessName,
          email: enquiry.email,
          phone: enquiry.contactNumber,
          passwordHash,
          businessName,
          mustChangePassword: true,
          b2bProvisionedBy: auth.user.id,
        },
      });

      // Link the enquiry to the created user
      await prisma.b2BEnquiry.update({
        where: { id },
        data: {
          status,
          handledBy: auth.user.id,
          createdUserId: user.id,
        },
      });

      // Send credentials email (fire-and-forget)
      notifications
        .sendB2BCredentials({
          userId: user.id,
          email: enquiry.email,
          businessName,
          tempPassword,
        })
        .catch((err) => console.error('B2B credentials notification error:', err));

      return NextResponse.json({
        message: 'B2B account provisioned',
        userId: user.id,
        email: enquiry.email,
      });
    }

    // Simple status update (no provisioning)
    const updated = await prisma.b2BEnquiry.update({
      where: { id },
      data: {
        status,
        handledBy: auth.user.id,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Admin enquiry update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
