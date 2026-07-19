import { NextRequest } from 'next/server';
import { handlers } from '@/lib/auth';

const { GET: nextAuthGET, POST: nextAuthPOST } = handlers;

export async function GET(request: NextRequest) {
  try {
    return await nextAuthGET(request);
  } catch (error) {
    console.error('NextAuth GET error:', error);
    return Response.json({ user: null }, { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    return await nextAuthPOST(request);
  } catch (error) {
    console.error('NextAuth POST error:', error);
    return Response.json({ error: 'Auth error' }, { status: 500 });
  }
}
