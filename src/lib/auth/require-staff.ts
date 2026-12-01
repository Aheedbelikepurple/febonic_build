import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

type StaffIdentity = {
  authUserId: string;
  staffId: string;
  name: string;
  role: 'OWNER' | 'PRODUCTION' | 'DELIVERY_COORDINATOR';
};

function serverClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('Supabase server configuration is missing.');
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function requireStaff(request: NextRequest): Promise<
  { authorized: true; staff: StaffIdentity } |
  { authorized: false; response: NextResponse }
> {
  if (process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEMO_AUTH === 'true') {
    return {
      authorized: true,
      staff: {
        authUserId: 'local-demo-user',
        staffId: 'local-demo-staff',
        name: 'Local Demo Owner',
        role: 'OWNER',
      },
    };
  }

  const authorization = request.headers.get('authorization');
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
  if (!token) {
    return {
      authorized: false,
      response: NextResponse.json({ error: 'Authentication required.' }, {
        status: 401,
        headers: { 'WWW-Authenticate': 'Bearer', 'Cache-Control': 'no-store' },
      }),
    };
  }

  try {
    const client = serverClient();
    const { data: authData, error: authError } = await client.auth.getUser(token);
    if (authError || !authData.user) {
      return { authorized: false, response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }) };
    }

    const { data: staff, error: staffError } = await client
      .from('users')
      .select('id, name, role, is_active')
      .eq('auth_user_id', authData.user.id)
      .eq('is_active', true)
      .maybeSingle();
    if (staffError || !staff) {
      return { authorized: false, response: NextResponse.json({ error: 'Staff access is not enabled for this user.' }, { status: 403 }) };
    }

    return {
      authorized: true,
      staff: {
        authUserId: authData.user.id,
        staffId: String(staff.id),
        name: String(staff.name),
        role: staff.role as StaffIdentity['role'],
      },
    };
  } catch (error) {
    console.error('Staff authentication failed:', error);
    return { authorized: false, response: NextResponse.json({ error: 'Authentication unavailable.' }, { status: 503 }) };
  }
}
