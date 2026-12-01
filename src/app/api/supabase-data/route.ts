import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { listWorkspace, mutateEntity } from '@/lib/data-access/febonic';
import { mutationBodySchema } from '@/lib/validation';
import { requireStaff } from '@/lib/auth/require-staff';

export async function GET(request: NextRequest) {
  const access = await requireStaff(request);
  if (!access.authorized) return access.response;
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = Number(searchParams.get('page') ?? '1');
    const pageSize = Number(searchParams.get('pageSize') ?? '100');
    const search = searchParams.get('search') ?? '';
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      return NextResponse.json({ error: 'Invalid pagination parameters.' }, { status: 400 });
    }
    return NextResponse.json(await listWorkspace({ page, pageSize, search }));
  } catch (error) {
    console.error('Supabase data load failed:', error);
    return NextResponse.json({ error: 'Unable to load workspace data.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const access = await requireStaff(request);
  if (!access.authorized) return access.response;
  try {
    const body = mutationBodySchema.parse(await request.json());
    const result = await mutateEntity(body.entity, body.action, body.data, body.id, {
      ...body.audit,
      actor: body.audit?.actor ?? access.staff.name,
      source: body.audit?.source ?? 'dashboard',
    });
    return NextResponse.json({ success: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to save changes.';
    if (error instanceof ZodError || message.includes(':') || message.includes('Invalid')) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    console.error('Supabase mutation failed:', error);
    return NextResponse.json({ error: 'Unable to save changes.' }, { status: 500 });
  }
}
