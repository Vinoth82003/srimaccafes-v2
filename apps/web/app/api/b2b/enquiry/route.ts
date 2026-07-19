import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireType } from '@/lib/api-utils';

const enquirySchema = z.object({
  businessName: z.string().min(1),
  contactPerson: z.string().min(1),
  phone: z.string().min(10),
  email: z.string().email(),
  productInterest: z.string().optional(),
  quantityRange: z.string().optional(),
  message: z.string().optional(),
});

export async function POST(request: Request) {
  const auth = await requireType('B2B');
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { businessName, contactPerson, phone, email, productInterest, quantityRange, message } = parsed.data;

    const businessDetails = [
      productInterest && `Product: ${productInterest}`,
      quantityRange && `Qty: ${quantityRange}`,
      message,
    ]
      .filter(Boolean)
      .join('\n');

    const enquiry = await prisma.b2BEnquiry.create({
      data: {
        name: `${businessName} - ${contactPerson}`,
        contactNumber: phone,
        email,
        businessDetails: businessDetails || null,
        status: 'NEW',
      },
    });

    return NextResponse.json({ success: true, id: enquiry.id });
  } catch (error) {
    console.error('B2B enquiry error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
