interface PagesContext {
  request: Request;
  env: Record<string, unknown>;
  params: Record<string, string | string[]>;
  waitUntil: (promise: Promise<unknown>) => void;
  next: () => Promise<Response>;
  data: Record<string, unknown>;
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  try {
    const formData = await context.request.formData();
    const hpTrap = ((formData.get('dw_hp_trap') as string) || '').trim();
    if (hpTrap.length > 0) {
      return new Response(JSON.stringify({ ok: true, refCode: 'DW-BOT-FILTERED', delivered: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      });
    }

    const refCode = (formData.get('refCode') as string) || `DW-${Date.now().toString(36).toUpperCase()}`;
    const name = (formData.get('name') as string) || 'Anonymous';
    const email = (formData.get('email') as string) || '';
    const phone = (formData.get('phone') as string) || '';
    const scopes = (formData.get('scopes') as string) || 'General Inquiry';
    const currency = (formData.get('currency') as string) || 'AUD';
    const budget = (formData.get('budget') as string) || '';
    const message = (formData.get('message') as string) || '';
    const auditWebsite = (formData.get('auditWebsite') as string) || '';
    const bookedSlot = (formData.get('bookedSlot') as string) || '';
    const selectedTemplate = (formData.get('selectedTemplate') as string) || '';
    const pageUrl = (formData.get('pageUrl') as string) || 'https://digitalworldau.com/';

    const emailSubject = `🚀 [NEW LEAD ${refCode}] ${name} — ${scopes} (${budget || 'Flexible'})`;
    const emailBody = `
New Project Inquiry Received via Digital World AU:

• Reference ID: ${refCode}
• Client Name: ${name}
• Client Email: ${email}
• Client Phone: ${phone || 'Not provided'}
• Services Requested: ${scopes}
• Budget: ${budget} ${currency}
• Selected Template Style: ${selectedTemplate || 'Custom Bespoke Design'}
• Audit Website URL: ${auditWebsite || 'Not provided'}
• 15-Min Call Slot (AEST/AEDT): ${bookedSlot || 'Not booked'}
• Source Page: ${pageUrl}

--- Message / Project Scope ---
${message || '(No extra notes)'}

---
Sent instantly from https://digitalworldau.com/
Recipient: papica777@gmail.com
Timestamp: ${new Date().toISOString()}
    `.trim();

    // Send via MailChannels Cloudflare Integration (Direct forward from Cloudflare Pages runtime)
    let emailSent = false;
    try {
      const mcResponse = await fetch('https://api.mailchannels.net/tx/v1/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalizations: [
            {
              to: [{ email: 'papica777@gmail.com', name: 'Digital World AU Admin' }],
              reply_to: { email: email || 'papica777@gmail.com', name: name },
            },
          ],
          from: { email: 'leads@digitalworldau.com', name: 'Digital World AU Website' },
          subject: emailSubject,
          content: [
            {
              type: 'text/plain',
              value: emailBody,
            },
          ],
        }),
      });
      if (mcResponse.ok || mcResponse.status === 202) {
        emailSent = true;
      }
    } catch {
      emailSent = false;
    }

    return new Response(
      JSON.stringify({
        ok: true,
        refCode,
        delivered: emailSent,
        recipient: 'papica777@gmail.com',
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ ok: false, error: errorMsg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
