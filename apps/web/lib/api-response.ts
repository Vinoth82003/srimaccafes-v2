import { NextResponse } from 'next/server';

interface SuccessResponseOptions {
  status?: number;
}

interface ErrorResponseOptions {
  status?: number;
  details?: Record<string, unknown>;
}

export function successResponse<T>(data: T, options: SuccessResponseOptions = {}) {
  const { status = 200 } = options;
  return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(message: string, options: ErrorResponseOptions = {}) {
  const { status = 500, details } = options;
  const body: Record<string, unknown> = { success: false, error: message };
  if (details) body.details = details;
  return NextResponse.json(body, { status });
}

export function createdResponse<T>(data: T) {
  return successResponse(data, { status: 201 });
}

export function noContentResponse() {
  return new NextResponse(null, { status: 204 });
}

export function paginatedResponse<T>(
  data: T[],
  meta: { page: number; limit: number; total: number; totalPages: number },
) {
  return NextResponse.json({
    success: true,
    data,
    meta,
  });
}
