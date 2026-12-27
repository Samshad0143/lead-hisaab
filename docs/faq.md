# FAQ

**Is my lead data uploaded anywhere?**
No. Everything runs in your browser on your device. `core.js` has zero
network calls (asserted in the test suite), the page loads zero external
resources, and there is no account, analytics or telemetry. Save
`index.html` and use it offline.

**Is LeadHisaab a CRM or accounting software?**
Neither. It is independent verification: it proves whether your CRM, agency
or sync tool delivered every paid Meta lead. It does not capture, route,
store or follow up leads.

**Why phone-number matching only?**
Names repeat; emails get typed wrong. Similarity merging creates false
"matched" verdicts — the one error an accountability tool must never make.
Indian mobiles are normalised first (+91, 0091, 0-prefix, spaces, dashes).

**My CRM export has no phone column header called "phone".**
Headers containing phone, mobile, WhatsApp, contact or number are detected.
Rename the column to `phone` if yours is exotic.

**Missing count looks too high. What did I do wrong?**
Usually mismatched date ranges, a Meta form you forgot to export, or a CRM
export filtered to one owner/stage/source. Re-export both files for the
identical period, unfiltered, and re-run.

**Can it tell me if leads are good quality?**
No — delivery, not quality. It flags dummy/test rows, but intent and budget
are sales' job. Honest context: junk-looking names were ~1% and repeats ~4%
in one published analysis of 1,655 Delhi NCR real-estate Instant Form leads.

**Why does URL audit fail on my landing page?**
CORS: most sites refuse to let another page read them. Use paste-HTML mode
(View Source → copy → paste). It always works and stays on your device.

**How long do I have to recover missing leads?**
Meta deletes Instant Form leads after about 90 days. Missing leads inside
that window are cold but already paid for — WhatsApp queue first, then fix
the sync (see the guide page checklist).

**Found a case it gets wrong?**
Open an issue or send a pull request. A redacted CSV pair that reproduces
the case is the most useful contribution there is.
