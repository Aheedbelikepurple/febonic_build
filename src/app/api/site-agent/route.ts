import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireStaff } from '@/lib/auth/require-staff';
import { answerSiteAgentQuestion } from '@/lib/data-access/febonic';
import { siteAgentRequestSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  const access = await requireStaff(request);
  if (!access.authorized) return access.response;

  try {
    const body = siteAgentRequestSchema.parse(await request.json());
    const result = await answerSiteAgentQuestion(body.message);
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: 'Invalid Site Agent request.' }, { status: 400 });
    console.error('Site Agent request failed:', error);
    return NextResponse.json({ error: 'The Site Agent could not access the connected workspace.' }, { status: 502 });
  }
}
