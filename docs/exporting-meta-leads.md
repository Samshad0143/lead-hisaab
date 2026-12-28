# Exporting Meta leads correctly

LeadHisaab needs **lead rows** (one row per person), not campaign counts.
Which Meta screen you download from decides whether the reconciliation is real.

## Leads Center (use this)

Meta Business Suite → **All tools → Leads Center** (or Ads Manager → your
Instant Form → Leads). Select the form and date range, then **Download**.
You get a CSV with `created_time`, `full_name`, `phone_number`, `email` and
form answers — exactly what LeadHisaab expects.

Notes that matter:

- **Custom-question answers can be dropped** in some Leads Center exports.
  Name + phone (what reconciliation needs) come through; if you also need
  qualifier answers for follow-up, check the downloaded columns before
  relying on them.
- **90-day deletion:** Meta deletes Instant Form leads after about 90 days.
  After that, Ads Manager may still show the count but the people are gone.
  Export monthly, and export immediately for any period you suspect leaked.
- Export **every form** that ran in the period, or the missing count will
  understate. One form per download is normal; reconcile form by form or
  concatenate the CSVs first.
- Match the **same date range** as your CRM export.

## Ads Manager (counts, not people)

Ads Manager shows how many leads a campaign claims. It does not give you the
people. Use it as the cross-check ("Meta says 100") and Leads Center as the
evidence ("here are the 100 rows"). If the Leads Center row count and the
Ads Manager count disagree for the same form/period, that gap itself is
worth investigating.

## Excel warning

Opening the CSV in Excel and re-saving can mangle phone numbers
(`9.8765E+09`). LeadHisaab flags those rows instead of guessing. Feed it the
original downloaded CSV whenever possible.
