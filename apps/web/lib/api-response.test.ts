import { describe, it, expect } from 'vitest';
import { successResponse, errorResponse, createdResponse, paginatedResponse } from '@/lib/api-response';

describe('successResponse', () => {
  it('returns 200 with data by default', async () => {
    const res = successResponse({ id: 1 });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ success: true, data: { id: 1 } });
  });

  it('respects custom status', async () => {
    const res = successResponse('ok', { status: 202 });
    expect(res.status).toBe(202);
  });
});

describe('errorResponse', () => {
  it('returns 500 with error message by default', async () => {
    const res = errorResponse('Something went wrong');
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body).toEqual({ success: false, error: 'Something went wrong' });
  });

  it('includes details when provided', async () => {
    const res = errorResponse('Bad input', { status: 400, details: { field: 'email' } });
    const body = await res.json();
    expect(body.details).toEqual({ field: 'email' });
    expect(res.status).toBe(400);
  });
});

describe('createdResponse', () => {
  it('returns 201', async () => {
    const res = createdResponse({ id: 42 });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.id).toBe(42);
  });
});

describe('paginatedResponse', () => {
  it('includes meta in response', async () => {
    const meta = { page: 1, limit: 10, total: 55, totalPages: 6 };
    const res = paginatedResponse([{ id: 1 }, { id: 2 }], meta);
    const body = await res.json();
    expect(body.meta).toEqual(meta);
    expect(body.data).toHaveLength(2);
  });
});
