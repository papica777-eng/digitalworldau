// Fallback Pages Function when accessed outside the custom domain Worker route (*.pages.dev).
// Production traffic on digitalworldau.com/api/inquiry* is routed directly to workers/leads-worker.

interface PagesContext {
  request: Request;
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  try {
    const formData = await context.request.formData();
    const hpTrap = String(formData.get('dw_hp_trap') || '').trim();
    if (hpTrap.length > 0) {
      return new Response(
        JSON.stringify({ ok: true, refCode: 'DW-BOT-FILTERED', delivered: true, stored: false }),
        { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    const refCode = String(formData.get('refCode') || `DW-${Date.now().toString(36).toUpperCase()}`);
    // Do not pretend MailChannels delivered; let the frontend activate instant direct handoff
    return new Response(
      JSON.stringify({
        ok: false,
        refCode,
        delivered: false,
        stored: false,
        error: 'Preview environment without Worker mail binding — use direct WhatsApp or Email handoff.',
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      }
    );
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }
};
