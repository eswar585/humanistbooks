// ============================================================================
// MANAVA VIKASA VEDIKA - Supabase Edge Function: send-order-email
// Deploy via: supabase functions deploy send-order-email
// Set secret: supabase secrets set RESEND_API_KEY=re_xxxxxxxxx
// ============================================================================

import { serve } from 'https://deno.land/std@0.208.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailPayload {
  type: 'new_order' | 'order_accepted' | 'order_rejected';
  orderReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  totalAmount: number;
  items?: Array<{ title: string; quantity: number; unitPrice: number }>;
  rejectionReason?: string;
  organisationName?: string;
  contactEmail?: string;
  contactPhone?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const fromEmail = Deno.env.get('FROM_EMAIL') || 'MANAVA VIKASA VEDIKA <onboarding@resend.dev>';

    if (!resendApiKey) {
      return new Response(
        JSON.stringify({ skipped: true, message: 'RESEND_API_KEY not configured.' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const payload: EmailPayload = await req.json();
    const orgName = payload.organisationName || 'MANAVA VIKASA VEDIKA';
    const adminEmail = payload.contactEmail || 'contact@manavavikasavedika.org';

    let to = payload.customerEmail;
    let subject = '';
    let html = '';

    if (payload.type === 'new_order') {
      to = adminEmail;
      subject = `New Book Order Received — ${payload.orderReference}`;
      const itemsList = (payload.items || [])
        .map((i) => `<li>${i.title} — Qty: ${i.quantity} (₹${i.unitPrice * i.quantity})</li>`)
        .join('');
      html = `
        <div style="font-family: Georgia, serif; color: #24211F; max-width: 600px;">
          <h2 style="color: #5C0F1B;">New Book Order Received</h2>
          <p><strong>Order Reference:</strong> ${payload.orderReference}</p>
          <p><strong>Customer:</strong> ${payload.customerName} (${payload.customerPhone || ''})</p>
          <p><strong>Email:</strong> ${payload.customerEmail}</p>
          <p><strong>Total Amount:</strong> ₹${payload.totalAmount}</p>
          <ul>${itemsList}</ul>
          <p>Please log in to the Admin Dashboard to verify the UPI payment screenshot and accept or reject the order.</p>
        </div>
      `;
    } else if (payload.type === 'order_accepted') {
      subject = `Order Confirmed & Accepted — ${payload.orderReference}`;
      html = `
        <div style="font-family: Georgia, serif; color: #24211F; max-width: 600px;">
          <h2 style="color: #5C0F1B;">Order Verified &amp; Accepted</h2>
          <p>Dear ${payload.customerName},</p>
          <p>Thank you for ordering from <strong>${orgName}</strong>. Your payment has been verified and your order <strong>${payload.orderReference}</strong> has been <strong>Accepted</strong>.</p>
          <p><strong>Total Paid:</strong> ₹${payload.totalAmount}</p>
          <p>Warm regards,<br/>${orgName}<br/>${adminEmail} | ${payload.contactPhone || ''}</p>
        </div>
      `;
    } else if (payload.type === 'order_rejected') {
      subject = `Update Regarding Your Order — ${payload.orderReference}`;
      html = `
        <div style="font-family: Georgia, serif; color: #24211F; max-width: 600px;">
          <h2 style="color: #721523;">Order Could Not Be Accepted</h2>
          <p>Dear ${payload.customerName},</p>
          <p>Unfortunately, we could not accept your order <strong>${payload.orderReference}</strong> after reviewing the submitted payment details.</p>
          <p><strong>Reason:</strong> ${payload.rejectionReason || 'Payment reference could not be verified.'}</p>
          <p>For assistance, please contact us at ${adminEmail} or ${payload.contactPhone || ''}.</p>
        </div>
      `;
    } else {
      return new Response(
        JSON.stringify({ error: 'Invalid email type.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject,
        html,
      }),
    });

    const result = await res.json();
    return new Response(JSON.stringify(result), {
      status: res.ok ? 200 : 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
