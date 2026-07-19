import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-utils';
import { mergeGuestCart } from '@/lib/cart';

export async function POST(request: NextRequest) {
  const authResult = await requireAuth();
  if (authResult.error) return authResult.error;

  try {
    const sessionId = request.cookies.get('session_id')?.value;
    if (!sessionId) {
      return NextResponse.json({ merged: false });
    }

    await mergeGuestCart(authResult.user.id, sessionId);
    return NextResponse.json({ merged: true });
  } catch (error) {
    console.error('Cart merge error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
