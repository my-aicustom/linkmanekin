import { whatsappUrl } from '../lib/quote.mjs';

interface AdsWindow extends Window {
  dataLayer?: Record<string, unknown>[];
}

const ATTRIBUTION_KEY = 'lm_ads_attribution';
const fields = ['gclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term'] as const;
type Attribution = Partial<Record<(typeof fields)[number], string>>;

function captureAttribution(): Attribution {
  const attribution: Attribution = {};
  try {
    const saved = JSON.parse(sessionStorage.getItem(ATTRIBUTION_KEY) || '{}');
    for (const field of fields) {
      if (typeof saved?.[field] === 'string') attribution[field] = saved[field];
    }
  } catch {
    // The URL still provides attribution when storage is unavailable or invalid.
  }

  const params = new URLSearchParams(window.location.search);
  let changed = false;
  for (const field of fields) {
    const value = params.get(field)?.trim();
    if (!value) continue;
    attribution[field] = value;
    changed = true;
  }
  if (changed) {
    try {
      sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(attribution));
    } catch {
      // Keep attribution in memory for the current page.
    }
  }
  return attribution;
}

const attribution = captureAttribution();

export function getAdsAttribution(): Attribution {
  return { ...attribution };
}

export function pushWhatsAppLeadEvent(details: Record<string, unknown>) {
  const adsWindow: AdsWindow = window;
  const attr = getAdsAttribution();
  (adsWindow.dataLayer ??= []).push({
    event: 'whatsapp_click',
    page_path: window.location.pathname,
    page_title: document.title,
    has_gclid: Boolean(attr.gclid),
    ...(attr.gclid ? { gclid: attr.gclid } : {}),
    ...details,
  });
}

export function openWhatsAppLead(url: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.dataset.trackedLead = '';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const anchor = event.target.closest<HTMLAnchorElement>('a[href*="wa.me/"]');
  if (!anchor || anchor.hasAttribute('data-tracked-lead') || anchor.hostname !== 'wa.me') return;
  pushWhatsAppLeadEvent({
    lead_source: 'wa_link',
    link_url: anchor.href,
    cta_text: (anchor.textContent || '').trim(),
  });
});

document.querySelectorAll<HTMLFormElement>('form[data-inline-rfq]').forEach((form) => {
  const error = form.querySelector<HTMLElement>('[data-rfq-error]')!;
  const businessInput = form.querySelector<HTMLInputElement>('[name="business"]')!;
  const cityInput = form.querySelector<HTMLInputElement>('[name="city"]')!;
  const required = [
    { input: businessInput, message: 'Isi nama Anda atau nama toko.' },
    { input: cityInput, message: 'Isi kota tujuan pengiriman.' },
  ];

  function clearError() {
    error.hidden = true;
    error.textContent = '';
    for (const { input } of required) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }

  form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLInputElement &&
        event.target.getAttribute('aria-invalid') === 'true' &&
        event.target.value.trim()) clearError();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearError();
    const missing = required.find(({ input }) => !input.value.trim());
    if (missing) {
      error.hidden = false;
      error.textContent = missing.message;
      missing.input.setAttribute('aria-invalid', 'true');
      missing.input.setAttribute('aria-describedby', error.id);
      missing.input.focus();
      return;
    }

    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? '').trim();
    const business = field('business');
    const category = field('category');
    const quantity = field('quantity');
    const city = field('city');
    const notes = field('notes');
    const { gclid } = getAdsAttribution();
    const lines = [
      'Halo Link Manekin, saya ingin meminta penawaran & cek ketersediaan.',
      `Nama / Toko: ${business}`,
      `Kategori: ${category}`,
      `Perkiraan Jumlah: ${quantity}`,
      `Kota Pengiriman: ${city}`,
    ];
    if (notes) lines.push(`Catatan: ${notes}`);
    if (gclid) lines.push(`Ref Iklan: ${gclid.slice(-8)}`);

    const url = whatsappUrl(lines.join('\n'), form.dataset.phone);
    pushWhatsAppLeadEvent({
      lead_source: 'inline_rfq_form',
      page_tag: form.dataset.pageTag || '',
      intent: form.dataset.intent || '',
      category,
      quantity,
      city,
    });
    openWhatsAppLead(url);
  });
});
