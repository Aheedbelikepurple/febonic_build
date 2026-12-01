import { NextRequest, NextResponse } from 'next/server';
import { statusEmailRequestSchema } from '@/lib/validation';
import { requireStaff } from '@/lib/auth/require-staff';

function isNonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export async function POST(request: NextRequest) {
  const access = await requireStaff(request);
  if (!access.authorized) return access.response;
  try {
    const body = statusEmailRequestSchema.parse(await request.json());

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.ORDER_EMAIL_FROM;
    const recipient = process.env.ORDER_STATUS_TEST_RECIPIENT || body.customerEmail;
    if (!isNonEmpty(apiKey) || !isNonEmpty(from) || !isNonEmpty(recipient)) {
      return NextResponse.json(
        { error: 'Email is not configured. Set RESEND_API_KEY, ORDER_EMAIL_FROM, and a recipient email.' },
        { status: 503 },
      );
    }

    const greeting = body.customerName ? `Hi ${body.customerName},` : 'Hello,';
    const subject = `Order ${body.orderId} status update: ${body.newStatus}`;
    const text = [
      greeting,
      '',
      `The status of your ${body.productName || 'order'} (${body.orderId}) has been updated${body.oldStatus ? ` from ${body.oldStatus}` : ''} to ${body.newStatus}.`,
      '',
      'Thank you,',
      'Febonic',
    ].join('\n');

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        subject,
        text,
      }),
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: result.message || 'Email provider rejected the message.' },
        { status: 502 },
      );
    }

    const result = await response.json().catch(() => ({}));
    return NextResponse.json({ success: true, id: result.id ?? null, recipient });
  } catch (error) {
    console.error('Order status email failed:', error);
    return NextResponse.json({ error: 'Unable to send order status email.' }, { status: 500 });
  }
}
