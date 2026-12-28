# LeadHisaab — every paid lead, accounted for

**Prove every Meta lead reached your CRM.**

*Hisaab* means "accounts / reckoning" in Hindi — every paid lead
accounted for.

LeadHisaab (also written Lead Hisab) is a free, open-source **independent
verification** tool for anyone running Meta/Facebook lead ads in India —
agencies, real-estate marketers, freelancers. The agency says 100 leads,
but the CRM shows 93? LeadHisaab reconciles your Meta leads CSV against your CRM
CSV and shows exactly which paid leads are **missing**, which are
**duplicates**, and which are **junk/test** rows — with names, phone numbers
and a WhatsApp queue for the missing ones.

It is **not a CRM, not accounting software, not a sync tool and not a lead
cleaner**. It does one accountability job: prove whether your CRM, agency or
sync tool actually delivered every paid lead.

- **100% in your browser.** No server, no account, no upload. Disconnect
  Wi-Fi and it still works; save `index.html` and use it offline.
- **Any CRM.** Sell.Do, LeadSquared, HubSpot, Zoho, Google Sheets — any CSV
  with a phone/mobile column.
- **Phone-number identity only.** +91 / 0-prefix / spaces / dashes are
  normalised; names and emails never merge two people, so a "matched"
  verdict is never a guess.
- **Client report built in.** Printable/PDF-ready one-pager plus a
  WhatsApp-ready summary — the proof you send when the client asks
  "did the leads arrive?"
- **Landing page auditor.** Paste-HTML first (always works), URL mode second
  with an honest CORS note. Pixel, Lead event, form, phone validation,
  WhatsApp, UTM capture — 12 checks.

Facebook leads not syncing at all? Start with the
[fix checklist + free leak check](guide.html).

## Real example output

Sample demo (invented real-estate dataset bundled in `samples/`, with planted
missing/duplicate/junk rows). This is the exact WhatsApp summary the tool
generates:

```text
LeadHisaab — every paid lead, accounted for
Client: Sample: Gurgaon real estate (invented data)
Period: Dec 2026
Meta leads checked: 49 | CRM records: 34
Reached CRM (matched): 32 (80% of valid unique leads)
Missing from CRM: 8 (20%)
Duplicate submissions: 4
Junk/test rows: 5

Missing leads (call/WhatsApp these first):
- Rajat Yadav +916832378155 https://wa.me/916832378155
- Aarav Rastogi +918295938216 https://wa.me/918295938216
... (6 more)
```

## Use it

**Web (primary):** open `index.html` in any browser, or the GitHub Pages
site. Tap **Try sample demo** to see it work, then drop in your own two CSVs.

1. Meta file — Leads Center → your form → Download (see
   [docs/exporting-meta-leads.md](docs/exporting-meta-leads.md)).
2. CRM file — export the same date range (see
   [docs/exporting-crm-leads.md](docs/exporting-crm-leads.md)).
3. **Reconcile** → missing / duplicates / junk, CSV downloads, WhatsApp
   queue, client report.

**Headless / in code:** `core.js` is dependency-free and runs in browser and
Node, with zero network calls:

```js
const core = require('./core.js');
const meta = core.parseCSV(metaCsvText).records;
const crm  = core.parseCSV(crmCsvText).records;
const result = core.reconcile(meta, crm);
console.log(result.totals);            // { meta, crm, matched, missing, ... }
console.log(core.buildReport(result, { client: 'Skyline Residences' }).whatsappText);
```

**Agent skill:** LeadHisaab also ships as an Agent Skill for Claude Code,
Codex, Cursor, Gemini CLI and OpenCode — see
[docs/install.md](docs/install.md). The web tool is the primary surface; the
skill lets your coding agent run the same checks on local files.

## Honest limitations

- **Most leads are real.** In one published analysis of 1,655 Delhi NCR
  real-estate Instant Form leads, junk-looking names were ~1% and repeat
  submissions ~4%. Anyone claiming most Meta leads are junk is selling
  something. LeadHisaab flags that small slice; its main job is the
  expensive one — paid leads that never reached the CRM, which Meta deletes
  after ~90 days.
- **Delivery, not quality.** It cannot judge intent, budget, or whether
  someone will pick up. A matched lead can still be a bad lead; a missing
  lead is money already spent.
- **Same-period files or the reconciliation lies.** If the CRM export covers a
  different date range than the Meta export, "missing" may just mean
  "exported wrong". Match the ranges.
- **Phone is identity.** If a person submitted with two different numbers,
  they look like two people. If the CRM stores numbers mangled by Excel
  (scientific notation), those rows are flagged, not guessed.
- **URL audit often blocked.** Most sites refuse cross-page reads (CORS).
  Paste-HTML mode is the reliable path.
- **Sample data is invented.** The bundled datasets have planted problems so
  the gate test can verify detection (40/40 planted caught, 0 false merges,
  0 false positives). Your real missing rate is whatever your files say.

## Privacy

Nothing is uploaded — verifiably. `core.js` contains no network calls (the
test suite asserts this), the page loads zero external resources, and there
is no analytics, account or telemetry. The only outbound links are the
WhatsApp chats you choose to open and the landing-page URL you choose to
fetch in URL-audit mode.

## Develop

```bash
python3 scripts/build_web.py   # rebuild index.html from web/template.html + core.js
node tests/test_gate.mjs       # gate, report, parity, privacy checks
```

Found a case it gets wrong? Open an issue or send a pull request — a
redacted CSV pair that reproduces it is gold.

## License

MIT © 2026 Sam. See [LICENSE](LICENSE).
