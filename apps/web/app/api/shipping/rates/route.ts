import { NextResponse } from 'next/server';
import { z } from 'zod';
import { calculateShippingRate, isValidPincode } from '@/lib/shipping/rates';

const ratesSchema = z.object({
  pincode: z.string().length(6),
  state: z.string().min(1),
  paymentMethod: z.enum(['RAZORPAY', 'COD']),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ratesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { pincode, state, paymentMethod } = parsed.data;

    if (!isValidPincode(pincode)) {
      return NextResponse.json(
        { error: 'Invalid pincode format' },
        { status: 400 },
      );
    }

    const rate = calculateShippingRate(pincode, state, paymentMethod);

    return NextResponse.json({
      zone: rate.zone,
      ratePaise: rate.ratePaise,
      codSurchargePaise: rate.codSurchargePaise,
      totalShippingPaise: rate.ratePaise + rate.codSurchargePaise,
      estimatedDays: rate.estimatedDays,
    });
  } catch (error) {
    console.error('Shipping rates error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
