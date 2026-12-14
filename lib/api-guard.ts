import { NextRequest, NextResponse } from 'next/server';
import { getStatus } from './submission-window';
export const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
/** Same-origin check + server-side deadline enforcement. Returns an error response or null. */
export function guard(req: NextRequest) {
  const origin = req.headers.get('origin');
  if (!origin || new URL(origin).host !== req.headers.get('host')) return fail('Request not allowed.', 403);
  if (getStatus() !== 'open') return fail('Submissions are not open.', 403);
  return null;
}
