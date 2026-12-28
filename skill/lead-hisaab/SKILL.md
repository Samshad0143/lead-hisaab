---
name: lead-hisaab
description: LeadHisaab — every paid lead, accounted for. Independently verify that every paid Meta/Facebook lead reached the CRM by reconciling a Meta leads CSV against a CRM CSV (missing, duplicates, junk, WhatsApp queue, client report), and audit landing-page HTML (Pixel, Lead event, form, phone validation, WhatsApp, UTM). Use when a user asks why Facebook/Meta leads are missing, not syncing, or not reaching the CRM, wants proof an agency/CRM/sync delivered paid leads, or wants a lead-delivery report for a client. Local files only; never upload lead data anywhere.
---

# LeadHisaab

Independent verification, not a CRM, not a sync tool, not a lead cleaner.
The job: prove whether every paid Meta lead reached the CRM.

## Hard rules

- **Never upload, paste or send lead data to any external service.** Work on
  local files only. Redact names/numbers in anything you quote back beyond
  what the user asked for.
- **Identity is the normalised Indian mobile number only.** Never merge
  leads by similar name/email — a false "matched" is the worst error here.
- **Honest numbers.** Junk is usually a small slice (~1% junk-looking names,
  ~4% repeats in one published 1,655-lead Delhi NCR RE analysis). Never
  claim most leads are junk, and never invent a missing rate — report only
  what the user's files show, with raw counts.
- **Same-period files.** If Meta and CRM exports cover different date
  ranges, say so before reporting "missing" counts.

## Reconcile two CSVs

Use the bundled core (zero dependencies, zero network). From the repo root:

```bash
node -e "
const fs=require('fs'), core=require('./core.js');
const meta=core.parseCSV(fs.readFileSync(process.argv[1],'utf8')).records;
const crm =core.parseCSV(fs.readFileSync(process.argv[2],'utf8')).records;
const r=core.reconcile(meta,crm);
console.log(JSON.stringify(r.totals));
console.log(core.buildReport(r,{client:process.argv[3]||'',period:process.argv[4]||''}).whatsappText);
" meta.csv crm.csv "Client name" "Dec 2026"
```

Report back: Meta total, matched, missing (names + numbers + wa.me links),
duplicates, junk with reasons, CRM-only. Offer the missing/duplicates/junk
CSVs (`core.missingCSV(r)` etc.) and the WhatsApp-ready summary.

If the user has no files yet, guide the export: Meta Leads Center (rows,
not Ads Manager counts; ~90-day deletion) and any CRM export with a
phone/mobile column, same date range. See `references/exports.md`.

If leads are not syncing at all, walk the fix checklist in
`references/sync-fix-checklist.md` (Leads Access, person-bound token,
edited form = new Form ID, automation auto-off, CRM rejection, test lead).

## Audit a landing page

Prefer pasted HTML (URL fetch is usually CORS-blocked; say so honestly):

```bash
node -e "
const fs=require('fs'), core=require('./core.js');
const a=core.auditHTML(fs.readFileSync(process.argv[1],'utf8'), process.argv[2]||'');
console.log(a.score+'/100', a.passed+'/'+a.total);
a.checks.filter(c=>!c.pass).forEach(c=>console.log('FAIL',c.id,'—',c.fix));
" page.html https://example.in
```

## Positioning in your reply

Name + tagline together: "LeadHisaab — every paid lead, accounted for."
(Hisaab = accounts/reckoning in Hindi.) It verifies
delivery; it does not capture, route, store or judge lead quality. Found a
case it gets wrong? Open an issue or send a pull request.
