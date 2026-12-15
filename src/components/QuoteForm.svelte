<script lang="ts">
  import { BUDGET_TIERS, WEBSITE_TEMPLATES, type TemplateBlueprint } from '../data/agencyData';
  import { currencyStore } from '../lib/currency.svelte';
  import { generateInquiryRef, validateBriefAttachment } from '../lib/wasm';

  type FormMode = 'audit' | 'quote' | 'call';

  const SCOPE_OPTIONS = [
    'Speed & Conversion Sprint (A$750)',
    'UI/UX & Web Design',
    'E-Commerce Store',
    'Custom Development',
    'SEO & Paid Growth',
  ];

  const MELBOURNE_TZ = 'Australia/Melbourne';
  const CALL_TIMES = ['09:00', '09:30', '10:00', '16:30', '17:00', '17:30', '18:00', '18:30'];

  interface CallDay {
    isoDate: string;
    label: string;
    shortDay: string;
  }

  function melbourneInstantFromSlot(isoDate: string, hhmm: string): Date {
    const [y, m, d] = isoDate.split('-').map(Number);
    const [hh, mm] = hhmm.split(':').map(Number);
    const approxUtc = Date.UTC(y, m - 1, d, hh, mm, 0);
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: MELBOURNE_TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date(approxUtc));
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== 'literal') map[p.type] = Number(p.value);
    }
    const melAsUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour === 24 ? 0 : map.hour, map.minute, 0);
    const offsetMs = melAsUtc - approxUtc;
    return new Date(approxUtc - offsetMs);
  }

  function buildNextBusinessDays(): CallDay[] {
    const days: CallDay[] = [];
    const now = new Date();
    let cursor = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    while (days.length < 5) {
      const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: MELBOURNE_TZ }).format(cursor);
      const weekday = new Intl.DateTimeFormat('en-AU', { timeZone: MELBOURNE_TZ, weekday: 'short' }).format(cursor);
      if (weekday !== 'Sat' && weekday !== 'Sun' && !days.some((d) => d.isoDate === isoDate)) {
        const label = new Intl.DateTimeFormat('en-AU', {
          timeZone: MELBOURNE_TZ,
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }).format(cursor);
        days.push({ isoDate, label, shortDay: weekday });
      }
      cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000);
    }
    return days;
  }

  function formatCalendarTimestamp(date: Date): string {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }

  let {
    defaultScope = 'UI/UX & Web Design',
    defaultMode,
    eyebrow = 'Start a Conversation',
    heading = 'Free 48-Hour Audit, Quote, or 15-Min Call.',
  }: {
    defaultScope?: string;
    defaultMode?: FormMode;
    eyebrow?: string;
    heading?: string;
  } = $props();

  let formMode = $state<FormMode>(
    defaultMode ?? (defaultScope === 'Free 48-Hour Website Audit' ? 'audit' : 'quote')
  );
  let selectedScopes = $state<string[]>(
    defaultScope === 'Free 48-Hour Website Audit' ? ['UI/UX & Web Design'] : [defaultScope]
  );
  let selectedTemplateId = $state<string>('custom');
  let showTemplatePicker = $state(false);
  let showBriefUpload = $state(false);
  let auditUrlInputEl: HTMLInputElement | undefined = $state();
  let auditEmailInputEl: HTMLInputElement | undefined = $state();
  let selectedTemplateObj = $derived(
    WEBSITE_TEMPLATES.find((t) => t.id === selectedTemplateId) || null
  );
  let selectedTemplateLabel = $derived(
    selectedTemplateObj
      ? `${selectedTemplateObj.name} (${selectedTemplateObj.industry} — ${selectedTemplateObj.startingPriceAud})`
      : 'Custom Bespoke Design'
  );
  let name = $state('');
  let email = $state('');
  let phone = $state('');
  let budgetIndex = $state(1);
  let message = $state('');
  let hpTrap = $state('');
  let auditWebsite = $state('');
  let acceptedPrivacy = $state(false);
  let dragging = $state(false);
  let copiedEmail = $state(false);

  const upcomingDays = buildNextBusinessDays();
  let selectedDayIso = $state<string>(upcomingDays[0]?.isoDate || '');
  let selectedTime = $state<string>('09:30');
  let visitorTz = $state<string>(MELBOURNE_TZ);

  let selectedInstant = $derived(
    selectedDayIso ? melbourneInstantFromSlot(selectedDayIso, selectedTime) : new Date()
  );
  let melbourneSlotText = $derived(
    new Intl.DateTimeFormat('en-AU', {
      timeZone: MELBOURNE_TZ,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZoneName: 'short',
    }).format(selectedInstant)
  );
  let visitorLocalSlotText = $derived(
    visitorTz === MELBOURNE_TZ || visitorTz === 'Australia/Sydney'
      ? ''
      : new Intl.DateTimeFormat('en-AU', {
          timeZone: visitorTz,
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          timeZoneName: 'short',
        }).format(selectedInstant)
  );

  let attachmentFile = $state<File | null>(null);
  let attachmentName = $state('');
  let attachmentKind = $state('');
  let attachmentError = $state('');

  let formError = $state('');
  let submittedRef = $state('');
  let deliveryChannel = $state('');
  let submittedSummary = $state('');
  let submittedMailto = $state('');
  let submittedWhatsAppAu = $state('');
  let submittedWhatsAppEu = $state('');
  let submittedCalendarUrl = $state('');
  let submittedHeadline = $state('');
  let submitting = $state(false);

  function toggleScope(scope: string) {
    if (selectedScopes.includes(scope)) {
      selectedScopes = selectedScopes.filter((s) => s !== scope);
    } else {
      selectedScopes = [...selectedScopes, scope];
    }
  }

  function copyEmail() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText('hello@digitalworldau.com');
      copiedEmail = true;
      setTimeout(() => {
        copiedEmail = false;
      }, 2200);
    }
  }

  $effect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) visitorTz = tz;
    } catch {
      visitorTz = MELBOURNE_TZ;
    }

    const onDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const auditTrigger = target.closest('[data-preset-audit]');
      if (auditTrigger) {
        formMode = 'audit';
        formError = '';
        setTimeout(() => auditUrlInputEl?.focus(), 260);
        return;
      }

      const callTrigger = target.closest('[data-preset-call]');
      if (callTrigger) {
        formMode = 'call';
        formError = '';
        return;
      }

      const quoteTrigger = target.closest('[data-preset-quote]');
      if (quoteTrigger) {
        formMode = 'quote';
        formError = '';
        return;
      }

      const serviceTrigger = target.closest('[data-preset-service]') as HTMLElement | null;
      if (serviceTrigger) {
        const preset = serviceTrigger.dataset.presetService;
        const budgetRaw = serviceTrigger.dataset.presetBudget;
        if (preset === 'Free 48-Hour Website Audit') {
          formMode = 'audit';
          formError = '';
          setTimeout(() => auditUrlInputEl?.focus(), 260);
          return;
        }
        formMode = 'quote';
        formError = '';
        if (preset && !selectedScopes.includes(preset)) {
          selectedScopes = [preset, ...selectedScopes];
        }
        if (budgetRaw !== undefined) {
          const parsed = Number.parseInt(budgetRaw, 10);
          if (!Number.isNaN(parsed) && parsed >= 0 && parsed < BUDGET_TIERS.length) {
            budgetIndex = parsed;
          }
        }
      }
    };

    const onTemplateSelect = (ev: Event) => {
      const tpl = (ev as CustomEvent<TemplateBlueprint>).detail;
      if (!tpl) return;
      formMode = 'quote';
      selectedTemplateId = tpl.id;
      showTemplatePicker = true;
      budgetIndex = tpl.suggestedBudgetIndex;
      if (tpl.suggestedScope && !selectedScopes.includes(tpl.suggestedScope)) {
        selectedScopes = [tpl.suggestedScope, ...selectedScopes];
      }
      submittedRef = '';
      formError = '';
    };

    const onPresetAuditUrl = (ev: Event) => {
      const detail = (ev as CustomEvent<{ url?: string }>).detail;
      if (!detail?.url) return;
      formMode = 'audit';
      auditWebsite = detail.url;
      submittedRef = '';
      formError = '';
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setTimeout(() => auditEmailInputEl?.focus(), 320);
    };

    const onFlagshipSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{
        name?: string;
        domain?: string;
        scope?: string;
        budgetIndex?: number;
        label?: string;
      }>).detail;
      if (!detail?.name) return;
      formMode = 'quote';
      if (typeof detail.budgetIndex === 'number' && detail.budgetIndex >= 0 && detail.budgetIndex < BUDGET_TIERS.length) {
        budgetIndex = detail.budgetIndex;
      }
      if (detail.scope && !selectedScopes.includes(detail.scope)) {
        selectedScopes = [detail.scope, ...selectedScopes];
      }
      const refLine = `Flagship reference: ${detail.label || detail.name} (${detail.domain || ''})`;
      if (!message.includes(detail.name)) {
        message = message.trim() ? `${refLine}\n${message}` : `${refLine}\n`;
      }
      submittedRef = '';
      formError = '';
    };

    window.addEventListener('dw:select-template', onTemplateSelect);
    window.addEventListener('dw:select-flagship', onFlagshipSelect);
    window.addEventListener('dw:preset-audit-url', onPresetAuditUrl);
    document.addEventListener('click', onDocumentClick);
    return () => {
      window.removeEventListener('dw:select-template', onTemplateSelect);
      window.removeEventListener('dw:select-flagship', onFlagshipSelect);
      window.removeEventListener('dw:preset-audit-url', onPresetAuditUrl);
      document.removeEventListener('click', onDocumentClick);
    };
  });

  async function processFile(file: File | undefined) {
    attachmentError = '';
    attachmentFile = null;
    attachmentName = '';
    attachmentKind = '';
    if (!file) return;

    const result = await validateBriefAttachment(file);
    if (!result.valid) {
      attachmentError = 'Unsupported file or exceeds 10MB limit. Allowed: .pdf, .doc, .docx, .png, .jpg.';
      return;
    }
    attachmentFile = file;
    attachmentName = `${file.name} (${(file.size / 1024).toFixed(0)} KB)`;
    attachmentKind = result.kind.toUpperCase();
  }

  function onFileInput(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    void processFile(input.files?.[0]);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    dragging = false;
    void processFile(e.dataTransfer?.files?.[0]);
  }

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    formError = '';

    if (formMode === 'audit') {
      if (auditWebsite.trim().length < 3) {
        formError = 'Please enter your current website URL so we can run your audit.';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        formError = 'Please enter a valid email address to receive your audit.';
        return;
      }
    } else {
      if (name.trim().length < 2) {
        formError = 'Please enter your full name.';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        formError = 'Please enter a valid work email address.';
        return;
      }
      if (!acceptedPrivacy) {
        formError = 'Please accept our Privacy Policy before submitting.';
        return;
      }
    }

    submitting = true;
    try {
      const cleanedHost = auditWebsite
        .trim()
        .replace(/^https?:\/\//i, '')
        .split('/')[0] || 'your website';
      const effectiveName = formMode === 'audit' ? `Website Audit (${cleanedHost})` : name.trim();
      const scopesText =
        formMode === 'audit'
          ? 'Free 48-Hour Website Audit'
          : formMode === 'call'
            ? '15-Min Discovery Call (AEST/AEDT)'
            : selectedScopes.join(', ') || 'Custom Scope';
      const budgetText =
        formMode === 'audit'
          ? 'Complimentary (A$0)'
          : formMode === 'call'
            ? 'Discovery Call (15 Min)'
            : currencyStore.getTierLabelFor(budgetIndex, 'AUD');
      const fullSlotLabel =
        formMode === 'call'
          ? `${melbourneSlotText}${visitorLocalSlotText ? ` (${visitorLocalSlotText} your local time)` : ''}`
          : '';

      const refCode = await generateInquiryRef(effectiveName, email.trim(), budgetIndex + 1);
      const summaryLines = [
        `Reference: ${refCode}`,
        `Name: ${effectiveName}`,
        `Email: ${email.trim()}`,
        phone.trim() ? `Phone: ${phone.trim()}` : '',
        formMode === 'audit' ? `Audit Website URL: ${auditWebsite.trim()}` : '',
        formMode === 'call' ? `Requested 15-Min Slot: ${fullSlotLabel}` : '',
        `Services: ${scopesText}`,
        `Investment / Scope: ${budgetText}`,
        formMode === 'quote' ? `Selected Template Style: ${selectedTemplateLabel}` : '',
        attachmentName ? `Attachment Verified: ${attachmentName}` : '',
        '',
        formMode === 'audit'
          ? `Requested Free 48-Hour Website Audit for: ${auditWebsite.trim()}`
          : formMode === 'call'
            ? `Discovery call requested for ${fullSlotLabel}. ${message.trim()}`
            : message.trim() || '(No additional notes)',
      ].filter(Boolean);
      const summaryBody = summaryLines.join('\n');
      submittedMailto = `mailto:hello@digitalworldau.com?subject=${encodeURIComponent(`[${refCode}] ${scopesText} — ${effectiveName}`)}&body=${encodeURIComponent(summaryBody)}`;
      submittedWhatsAppAu = `https://wa.me/61423269586?text=${encodeURIComponent(summaryBody)}`;
      submittedWhatsAppEu = `https://wa.me/359896849882?text=${encodeURIComponent(summaryBody)}`;

      if (formMode === 'call') {
        const endInstant = new Date(selectedInstant.getTime() + 15 * 60 * 1000);
        const datesParam = `${formatCalendarTimestamp(selectedInstant)}/${formatCalendarTimestamp(endInstant)}`;
        submittedCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Digital World AU — 15-Min Strategy Call (${effectiveName})`)}&dates=${datesParam}&details=${encodeURIComponent(`Discovery call regarding ${scopesText}.\nAU Desk: +61 423 269 586\nRef: ${refCode}`)}&location=${encodeURIComponent('Google Meet / Phone (+61 423 269 586)')}`;
        submittedHeadline = `Call slot reserved: ${melbourneSlotText}`;
      } else if (formMode === 'audit') {
        submittedHeadline = `Audit requested for ${cleanedHost}.`;
      } else {
        submittedHeadline = `Thank you, ${effectiveName}.`;
      }
      submittedSummary = scopesText;

      const fd = new FormData();
      fd.set('refCode', refCode);
      fd.set('name', effectiveName);
      fd.set('email', email.trim());
      fd.set('phone', phone.trim());
      fd.set('scopes', scopesText);
      fd.set('currency', 'AUD');
      fd.set('budget', budgetText);
      fd.set(
        'message',
        formMode === 'audit'
          ? `Free 48-Hour Website Audit requested for: ${auditWebsite.trim()}`
          : formMode === 'call'
            ? `15-Min Discovery Call booked for ${fullSlotLabel}.\n${message.trim()}`.trim()
            : message.trim()
      );
      if (auditWebsite.trim()) fd.set('auditWebsite', auditWebsite.trim());
      if (fullSlotLabel) fd.set('bookedSlot', fullSlotLabel);
      if (formMode === 'quote') fd.set('selectedTemplate', selectedTemplateLabel);
      fd.set('dw_hp_trap', hpTrap);
      if (typeof window !== 'undefined') {
        fd.set('pageUrl', window.location.href);
      }
      if (attachmentFile && formMode === 'quote') {
        fd.set('attachment', attachmentFile, attachmentFile.name);
      }

      let serverDelivered = false;
      try {
        const isProdDomain =
          typeof window !== 'undefined' &&
          (window.location.hostname === 'digitalworldau.com' ||
            window.location.hostname === 'www.digitalworldau.com');
        const apiBase = isProdDomain ? '' : 'https://digitalworldau.com';
        const res = await fetch(`${apiBase}/api/inquiry`, {
          method: 'POST',
          body: fd,
        });
        if (res.ok) {
          const json = (await res.json()) as {
            ok?: boolean;
            refCode?: string;
            delivered?: boolean;
            stored?: boolean;
          };
          if (json.ok && (json.delivered || json.stored)) {
            serverDelivered = true;
            submittedRef = json.refCode || refCode;
            deliveryChannel = json.delivered
              ? 'Direct Studio Inbox & Instant Alert'
              : 'Logged in Studio Queue';
          }
        }
      } catch {
        serverDelivered = false;
      }

      if (!serverDelivered) {
        submittedRef = refCode;
        deliveryChannel = 'Direct App Handoff';
      }

      const w = window as unknown as {
        gtag?: (...args: unknown[]) => void;
        dataLayer?: Record<string, unknown>[];
        __dwTracking?: { gadsId?: string; leadLabel?: string };
      };
      // Standard Google Tag Manager (GTM) dataLayer push with Enhanced Conversions user_data
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({
        event: 'lead_form_submit',
        lead_type: scopesText,
        estimated_budget: budgetText,
        currency: 'AUD',
        user_data: {
          email: email.trim().toLowerCase(),
          phone_number: phone.trim() || undefined,
        },
      });

      if (typeof w.gtag === 'function') {
        if (email.trim() || phone.trim()) {
          w.gtag('set', 'user_data', {
            email: email.trim().toLowerCase(),
            phone_number: phone.trim() || undefined,
          });
        }
        w.gtag('event', 'generate_lead', {
          currency: 'AUD',
          event_label: scopesText,
        });
        const gadsId = w.__dwTracking?.gadsId || 'AW-18599905732';
        const leadLabel = w.__dwTracking?.leadLabel || 'TGW8CObs6sAdEMSTkKVF';
        if (gadsId && leadLabel) {
          w.gtag('event', 'conversion', {
            send_to: `${gadsId}/${leadLabel}`,
            value: 1.0,
            currency: 'AUD',
          });
        }
      }
    } finally {
      submitting = false;
    }
  }
