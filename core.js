// LeadHisaab core — every paid lead, accounted for. Independent verification:
// prove every Meta lead reached your CRM. Pure logic, no network, no DOM.
// Works in browser + Node. Identity = normalised phone only.
// By Sam. MIT.
(function (root) {
  'use strict';

  function parseCSV(text) {
    const rows = []; let row = [], cur = '', q = false;
    text = String(text || '').replace(/^\uFEFF/, '');
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    const clean = rows.filter(r => r.some(v => String(v).trim() !== ''));
    if (!clean.length) return { headers: [], records: [] };
    const headers = clean[0].map(h => String(h).trim());
    const records = clean.slice(1).map(r => {
      const o = {}; headers.forEach((h, i) => o[h] = (r[i] == null ? '' : String(r[i]).trim())); return o;
    });
    return { headers, records };
  }

  function pickField(record, patterns) {
    for (const k of Object.keys(record)) {
      const lk = k.toLowerCase();
      if (patterns.some(p => lk.includes(p))) return record[k];
    }
    return '';
  }

  // India-first phone normalisation. Returns {ok, e164, national, reason}
  function normalizePhone(raw) {
    if (raw == null) return { ok: false, reason: 'missing phone' };
    let s = String(raw).trim();
    if (!s) return { ok: false, reason: 'missing phone' };
    // Excel scientific notation guard
    if (/e\+?\d/i.test(s)) return { ok: false, reason: 'phone mangled by spreadsheet (scientific notation)' };
    let d = s.replace(/[^\d]/g, '');
    if (d.startsWith('0091')) d = d.slice(4);
    else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    if (d.length !== 10) return { ok: false, reason: 'not a 10-digit Indian mobile (' + d.length + ' digits)' };
    if (!/^[6-9]/.test(d)) return { ok: false, reason: 'Indian mobile must start 6-9' };
    if (/^(\d)\1{9}$/.test(d)) return { ok: false, reason: 'repeated-digit dummy number' };
    if (d === '1234567890' || d === '9876543210') return { ok: false, reason: 'sequence dummy number' };
    return { ok: true, e164: '+91' + d, national: d };
  }

  const JUNK_NAME = /(^|\b)(test|testing|demo|sample|asdf|qwerty|fake|dummy)(\b|$)|^(abc|xyz|na|n\/a|none|unknown|user|lead|name|xxx+|\.+|-+)$/i;
  const JUNK_EMAIL = /(test|example|demo|fake|asdf|qwerty|@mailinator\.|@tempmail|@10minutemail|@guerrillamail)/i;

  function classifyLead(rec) {
    const name = pickField(rec, ['full_name', 'full name', 'name', 'lead name', 'customer']);
    const phoneRaw = pickField(rec, ['phone', 'mobile', 'whatsapp', 'contact', 'number']);
    const email = pickField(rec, ['email', 'e-mail']);
    const phone = normalizePhone(phoneRaw);
    const reasons = [];
    if (!phone.ok) reasons.push(phone.reason);
    if (!name || JUNK_NAME.test(name.trim())) reasons.push('junk/test name: "' + (name || '(blank)') + '"');
    if (email && JUNK_EMAIL.test(email)) reasons.push('junk/test email');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) reasons.push('invalid email format');
    return { name, phoneRaw, email, phone, junk: reasons.length > 0, reasons, raw: rec };
  }

  // Reconcile Meta leads vs CRM leads. Identity = normalised phone ONLY
  // (name/email similarity never merges — zero false merges by design).
  function reconcile(metaRecords, crmRecords) {
    const meta = metaRecords.map(classifyLead);
    const crm = crmRecords.map(classifyLead);
    const crmPhones = new Map();
    crm.forEach(l => { if (l.phone.ok && !crmPhones.has(l.phone.national)) crmPhones.set(l.phone.national, l); });

    const seen = new Map(); const missing = [], duplicates = [], junk = [], matched = [];
    meta.forEach((l, i) => {
      if (l.junk) { junk.push({ index: i, lead: l }); return; }
      const key = l.phone.national;
      if (seen.has(key)) { duplicates.push({ index: i, lead: l, firstIndex: seen.get(key) }); return; }
      seen.set(key, i);
      if (crmPhones.has(key)) matched.push({ index: i, lead: l });
      else missing.push({ index: i, lead: l });
    });
    // CRM-only (in CRM, not in Meta) — informational
    const metaPhones = new Set(meta.filter(l => l.phone.ok).map(l => l.phone.national));
    const crmOnly = crm.filter(l => l.phone.ok && !metaPhones.has(l.phone.national));
    const whatsappQueue = missing.map(m => ({
      name: m.lead.name, phone: m.lead.phone.e164,
      waLink: 'https://wa.me/91' + m.lead.phone.national
    }));
    return {
      totals: { meta: meta.length, crm: crm.length, matched: matched.length,
        missing: missing.length, duplicates: duplicates.length, junk: junk.length, crmOnly: crmOnly.length },
      missing, duplicates, junk, matched, crmOnly, whatsappQueue
    };
  }

  // ---- Landing page auditor (works on HTML text; fetch handled by UI) ----
  function auditHTML(html, url) {
    html = String(html || '');
    const low = html.toLowerCase();
    const checks = [];
    const add = (id, label, pass, evidence, fix, weight) =>
      checks.push({ id, label, pass: !!pass, evidence, fix, weight: weight || 1 });

    const hasPixel = /fbq\s*\(|connect\.facebook\.net|facebook\.com\/tr\?/.test(low);
    add('meta-pixel', 'Meta Pixel installed', hasPixel,
      hasPixel ? 'fbq / facebook.net found in page code' : 'No fbq() or connect.facebook.net found',
      'Add Meta Pixel base code in <head> on every page, then verify in Events Manager > Test Events.', 3);
    const hasLeadEvent = /fbq\s*\(\s*['"]track['"]\s*,\s*['"](lead|complete_registration|submit_application)['"]/.test(low);
    add('lead-event', 'Lead conversion event fires', hasLeadEvent,
      hasLeadEvent ? "fbq('track','Lead') found" : 'No Lead/CompleteRegistration event found — ads optimise blind',
      "Fire fbq('track','Lead') only AFTER successful form submit (thank-you page / success callback), never on button click.", 3);
    const hasGTM = /googletagmanager\.com\/(gtm|gtag)/.test(low);
    add('gtm', 'Google Tag Manager / gtag', hasGTM,
      hasGTM ? 'googletagmanager.com found' : 'No GTM/gtag found',
      'Install GTM so tags can be managed without code changes.', 1);
    const hasForm = /<form[\s>]/.test(low);
    add('form', 'Lead form present', hasForm,
      hasForm ? '<form> found' : 'No <form> found — where do leads go?',
      'Add a short form (name + phone + one qualifier). Long forms kill mobile conversion.', 2);
    const telInput = /type\s*=\s*["']tel["']|inputmode\s*=\s*["']tel["']|name\s*=\s*["'][^"']*(phone|mobile|whatsapp)[^"']*["']/.test(low);
    add('phone-field', 'Phone field with tel keyboard', telInput,
      telInput ? 'tel-type / phone-named input found' : 'No tel input found — mobile users get full keyboard, more typos',
      'Use <input type="tel" inputmode="tel" autocomplete="tel"> and validate 10-digit 6-9 numbers before submit.', 2);
    const phoneValidation = /(pattern\s*=|maxlength\s*=\s*["']?1[0-3]|validate|6-9|\\d\{10\})/.test(low);
    add('phone-validation', 'Phone validation hint', phoneValidation,
      phoneValidation ? 'pattern/maxlength/validation code found' : 'No phone validation seen — junk numbers will enter CRM',
      'Validate Indian mobile (10 digits, starts 6-9) on submit; reject dummy/repeated numbers.', 1);
    const wa = /wa\.me\/|api\.whatsapp\.com|whatsapp:\/\//.test(low);
    add('whatsapp', 'WhatsApp click-to-chat', wa,
      wa ? 'wa.me / WhatsApp link found' : 'No WhatsApp link — India buyers prefer WhatsApp over forms',
      'Add wa.me/<number>?text= prefilled link; track its click as a Contact event.', 2);
    const telLink = /href\s*=\s*["']tel:/.test(low);
    add('call-link', 'Tap-to-call link', telLink,
      telLink ? 'tel: link found' : 'No tel: link found',
      'Add tap-to-call button for mobile visitors.', 1);
    const utm = /utm_|gclid|fbclid/.test(low);
    add('utm', 'UTM / click-id capture', utm,
      utm ? 'utm/gclid/fbclid handling found' : 'No UTM capture seen — you cannot prove which ad made which lead',
      'Capture utm_source/medium/campaign + fbclid into hidden form fields and store with the lead.', 2);
    const thankYou = /(thank|success|dhanyavaad|shukriya)/.test(low);
    add('thankyou', 'Thank-you / success state', thankYou,
      thankYou ? 'Thank-you/success text found' : 'No success state seen — users re-submit, duplicates follow',
      'Show a clear success message and disable the button after submit to stop duplicates.', 1);
    const viewport = /name\s*=\s*["']viewport["']/.test(low);
    add('viewport', 'Mobile viewport meta', viewport,
      viewport ? 'viewport meta found' : 'No viewport meta — page will zoom out on phones',
      'Add <meta name="viewport" content="width=device-width, initial-scale=1">.', 1);
    const https = !url || /^https:\/\//i.test(url);
    add('https', 'HTTPS', https,
      https ? 'Served over HTTPS' : 'Not HTTPS — browsers warn, Pixel events can break',
      'Move landing page to HTTPS with a valid certificate.', 1);

    const totalW = checks.reduce((s, c) => s + c.weight, 0);
    const gotW = checks.reduce((s, c) => s + (c.pass ? c.weight : 0), 0);
    const score = Math.round(100 * gotW / totalW);
    return { score, checks, passed: checks.filter(c => c.pass).length, total: checks.length };
  }


  // ---- Client report artifact (pure text/data; UI renders printable view) ----
  function pct(n, d) { return d ? Math.round(1000 * n / d) / 10 : 0; }
  function buildReport(result, meta) {
    meta = meta || {};
    const t = result.totals;
    const valid = t.matched + t.missing;
    const lines = [];
    lines.push('LeadHisaab — every paid lead, accounted for');
    if (meta.client) lines.push('Client: ' + meta.client);
    if (meta.period) lines.push('Period: ' + meta.period);
    lines.push('Meta leads checked: ' + t.meta + ' | CRM records: ' + t.crm);
    lines.push('Reached CRM (matched): ' + t.matched + ' (' + pct(t.matched, valid) + '% of valid unique leads)');
    lines.push('Missing from CRM: ' + t.missing + ' (' + pct(t.missing, valid) + '%)');
    lines.push('Duplicate submissions: ' + t.duplicates);
    lines.push('Junk/test rows: ' + t.junk);
    if (t.missing) {
      lines.push('', 'Missing leads (call/WhatsApp these first):');
      result.missing.forEach(m => lines.push('- ' + (m.lead.name || '(no name)') + ' ' + m.lead.phone.e164 + ' ' + 'https://wa.me/91' + m.lead.phone.national));
    } else lines.push('', 'No missing leads found in this pair of files. All accounted for.');
    lines.push('', 'Checked locally with LeadHisaab (open source). No lead data was uploaded.');
    return { totals: t, validUnique: valid, matchedPct: pct(t.matched, valid),
      missingPct: pct(t.missing, valid), client: meta.client || '', period: meta.period || '',
      whatsappText: lines.join('\n') };
  }
  function toCSV(headers, rows) {
    const esc = v => { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [headers.join(',')].concat(rows.map(r => r.map(esc).join(','))).join('\n') + '\n';
  }
  function missingCSV(result) {
    return toCSV(['name','phone','whatsapp_link'],
      result.missing.map(m => [m.lead.name, m.lead.phone.e164, 'https://wa.me/91' + m.lead.phone.national]));
  }
  function junkCSV(result) {
    return toCSV(['name','phone_raw','email','reasons'],
      result.junk.map(j => [j.lead.name, j.lead.phoneRaw, j.lead.email, j.lead.reasons.join('; ')]));
  }
  function duplicatesCSV(result) {
    return toCSV(['name','phone','first_row_index'],
      result.duplicates.map(d => [d.lead.name, d.lead.phone.e164, d.firstIndex]));
  }

  const api = { parseCSV, normalizePhone, classifyLead, reconcile, auditHTML, buildReport, toCSV, missingCSV, junkCSV, duplicatesCSV };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LeadHisaab = api;
})(typeof window !== 'undefined' ? window : globalThis);
