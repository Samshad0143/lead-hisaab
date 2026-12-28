# Exporting CRM leads

Any CRM works — LeadHisaab only needs a CSV with a phone/mobile/WhatsApp
column. Name and email columns help you read the report.

## Rules for a true reconciliation

1. **Same date range** as the Meta export. A CRM export missing last week
   manufactures fake "missing" leads.
2. **All sources or Meta-source only — decide consciously.** Exporting all
   leads is fine: extra CRM rows show as "CRM-only" (informational). But if
   the CRM dedupes on import, duplicates in Meta will not appear in CRM —
   that is exactly what the duplicates list explains.
3. **Include rejected/duplicate-bin leads if your CRM has them.** A lead
   rejected by a CRM rule is still a paid lead that never reached sales.
4. **Original CSV, not Excel-resaved.** Excel mangles long phone numbers
   into scientific notation; LeadHisaab flags those instead of guessing.

## Per-CRM pointers

- **Sell.Do / LeadSquared / Anarock-style RE CRMs:** Leads → filter by
  created date → Export. Include mobile + name + source + stage.
- **HubSpot:** Contacts → filter create date / original source → Export.
  Phone column is enough; formatting (+91, spaces) is normalised.
- **Zoho / Salesforce / Pipedrive:** module export with phone + created date.
- **Google Sheets / Excel tracker:** File → Download → CSV. Check the phone
  column did not lose leading zeros in a way that changed digits — +91 and
  0-prefix are both handled.

## Reading the result

- **Missing** = in Meta, valid unique number, not in CRM. Act first.
- **Duplicates** = same number submitted again in Meta. Count once.
- **Junk/test** = dummy numbers, test names/emails. Expect a small slice
  (~1% junk-looking names, ~4% repeats in one published 1,655-lead Delhi
  NCR real-estate analysis).
- **CRM-only** = in CRM, not in this Meta export. Usually other sources or
  a wider CRM date range — informational, not an accusation.