</script>

<section class="section contact-section" id="contact" aria-labelledby="contact-heading">
  <div class="contact-ambient-silk" aria-hidden="true">
    <img src="/media/silk-frame-glow.webp" alt="" loading="lazy" decoding="async" />
  </div>
  <div class="container contact-grid">
    <div class="contact-info" data-reveal>
      <span class="eyebrow">{eyebrow}</span>
      <h2 class="section-title" id="contact-heading">{heading}</h2>
      <p class="section-lead">
        Choose the fastest path for your business: run a 2-field Free 48-Hour Website Audit, book a 15-minute discovery call in Australian Eastern Time (AEST/AEDT), or request a fixed-scope AUD proposal.
      </p>

      <div class="contact-cards">
        <div class="info-pill info-pill--email">
          <div>
            <span>Direct Studio Desk</span>
            <a href="mailto:hello@digitalworldau.com">hello@digitalworldau.com</a>
          </div>
          <button type="button" class="copy-email-btn" onclick={copyEmail}>
            {copiedEmail ? '✓ Copied' : 'Copy Email'}
          </button>
        </div>
        <div class="info-pill info-pill--phone">
          <div>
            <span>Australian Client Desk (Melbourne &amp; Sydney)</span>
            <small>Local AU Partner Liaison • Serving VIC, NSW &amp; Nationwide</small>
          </div>
          <a href="tel:+61423269586" class="phone-handset-btn" aria-label="Call Australia Desk (+61 423 269 586)" title="Call Australia Desk">
            <svg class="handset-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
            </svg>
            <span>AU Call Direct</span>
          </a>
        </div>
        <div class="info-pill info-pill--phone">
          <div>
            <span>Senior Engineering HQ (European Union)</span>
            <small>6 Trapezitsa St, 8200 Pomorie &amp; Sofia, Bulgaria (EU)</small>
          </div>
          <a href="tel:+359896849882" class="phone-handset-btn phone-handset-btn--eu" aria-label="Call EU Desk (+359 896 849 882)" title="Call EU Desk">
            <svg class="handset-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
            </svg>
            <span>EU Desk</span>
          </a>
        </div>
        <div class="info-pill">
          <span>Overnight Build Advantage</span>
          <strong>Progress Ready Every Melbourne Morning (AEST / EET)</strong>
        </div>
      </div>
    </div>

    <div class="beam-frame" data-reveal>
      <div class="form-card" data-glow-card>
        {#if submittedRef}
          <div class="success-box" role="status">
            <span class="pill-badge">✓ Delivered • {deliveryChannel}</span>
            <h3>{submittedHeadline}</h3>
            <p>
              Your request ({submittedSummary}) has been delivered directly to our team under reference <code class="ref-code">{submittedRef}</code>. We will reply to <strong>{email}</strong> promptly—or connect immediately below.
            </p>
            <div class="success-actions">
              {#if submittedCalendarUrl}
                <a href={submittedCalendarUrl} target="_blank" rel="noopener" class="btn btn-primary">
                  Add to Google Calendar ↗
                </a>
              {/if}
              <a href={submittedWhatsAppAu} target="_blank" rel="noopener" class={submittedCalendarUrl ? 'btn btn-ghost' : 'btn btn-primary'}>
                WhatsApp Australia (+61) ↗
              </a>
              <a href={submittedWhatsAppEu} target="_blank" rel="noopener" class="btn btn-ghost">
                WhatsApp Europe (+359) ↗
              </a>
              {#if deliveryChannel !== 'Direct Studio Inbox & Instant Alert'}
                <a href={submittedMailto} class="btn btn-ghost">
                  Send via Email App ↗
                </a>
              {/if}
            </div>
            <button
              type="button"
              class="btn btn-ghost"
              onclick={() => {
                submittedRef = '';
                deliveryChannel = '';
                submittedCalendarUrl = '';
                message = '';
                attachmentFile = null;
                attachmentName = '';
              }}
            >
              Submit Another Request
            </button>
          </div>
        {:else}
          <div class="mode-tabs" role="tablist" aria-label="Choose inquiry type">
            <button
              type="button"
              role="tab"
              aria-selected={formMode === 'audit'}
              class:active={formMode === 'audit'}
              onclick={() => { formMode = 'audit'; formError = ''; }}
            >
              Free 48h Audit
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={formMode === 'quote'}
              class:active={formMode === 'quote'}
              onclick={() => { formMode = 'quote'; formError = ''; }}
            >
              Request Quote
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={formMode === 'call'}
              class:active={formMode === 'call'}
              onclick={() => { formMode = 'call'; formError = ''; }}
            >
              Book 15-Min Call
            </button>
          </div>

          <form onsubmit={onSubmit} novalidate>
            <input
              type="text"
              id="dw-hp-trap"
              name="dw_hp_trap"
              tabindex="-1"
              autocomplete="new-password"
              aria-hidden="true"
              class="honeypot-field"
              bind:value={hpTrap}
            />

            {#if formMode === 'audit'}
              <div class="audit-intro">
                <strong>2-Field Express Audit — 15 Seconds to Submit</strong>
                <span>Paste your website URL and email. Our team audits mobile speed, Google Ads leaks &amp; SEO within 48 hours.</span>
              </div>

              <label class="field">
                <span>Current Website URL *</span>
                <input
                  type="url"
                  required
                  placeholder="https://yourbusiness.com.au"
                  bind:this={auditUrlInputEl}
                  bind:value={auditWebsite}
                />
              </label>

              <label class="field">
                <span>Email to Receive Your Audit *</span>
                <input
                  type="email"
                  required
                  placeholder="you@company.com.au"
                  bind:this={auditEmailInputEl}
                  bind:value={email}
                />
              </label>

              {#if formError}
                <p class="error-msg" role="alert">{formError}</p>
              {/if}

              <button type="submit" class="btn btn-primary submit-btn" disabled={submitting}>
                {submitting ? 'Submitting URL...' : 'Send My Free 48-Hour Audit →'}
              </button>

              <p class="audit-legal-note">
                Zero obligation or sales spam. Covered by our <a href="/privacy">Privacy Policy</a>.
              </p>
            {:else if formMode === 'call'}
              <div class="call-scheduler">
                <div class="call-tz-header">
                  <strong>Select a 15-Min Discovery Call Slot</strong>
                  <span>Melbourne / Sydney Time (AEST / AEDT)</span>
                </div>

                <div class="call-days" role="group" aria-label="Select business day">
                  {#each upcomingDays as day}
                    <button
                      type="button"
                      class="slot-chip"
                      aria-pressed={selectedDayIso === day.isoDate}
                      class:selected={selectedDayIso === day.isoDate}
                      onclick={() => (selectedDayIso = day.isoDate)}
                    >
                      {day.label}
                    </button>
                  {/each}
                </div>

                <div class="call-times" role="group" aria-label="Select Melbourne time slot">
                  {#each CALL_TIMES as t}
                    <button
                      type="button"
                      class="slot-chip"
                      aria-pressed={selectedTime === t}
                      class:selected={selectedTime === t}
                      onclick={() => (selectedTime = t)}
                    >
                      {t}
                    </button>
                  {/each}
                </div>

                <div class="call-preview">
                  <span>Selected Time: <strong>{melbourneSlotText}</strong></span>
                  {#if visitorLocalSlotText}
                    <small>Your local timezone: {visitorLocalSlotText}</small>
                  {/if}
                </div>
              </div>

              <div class="form-row-2">
                <label class="field">
                  <span>Full Name *</span>
                  <input type="text" required placeholder="Olivia Bennett" bind:value={name} />
                </label>
                <label class="field">
                  <span>Work Email *</span>
                  <input type="email" required placeholder="olivia@company.com.au" bind:value={email} />
                </label>
              </div>

              <label class="field">
                <span>Phone Number (Optional — for call / WhatsApp backup)</span>
                <input type="tel" placeholder="+61 400 000 000" bind:value={phone} />
              </label>

              <label class="checkbox-field">
                <input type="checkbox" bind:checked={acceptedPrivacy} />
                <span>
                  I agree to the <a href="/privacy">Privacy Policy</a> and <a href="/terms">Terms of Engagement</a>.
                </span>
              </label>

              {#if formError}
                <p class="error-msg" role="alert">{formError}</p>
              {/if}

              <button type="submit" class="btn btn-primary submit-btn" disabled={submitting}>
                {submitting ? 'Reserving Slot...' : `Confirm 15-Min Call (${melbourneSlotText.split(',')[0]}) →`}
              </button>
            {:else}
              <div class="scope-group">
                <span class="scope-label">What can we help you build?</span>
                <div class="scope-pills">
                  {#each SCOPE_OPTIONS as scope}
                    <button
                      type="button"
                      class:selected={selectedScopes.includes(scope)}
                      onclick={() => toggleScope(scope)}
                    >
                      {scope}
                    </button>
                  {/each}
                </div>
              </div>

              <div class="form-row-2">
                <label class="field">
                  <span>Full Name *</span>
                  <input type="text" required placeholder="Olivia Bennett" bind:value={name} />
                </label>
                <label class="field">
                  <span>Work Email *</span>
                  <input type="email" required placeholder="olivia@company.com.au" bind:value={email} />
                </label>
              </div>

              <div class="form-row-2">
                <label class="field">
                  <span>Phone Number</span>
                  <input type="tel" placeholder="+61 400 000 000" bind:value={phone} />
                </label>
                <label class="field">
                  <span>Fixed-Scope Investment (AUD)</span>
                  <select id="budget-select" bind:value={budgetIndex}>
                    {#each BUDGET_TIERS as _, idx}
                      <option value={idx}>{currencyStore.getTierLabelFor(idx, 'AUD')}</option>
                    {/each}
                  </select>
                </label>
              </div>

              <label class="field">
                <span>Project Overview &amp; Objectives</span>
                <textarea
                  rows="3"
                  placeholder="Current website URL, desired launch date, or goals..."
                  bind:value={message}
                ></textarea>
              </label>

              <div class="optional-drawers">
                <button
                  type="button"
                  class="drawer-toggle"
                  aria-expanded={showTemplatePicker}
                  onclick={() => (showTemplatePicker = !showTemplatePicker)}
                >
                  <span>
                    {selectedTemplateObj
                      ? `✓ Selected Style: ${selectedTemplateObj.name}`
                      : '+ Pick an optional design style'}
                  </span>
                  <span>{showTemplatePicker ? '−' : '+'}</span>
                </button>

                {#if showTemplatePicker}
                  <div class="tpl-picker-grid" role="group" aria-label="Select visual starting template">
                    <button
                      type="button"
                      class="tpl-thumb-card tpl-thumb-card--custom"
                      aria-pressed={selectedTemplateId === 'custom'}
                      class:selected={selectedTemplateId === 'custom'}
                      onclick={() => (selectedTemplateId = 'custom')}
                    >
                      <div class="tpl-custom-badge">✦</div>
                      <strong>Custom Bespoke</strong>
                      <small>Built 100% from scratch</small>
                    </button>
                    {#each WEBSITE_TEMPLATES as tpl (tpl.id)}
                      <button
                        type="button"
                        class="tpl-thumb-card"
                        aria-pressed={selectedTemplateId === tpl.id}
                        class:selected={selectedTemplateId === tpl.id}
                        onclick={() => {
                          selectedTemplateId = tpl.id;
                          budgetIndex = tpl.suggestedBudgetIndex;
                          if (tpl.suggestedScope && !selectedScopes.includes(tpl.suggestedScope)) {
                            selectedScopes = [tpl.suggestedScope, ...selectedScopes];
                          }
                        }}
                      >
                        <img
                          src={tpl.thumb}
                          alt={tpl.name}
                          loading="lazy"
                          decoding="async"
                          width="160"
                          height="90"
                        />
                        <strong>{tpl.name}</strong>
                        <small>{tpl.industry}</small>
                      </button>
                    {/each}
                  </div>
                {/if}

                <button
                  type="button"
                  class="drawer-toggle"
                  aria-expanded={showBriefUpload}
                  onclick={() => (showBriefUpload = !showBriefUpload)}
                >
                  <span>
                    {attachmentName
                      ? `✓ Attached: ${attachmentName}`
                      : '+ Attach project brief, RFP or wireframes (optional)'}
                  </span>
                  <span>{showBriefUpload ? '−' : '+'}</span>
                </button>

                {#if showBriefUpload}
                  <div
                    class="dropzone"
                    class:dragging
                    ondragover={(e) => {
                      e.preventDefault();
                      dragging = true;
                    }}
                    ondragleave={() => (dragging = false)}
                    ondrop={onDrop}
                  >
                    <input
                      id="brief-upload"
                      type="file"
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                      onchange={onFileInput}
                    />
                    <label for="brief-upload">
                      {#if attachmentName}
                        <strong class="ok">✓ Verified {attachmentKind}: {attachmentName}</strong>
                        <span>Checked privately inside your browser for security.</span>
                      {:else}
                        <strong>Drop file or browse</strong>
                        <span>.pdf, .doc, .docx, .png, .jpg up to 10MB</span>
                      {/if}
                    </label>
                  </div>
                {/if}
              </div>

              {#if attachmentError}
                <p class="error-msg" role="alert">{attachmentError}</p>
              {/if}

              <label class="checkbox-field">
                <input type="checkbox" bind:checked={acceptedPrivacy} />
                <span>
                  I agree to the <a href="/privacy">Privacy Policy</a> and <a href="/terms">Terms of Engagement</a>.
                </span>
              </label>

              {#if formError}
                <p class="error-msg" role="alert">{formError}</p>
              {/if}

              <button type="submit" class="btn btn-primary submit-btn" disabled={submitting}>
                {submitting ? 'Sending Proposal Request...' : 'Request Fixed-Scope Proposal →'}
              </button>
            {/if}
          </form>
        {/if}
      </div>
    </div>
  </div>
</section>

<style lang="scss">
  @use '../styles/tokens' as *;
  @use '../styles/mixins' as *;

  .contact-section {
    position: relative;
    overflow: hidden;
  }

  .contact-ambient-silk {
    position: absolute;
    inset: -15% -10%;
    width: 120%;
    height: 130%;
    pointer-events: none;
    z-index: 0;
    opacity: 0.24;
    mix-blend-mode: screen;
    filter: blur(14px);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      pointer-events: none;
    }
  }

  .contact-grid {
    display: grid;
    gap: 2.5rem;
    align-items: start;

    @include respond-up(lg) {
      grid-template-columns: 0.88fr 1.12fr;
      gap: 3.25rem;
    }
  }

  .contact-cards {
    margin-top: 2rem;
    display: grid;
    gap: 0.9rem;
  }

  .info-pill {
    @include glass-surface;
    border-radius: $radius-md;
    padding: 1.05rem 1.25rem;

    &--email,
    &--phone {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .phone-handset-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.45rem 0.85rem;
      border-radius: $radius-pill;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.45);
      color: #10b981 !important;
      font-weight: 600;
      font-size: 0.78rem;
      text-decoration: none;
      flex-shrink: 0;
      box-shadow: 0 0 12px rgba(16, 185, 129, 0.25);
      transition: all 0.2s ease;

      .handset-svg {
        width: 14px;
        height: 14px;
        stroke: #10b981;
        filter: drop-shadow(0 0 3px #10b981);
      }

      &:hover {
        background: rgba(16, 185, 129, 0.25);
        border-color: #10b981;
        box-shadow: 0 0 18px rgba(16, 185, 129, 0.45);
        transform: translateY(-1px);
      }

      &--eu {
        background: rgba(56, 189, 248, 0.12);
        border-color: rgba(56, 189, 248, 0.4);
        color: #38bdf8 !important;
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.2);

        .handset-svg {
          stroke: #38bdf8;
          filter: drop-shadow(0 0 3px #38bdf8);
        }

        &:hover {
          background: rgba(56, 189, 248, 0.22);
          border-color: #38bdf8;
          box-shadow: 0 0 18px rgba(56, 189, 248, 0.4);
        }
      }
    }

    span {
      display: block;
      font-family: $font-mono;
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: $accent-emerald;
      margin-bottom: 0.25rem;
    }

    a,
    strong {
      display: block;
      font-size: 0.98rem;
      color: $text-primary;
    }

    small {
      display: block;
      margin-top: 0.2rem;
      font-size: 0.78rem;
      color: $text-muted;
    }
  }

  .copy-email-btn {
    padding: 0.38rem 0.75rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.14);
    font-family: $font-mono;
    font-size: 0.72rem;
    color: $accent-blue-light;
    cursor: pointer;
    flex-shrink: 0;

    &:hover {
      border-color: $accent-emerald;
      color: $accent-emerald;
    }
  }

  .form-card {
    @include glass-surface(true);
    @include agma-border(40px, 2);
    border-radius: 40px;
    padding: clamp(1.5rem, 3vw, 2.25rem);

    form {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }
  }

  .scope-label {
    display: block;
    font-size: 0.84rem;
    font-weight: 600;
    color: #e2e8f0;
    margin-bottom: 0.55rem;
  }

  .scope-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;

    button {
      padding: 0.44rem 0.88rem;
      border-radius: $radius-pill;
      font-size: 0.78rem;
      font-weight: 600;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.045);
      color: $text-secondary;
      cursor: pointer;
      transition: all $transition-fast;

      &.selected {
        background: $accent-cobalt;
        border-color: rgba(132, 181, 230, 0.65);
        color: #ffffff;
        box-shadow: 0 6px 20px rgba(1, 106, 212, 0.38);
      }
    }
  }

  .form-row-2 {
    display: grid;
    gap: 1rem;

    @include respond-up(sm) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 0.42rem;

    span {
      font-size: 0.84rem;
      font-weight: 600;
      color: #cbd5e1;
    }

    input,
    select,
    textarea {
      width: 100%;
      padding: 0.85rem 1.05rem;
      border-radius: 18px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      color: #ffffff;
      transition: border-color $transition-fast, background $transition-fast;

      &:focus {
        outline: none;
        background: rgba(255, 255, 255, 0.085);
        border-color: $accent-cobalt;
      }
    }

    select option {
      background: #0d0d0d;
      color: #ffffff;
    }
  }

  .dropzone {
    position: relative;
    border: 1.5px dashed rgba(132, 181, 230, 0.35);
    border-radius: 18px;
    padding: 1.15rem;
    text-align: center;
    background: rgba(255, 255, 255, 0.035);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    transition: border-color $transition-fast, background $transition-fast;

    &.dragging,
    &:hover {
      border-color: $accent-cobalt;
      background: rgba(1, 106, 212, 0.14);
    }

    input {
      position: absolute;
      inset: 0;
      opacity: 0;
      cursor: pointer;
    }

    label {
      pointer-events: none;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;

      strong {
        font-size: 0.9rem;
        color: $text-primary;

        &.ok {
          color: $accent-emerald;
        }
      }

      span {
        font-size: 0.78rem;
        color: $text-muted;
      }
    }
  }

  .checkbox-field {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    font-size: 0.82rem;
    color: $text-secondary;
    cursor: pointer;

    input {
      margin-top: 0.2rem;
      accent-color: $accent-emerald;
    }

    a {
      color: $accent-blue-light;
      text-decoration: underline;
    }
  }

  .error-msg {
    margin: 0;
    color: $accent-rose;
    font-size: 0.84rem;
    font-weight: 600;
  }

  .submit-btn {
    width: 100%;
    padding-block: 1rem;
    font-size: 1rem;
  }

  .honeypot-field {
    position: absolute;
    left: -9999px;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }

  .success-box {
    text-align: center;
    padding: 2rem 1rem;

    h3 {
      margin: 1rem 0 0.65rem;
      font-size: 1.6rem;
    }

    p {
      color: $text-secondary;
      margin: 0 0 1.35rem;
    }
  }

  .success-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.65rem;
    margin-bottom: 1rem;
  }

  .ref-code {
    font-family: $font-mono;
    color: $accent-emerald;
    background: rgba(0, 245, 160, 0.12);
    padding: 0.15rem 0.45rem;
    border-radius: 6px;
  }

  .mode-tabs {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.4rem;
    padding: 0.35rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: 1.25rem;

    button {
      padding: 0.58rem 0.5rem;
      border-radius: $radius-pill;
      border: none;
      background: transparent;
      color: $text-secondary;
      font-family: $font-display;
      font-size: 0.74rem;
      font-weight: 500;
      cursor: pointer;
      transition: all $transition-fast;

      &.active {
        background: $accent-cobalt;
        color: #ffffff;
        box-shadow: 0 6px 18px rgba(1, 106, 212, 0.42);
      }

      &:hover:not(.active) {
        color: #ffffff;
      }
    }
  }

  .audit-intro {
    padding: 0.9rem 1.05rem;
    border-radius: 16px;
    background: rgba(0, 245, 160, 0.06);
    border: 1px solid rgba(0, 245, 160, 0.25);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;

    strong {
      font-size: 0.9rem;
      color: $accent-emerald;
    }

    span {
      font-size: 0.8rem;
      color: $text-secondary;
    }
  }

  .audit-legal-note {
    margin: 0;
    text-align: center;
    font-size: 0.76rem;
    color: $text-muted;

    a {
      color: $accent-blue-light;
      text-decoration: underline;
    }
  }

  .call-scheduler {
    padding: 1rem 1.05rem;
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.12);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .call-tz-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;

    strong {
      font-size: 0.86rem;
      color: #ffffff;
    }

    span {
      font-family: $font-mono;
      font-size: 0.7rem;
      color: $accent-emerald;
    }
  }

  .call-days,
  .call-times {
    display: flex;
    flex-wrap: wrap;
    gap: 0.42rem;
  }

  .slot-chip {
    padding: 0.38rem 0.72rem;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.04);
    color: $text-secondary;
    font-family: $font-mono;
    font-size: 0.74rem;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      border-color: rgba(132, 181, 230, 0.55);
      color: #ffffff;
    }

    &.selected {
      background: $accent-cobalt;
      border-color: rgba(132, 181, 230, 0.7);
      color: #ffffff;
    }
  }

  .call-preview {
    padding-top: 0.55rem;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    flex-direction: column;
    gap: 0.15rem;

    span {
      font-size: 0.8rem;
      color: $text-secondary;

      strong {
        color: #ffffff;
      }
    }

    small {
      font-family: $font-mono;
      font-size: 0.72rem;
      color: $accent-blue-light;
    }
  }

  .tpl-picker-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.55rem;

    .scope-label {
      margin-bottom: 0;
    }
  }

  .tpl-selected-pill {
    font-family: $font-mono;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.2rem 0.6rem;
    border-radius: $radius-pill;
    background: rgba(0, 245, 160, 0.14);
    border: 1px solid rgba(0, 245, 160, 0.42);
    color: $accent-emerald;
  }

  .tpl-picker-grid {
    display: flex;
    gap: 0.55rem;
    overflow-x: auto;
    padding-bottom: 0.4rem;
    scrollbar-width: thin;
  }

  .tpl-thumb-card {
    flex: 0 0 132px;
    padding: 0.4rem;
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.035);
    text-align: left;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 0.28rem;
    transition: border-color $transition-fast, background $transition-fast, transform $transition-fast;

    img {
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      border-radius: 8px;
      display: block;
    }

    strong {
      font-size: 0.72rem;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    small {
      font-size: 0.64rem;
      color: $text-muted;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &--custom {
      justify-content: center;
      align-items: flex-start;
      padding: 0.65rem;

      .tpl-custom-badge {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        display: grid;
        place-items: center;
        background: rgba(1, 106, 212, 0.25);
        color: $accent-emerald;
        font-size: 0.9rem;
        margin-bottom: 0.25rem;
      }
    }

    &:hover {
      border-color: rgba(132, 181, 230, 0.55);
      transform: translateY(-2px);
    }

    &.selected {
      border-color: $accent-emerald;
      background: rgba(0, 245, 160, 0.1);
      box-shadow: 0 0 18px rgba(0, 245, 160, 0.2);
    }
  }

  .optional-drawers {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .drawer-toggle {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.72rem 0.95rem;
    border-radius: $radius-sm;
    border: 1px dashed rgba(132, 181, 230, 0.34);
    background: rgba(255, 255, 255, 0.03);
    color: $accent-blue-light;
    font-family: $font-mono;
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
    transition: background $transition-fast, border-color $transition-fast, color $transition-fast;

    &:hover {
      background: rgba(1, 106, 212, 0.14);
      border-color: rgba(132, 181, 230, 0.62);
      color: #ffffff;
    }
  }
</style>
